const test = require("node:test");
const assert = require("node:assert/strict");
const express = require("express");
const { once } = require("node:events");
const db = require("../knex_db/db");

test("doctor schedule CRUD and ownership with temporary PostgreSQL tables", async (t) => {

  const trx = await db.transaction();
  t.after(async () => { if (!trx.isCompleted()) await trx.rollback(); await db.destroy(); });
  await trx.raw(`
    CREATE TEMP TABLE doctor (doc_id integer, user_id integer) ON COMMIT DROP;
    INSERT INTO pg_temp.doctor VALUES (10, 1), (20, 2);
    CREATE TEMP TABLE doctor_schedule_rules
      (LIKE public.doctor_schedule_rules INCLUDING CONSTRAINTS INCLUDING DEFAULTS INCLUDING INDEXES)
      ON COMMIT DROP;
    CREATE TEMP SEQUENCE test_rule_id;
    ALTER TABLE pg_temp.doctor_schedule_rules ALTER COLUMN id SET DEFAULT nextval('pg_temp.test_rule_id');
    SET LOCAL search_path TO pg_temp;
  `);
  // Bind every model call to this isolated transaction. Only identity is stubbed.
  require.cache[require.resolve("../knex_db/db")].exports = trx;
  const auth = require("../middleware/auth.middleware");
  let userId = 1;
  t.mock.method(auth, "authenticate", (req, res, next) => {
    req.user = { id: userId, roleName: "Doctor" };
    next();
  });
  const app = express();
  app.use(express.json());
  app.use("/api/doctor/schedule", require("../api/doctor/schedule/schedule.route"));
  app.use((err, req, res, next) => res.status(err.status || 500).json({ message: err.message }));
  const server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  const request = async (method, id, body, status) => {
    const url = `http://127.0.0.1:${server.address().port}/api/doctor/schedule/rules`;
    const response = await fetch(url + (id == null ? "" : "/" + id), {
      method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });
    const text = await response.text();
    assert.equal(response.status, status, text);
    return text && JSON.parse(text).data;
  };
  const times = { start_at: "2030-01-01T09:00:00Z", end_at: "2030-01-01T10:00:00Z" };
  const block = { ...times, kind: "block", reason: "Break" };
  const rules = [
    block,
    { ...times, kind: "availability", slot_duration_minutes: 15, max_appointments: 2,
      buffer_minutes: 0, consultation_type: "video" },
    { ...times, kind: "exception", reason: "Travel", override_type: "unavailable", apply_to_recurring: true },
    { kind: "recurring_availability", start_date: "2030-01-01", end_date: "2030-02-01",
      start_time: "09:00", end_time: "10:00", time_zone: "Asia/Kolkata", weekdays: [1, 3] },
  ];
  await request("DELETE", "bad", undefined, 400);
  for (const rule of rules) {
    const { id } = await request("POST", null, rule, 201);
    userId = 2;
    await request("PUT", id, rule, 404);
    await request("DELETE", id, undefined, 404);
    userId = 1;
    const edit = rule.start_at ? { ...rule, end_at: "2030-01-01T11:00:00Z" }
      : { ...rule, end_date: null, weekdays: [4] };
    await request("PUT", id, { ...edit, doctor_id: 20 }, 200);
    const [saved] = await request("GET", null, undefined, 200);
    assert.equal(saved.doctor_id, 10);
    if (rule.start_at) assert.equal(Date.parse(saved.end_at), Date.parse(edit.end_at));
    else {
      assert.equal(saved.end_date, null);
      assert.deepEqual(saved.weekdays, [4]);
    }
    await request("DELETE", id, undefined, 204);
    assert.deepEqual(await request("GET", null, undefined, 200), []);
  }
  const { id } = await request("POST", null, block, 201);
  await request("PUT", id, { ...block, end_at: block.start_at }, 400);
  const other = { ...block, end_at: "2030-01-01T12:00:00Z" };
  await request("POST", null, other, 201);
  await request("PUT", id, other, 409);
});

