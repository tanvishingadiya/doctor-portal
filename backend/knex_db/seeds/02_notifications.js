/**
 * Seed mock notifications representing completed actions across Patient Portal modules
 * (Appointments, Messages, Medical Records, Payments & Insurance, System/Profile).
 *
 * Run only this seed with:
 *   npx knex seed:run --specific=02_notifications.js --knexfile knex_db/knexfile.js
 */
exports.seed = async function (knex) {
  const patients = await knex("users")
    .join("roles", "users.role_id", "roles.id")
    .where("users.is_deleted", false)
    .whereRaw("LOWER(roles.name) = 'patient'")
    .select("users.id", "users.is_email_verified");

  if (!patients.length) {
    console.warn("No patient users found in users table; skipping notifications seed.");
    return;
  }

  const verifiedPatients = patients.filter((u) => u.is_email_verified);
  const targetUsers = verifiedPatients.length ? verifiedPatients : patients;
  const targetUserIds = targetUsers.map((u) => u.id);

  // Keep seed idempotent for target patient accounts
  await knex("notifications").whereIn("user_id", targetUserIds).del();

  const now = Date.now();
  const minsAgo = (mins, extraMs = 0) => new Date(now - mins * 60000 - extraMs);
  const earlierTodayOrHoursAgo = (hour, minute, fallbackHours) => {
    const candidate = new Date(now);
    candidate.setHours(hour, minute, 0, 0);
    if (now - candidate.getTime() >= 60 * 60000) {
      return candidate;
    }
    return new Date(now - fallbackHours * 3600000);
  };

  // Mock data aligned with all Patient Portal modules
  const templateNotifications = [
    {
      category: "Appointments",
      type: "appointment",
      title: "Appointment Update",
      message:
        "Your appointment has been confirmed, rescheduled, or updated. Check details now.",
      unread: true,
      created_at: minsAgo(5),
    },
    {
      category: "Lobby",
      type: "message",
      title: "New Message Received",
      message:
        "You have a new message or attachment from your doctor or support team.",
      unread: false,
      created_at: minsAgo(30, 1000),
    },
    {
      category: "Prescriptions",
      type: "record",
      title: "New Medical Record",
      message:
        "A new prescription or lab report has been added to your records.",
      unread: false,
      created_at: minsAgo(30, 2000),
    },
    {
      category: "Payments",
      type: "payment",
      title: "Payment & Insurance Update",
      message:
        "Your payment status or insurance update is available. View details.",
      unread: false,
      created_at: minsAgo(30, 3000),
    },
    {
      category: "Alerts",
      type: "system",
      title: "Account & Security Alert",
      message:
        "Important updates about your profile, security, or system maintenance.",
      unread: false,
      created_at: earlierTodayOrHoursAgo(9, 30, 2),
    },
    {
      category: "Payments",
      type: "payment",
      title: "Payment Successful",
      message: "₹ 500 payment was received from Mr Mehta.",
      unread: false,
      created_at: earlierTodayOrHoursAgo(9, 0, 2.5),
    },
    {
      category: "Alerts",
      type: "system",
      title: "Important Account Update",
      message: "Complete your profile or review security alerts.",
      unread: false,
      created_at: earlierTodayOrHoursAgo(8, 30, 3),
    },
  ];

  const rowsToInsert = targetUserIds.flatMap((userId) =>
    templateNotifications.map((item) => ({
      user_id: userId,
      ...item,
    }))
  );

  await knex("notifications").insert(rowsToInsert);
};
