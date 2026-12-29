const DEMO_EMAIL_DOMAIN = "telemedicine.example.test";
const DEMO_NOTIFICATIONS = [
  { key: "01", category: "Appointments", type: "rescheduled", title: "Appointment Rescheduled", message: "Your 2:00 pm appointment was rescheduled to 3:00 pm", minutesAgo: 5, to: "/doctor/appointments" },
  { key: "02", category: "Alerts", type: "license", title: "License Expiring Soon", message: "Your Medical Board License expires in 1 week. Renew now", minutesAgo: 30, to: "/doctor/profile", state: { tab: "Credentials & Documents" } },
  { key: "03", category: "Appointments", type: "request", title: "New Appointment Request", message: "New appointment request received for today at 4:30 pm", minutesAgo: 35, to: "/doctor/appointments" },
  { key: "04", category: "Lobby", type: "lobby", title: "Virtual Lobby Alert", message: "Your patient is ready. Join the consultation now.", minutesAgo: 40, to: "/doctor/virtuallobby" },
  { key: "05", category: "Prescriptions", type: "refill", title: "Prescription Refill Request", message: "A prescription refill request was received.", minutesAgo: 60, to: "/doctor/prescriptions" },
  { key: "06", category: "Payments", type: "payment", title: "Payment Successful", message: "A demo payment of ₹500 was received.", minutesAgo: 90, to: "/doctor/billing" },
  { key: "07", category: "Alerts", type: "license", title: "License Expiring Soon", message: "Your Medical Board License expires in 1 week. Renew now", minutesAgo: 120, to: "/doctor/profile", state: { tab: "Credentials & Documents" } },
];

exports.seed = async function (knex) {
  const doctors = await knex("doctor as d")
    .join("users as u", "d.user_id", "u.id")
    .where("u.email", "like", `doctor%@${DEMO_EMAIL_DOMAIN}`)
    .select("u.id as user_id", "u.email");

  if (!doctors.length) throw new Error("Seed demo doctors first with npm run seed:demo.");

  for (const doctor of doctors) {
    for (const fixture of DEMO_NOTIFICATIONS) {
      const createdAt = new Date(Date.now() - fixture.minutesAgo * 60_000);
      await knex("notifications").insert({
        recipient_user_id: doctor.user_id,
        category: fixture.category,
        type: fixture.type,
        title: fixture.title,
        message: fixture.message,
        target_path: fixture.to,
        target_state: fixture.state || null,
        source_module: "demo",
        source_id: fixture.key,
        dedupe_key: `demo-notification:${doctor.email}:${fixture.key}`,
        is_read: false,
        read_at: null,
        created_at: createdAt,
        updated_at: createdAt,
      }).onConflict("dedupe_key").merge([
        "category", "type", "title", "message", "target_path", "target_state",
        "source_module", "source_id", "is_read", "read_at", "created_at", "updated_at",
      ]);
    }
  }

  console.log(`Seeded ${doctors.length * DEMO_NOTIFICATIONS.length} demo notifications for ${doctors.length} existing doctors.`);
};
