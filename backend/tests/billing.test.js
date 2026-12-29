const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const { once } = require("node:events");
const db = require("../knex_db/db");

test("doctor invoice pages, combined filters and local midnight boundaries", async t => {
  const trx = await db.transaction();
  t.after(async () => { await trx.rollback(); await db.destroy(); });
  await trx.raw(`
    SET LOCAL search_path TO pg_temp;
    CREATE TEMP TABLE doctor (doc_id int, user_id int);
    CREATE TEMP TABLE patient (patient_id int, user_id int, date_of_birth date);
    CREATE TEMP TABLE users (id int, first_name text, last_name text);
    CREATE TEMP TABLE doctor_invoices AS SELECT * FROM public.doctor_invoices WITH NO DATA;
    INSERT INTO doctor VALUES (10,1), (20,2);
    INSERT INTO patient VALUES (1,3, CURRENT_DATE - INTERVAL '35 years');
    INSERT INTO users VALUES (3,'Example','Patient');
    INSERT INTO users VALUES (1,'Example','Provider');
    ALTER TABLE users ADD COLUMN email text, ADD COLUMN phone text;
    UPDATE users SET email = 'patient@example.test' WHERE id = 3;
    INSERT INTO doctor_invoices (id, doctor_id, patient_id, invoice_number, issued_at,
      status, consultation_type, payment_source)
    SELECT i, 10, 1, 'INV-' || i, '2026-01-04 18:30:00+00'::timestamptz + i * interval '1 hour',
      'paid', 'video', 'self_pay' FROM generate_series(-1,24) AS i;
    UPDATE doctor_invoices SET doctor_id = 20 WHERE id = 1;
    UPDATE doctor_invoices SET status = 'pending' WHERE id = 2;
  `);
  require.cache[require.resolve("../knex_db/db")].exports = trx;
  const auth = require("../middleware/auth.middleware");
  t.mock.method(auth, "authenticate", (req, res, next) => {
    req.user = { id: 1, roleName: "Doctor" };
    next();
  });
  const app = express();
  app.use("/api/doctor/billing", require("../api/doctor/billing/billing.route"));
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const get = async (params, expected = 200) => {
    const url = `http://127.0.0.1:${server.address().port}/api/doctor/billing/invoices?`;
    const response = await fetch(url + new URLSearchParams(params));
    const result = await response.json();
    assert.equal(response.status, expected, JSON.stringify(result.errors));
    return result;
  };
  const { invoiceDateRange } = await import("../../frontend/src/utils/doctor/invoiceDateRange.js");
  process.env.TZ = "Asia/Kolkata";
  const filters = { ...invoiceDateRange("today", new Date("2026-01-04T20:30:00Z")),
    status: "paid", consultation_type: "video", payment_source: "self_pay", search: "Example", limit: 10 };
  const ids = [];
  for (const page of [1, 2, 3]) {
    const result = await get({ ...filters, page });
    for (const row of result.data) assert.equal(row.age, 35);
    assert.deepEqual(result.pagination, { page, limit: 10, has_more: page < 3 });
    ids.push(...result.data.map(row => row.invoice_number));
  }
  assert.deepEqual(ids, [...Array.from({ length: 21 }, (_, i) => "INV-" + (23 - i)), "INV-0"]);
  await get({ ...filters, page: 0 }, 400);
  await get({ ...filters, before_at: filters.from_at }, 400);
  await get({ ...filters, from: "2026-01-01" }, 400);
  await get({ from_at: filters.from_at }, 400);
  await get({ from: "2026-01-05", to: "2026-01-05" });
  await trx("doctor_invoices").where({ id: 3 }).update({
    invoice_number: "DEMO-D01-003", currency: "INR", fee_minor: 50000,
    discount_minor: 5000, tax_minor: 0, total_minor: 45000, status: "failed",
  });
  const mail = t.mock.method(require("../services/email.service"), "sendInvoiceEmail", async () => true);
  const action = (number, name) => fetch(
    `http://127.0.0.1:${server.address().port}/api/doctor/billing/invoices/${number}/${name}`,
    { method: name === "pdf" ? "GET" : "POST" });
  const number = "DEMO-D01-003";
  const pdf = await action(number, "pdf");
  assert.equal(pdf.status, 200);
  assert.match(pdf.headers.get("content-disposition"), /Invoice-003\.pdf/);
  assert.equal(Buffer.from(await pdf.arrayBuffer()).subarray(0, 5).toString(), "%PDF-");
  assert.equal((await action("INV-1", "send")).status, 404);
  assert.equal((await action("INV-1", "pdf")).status, 404);
  assert.equal((await action(number, "send")).status, 200);
  assert.equal(mail.mock.callCount(), 1);
  assert.deepEqual(mail.mock.calls[0].arguments.slice(0, 2), ["patient@example.test", "003"]);
  assert.equal((await action(number, "paid")).status, 409);
  assert.equal((await action(number, "reopen")).status, 200);
  assert.equal((await action(number, "paid")).status, 200);
  assert.equal((await action(number, "paid")).status, 409);
  const saved = await trx("doctor_invoices").where({ id: 3 }).first();
  assert.equal(saved.status, "paid");
  assert.ok(saved.paid_at);
});
