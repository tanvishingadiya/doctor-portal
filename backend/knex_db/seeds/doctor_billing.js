const demoDoctors = ["01", "02", "03"];
const domain = "telemedicine.example.test";

exports.seed = async (knex) => knex.transaction(async (trx) => {
  for (const [index, suffix] of demoDoctors.entries()) {
    const email = `doctor${suffix}@${domain}`;
    const doctor = await trx("doctor")
      .join("users", "users.id", "doctor.user_id")
      .join("roles", "roles.id", "users.role_id")
      .where({ "users.email": email, "roles.name": "Doctor", "users.is_deleted": false })
      .first("doctor.doc_id");
    if (!doctor) throw new Error("Run the doctor and patient demo seed first.");

    const patients = await trx("patient").join("users", "users.id", "patient.user_id")
      .where({ "patient.assigned_doctor_id": doctor.doc_id, "users.is_deleted": false })
      .where("users.email", "like", `patient%@${domain}`)
      .orderBy("patient.patient_id").limit(4).pluck("patient.patient_id");
    if (patients.length !== 4) throw new Error("Expected four assigned demo patients per demo doctor.");

    const rows = ["paid", "pending", "failed", "refunded"].map((status, row) => {
      const paid = status === "paid";
      const pending = status === "pending";
      const reference = `DEMO-D${suffix}-00${row + 1}`;
      const issuedAt = new Date(Date.UTC(2026, 11, 17 - row, 4, index * 15));
      return {
        doctor_id: doctor.doc_id, patient_id: patients[row], invoice_number: reference,
        currency: "INR", status, issued_at: issuedAt,
        consultation_type: ["video", "audio", "chat", "video"][row],
        consultation_reference: reference + "-VISIT", consultation_at: issuedAt, consultation_minutes: 30,
        fee_minor: 50000, discount_minor: 5000, tax_minor: 0, total_minor: 45000,
        net_earnings_minor: paid ? 42000 : null,
        payment_source: pending ? "insurance" : "online_payment",
        payment_method: pending ? null : "UPI",
        transaction_reference: pending ? null : reference + "-TXN",
        paid_at: paid ? issuedAt : null,
        claim_status: pending ? "in_progress" : null,
        payout_status: paid ? "settled" : null,
        payout_at: paid ? issuedAt : null,
        settlement_reference: paid ? reference + "-SETTLEMENT" : null,
      };
    });
    await trx("doctor_invoices").insert(rows).onConflict(["doctor_id", "invoice_number"]).ignore();
  }
});
