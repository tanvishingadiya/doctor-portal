/**
 * Master lookup tables and initial Help Center content for the Support System.
 * Safe to re-run (idempotent upserts on unique codes).
 * @param { import("knex").Knex } knex
 */
exports.seed = async function (knex) {
  await knex("ticket_categories")
    .insert([
      {
        code: "TECHNICAL",
        name: "Technical Issue",
        description: "App errors, login failures, crashes, or slow loading",
        applicable_roles: JSON.stringify(["patient", "doctor", "support"]),
        display_order: 1,
      },
      {
        code: "APPOINTMENT",
        name: "Appointment Issue",
        description: "Booking, rescheduling, cancellations, or lobby issues",
        applicable_roles: JSON.stringify(["patient", "doctor"]),
        display_order: 2,
      },
      {
        code: "BILLING",
        name: "Billing / Payment",
        description: "Payment failures, double charges, refunds, or invoices",
        applicable_roles: JSON.stringify(["patient", "doctor"]),
        display_order: 3,
      },
      {
        code: "INSURANCE",
        name: "Insurance",
        description: "Claims, coverage verification, and pre-approvals",
        applicable_roles: JSON.stringify(["patient"]),
        display_order: 4,
      },
      {
        code: "RECORDS",
        name: "Records / Reports",
        description: "Medical records, prescriptions, and report downloads",
        applicable_roles: JSON.stringify(["patient", "doctor"]),
        display_order: 5,
      },
      {
        code: "DEVICES",
        name: "Devices & Measurements",
        description: "Device sync issues and health tracking readings",
        applicable_roles: JSON.stringify(["patient"]),
        display_order: 6,
      },
      {
        code: "PRIVACY",
        name: "Privacy & Security",
        description: "Data safety, consent, and access permissions",
        applicable_roles: JSON.stringify(["patient", "doctor"]),
        display_order: 7,
      },
      {
        code: "ACCOUNT",
        name: "Account / Profile",
        description: "Profile updates, password, and verification issues",
        applicable_roles: JSON.stringify(["patient", "doctor", "support"]),
        display_order: 8,
      },
      {
        code: "OTHER",
        name: "Other",
        description: "General platform inquiries",
        applicable_roles: JSON.stringify(["patient", "doctor", "support"]),
        display_order: 9,
      },
    ])
    .onConflict("code")
    .merge(["name", "description", "applicable_roles", "display_order"]);

  await knex("ticket_statuses")
    .insert([
      { code: "OPEN", name: "Open", color_token: "blue", is_terminal: false, requires_admin_approval: false, display_order: 1 },
      { code: "IN_PROGRESS", name: "In Progress", color_token: "amber", is_terminal: false, requires_admin_approval: false, display_order: 2 },
      { code: "AWAITING_RESPONSE", name: "Awaiting Response", color_token: "purple", is_terminal: false, requires_admin_approval: false, display_order: 3 },
      { code: "RESOLVED", name: "Resolved", color_token: "green", is_terminal: false, requires_admin_approval: false, display_order: 4 },
      { code: "CLOSED", name: "Closed", color_token: "red", is_terminal: true, requires_admin_approval: true, display_order: 5 },
    ])
    .onConflict("code")
    .merge(["name", "color_token", "is_terminal", "requires_admin_approval", "display_order"]);

  await knex("ticket_priorities")
    .insert([
      { code: "LOW", name: "Low", sla_hours: 48, color_token: "gray", display_order: 1 },
      { code: "MEDIUM", name: "Medium", sla_hours: 24, color_token: "amber", display_order: 2 },
      { code: "HIGH", name: "High", sla_hours: 4, color_token: "red", display_order: 3 },
    ])
    .onConflict("code")
    .merge(["name", "sla_hours", "color_token", "display_order"]);

  await knex("contact_methods")
    .insert([
      { code: "EMAIL", name: "Email", display_order: 1 },
      { code: "SMS", name: "SMS", display_order: 2 },
      { code: "IN_APP", name: "In-app", display_order: 3 },
    ])
    .onConflict("code")
    .merge(["name", "display_order"]);

  await knex("support_contact_configs")
    .insert([
      {
        portal_role: "all",
        support_email: "support@healthapp.com",
        support_phone: "+91 98765 43210",
        working_hours_text: "Mon – Sat: 9:00 AM – 6:00 PM",
        closed_days_text: "Sunday: Closed",
        sla_message: "We typically respond within 24 hours.",
        is_live_chat_enabled: true,
      },
    ])
    .onConflict("portal_role")
    .merge([
      "support_email",
      "support_phone",
      "working_hours_text",
      "closed_days_text",
      "sla_message",
      "is_live_chat_enabled",
    ]);

  await knex("faq_categories")
    .insert([
      { code: "APPOINTMENTS_CONSULTATIONS", title: "Appointments & Consultations", subtitle: "Booking, rescheduling, cancellations", target_role: "all", display_order: 1 },
      { code: "PAYMENTS_BILLING", title: "Payments & Billing", subtitle: "Charges, refunds, invoices", target_role: "all", display_order: 2 },
      { code: "INSURANCE", title: "Insurance", subtitle: "Claims, coverage, approvals", target_role: "patient", display_order: 3 },
      { code: "RECORDS_REPORTS", title: "Records & Reports", subtitle: "Medical records, downloads", target_role: "patient", display_order: 4 },
      { code: "DEVICES_MEASUREMENTS", title: "Devices & Measurements", subtitle: "Sync issues, tracking data", target_role: "patient", display_order: 5 },
      { code: "PRIVACY_SECURITY", title: "Privacy & Security", subtitle: "Data safety, permissions", target_role: "all", display_order: 6 },
      { code: "ACCOUNT_LOGIN", title: "Account & Login", subtitle: "Login, password, profile", target_role: "all", display_order: 7 },
    ])
    .onConflict("code")
    .merge(["title", "subtitle", "target_role", "display_order"]);

  const existingFaqs = await knex("faqs").count("id as c").first();
  if (Number(existingFaqs.c) === 0) {
    const cats = await knex("faq_categories").select("id", "code");
    const catByCode = Object.fromEntries(cats.map((c) => [c.code, c.id]));

    await knex("faqs").insert([
      {
        faq_category_id: catByCode.APPOINTMENTS_CONSULTATIONS,
        question: "How do I reschedule or cancel an upcoming appointment?",
        answer: "Open Appointments, select your booking, and choose Reschedule or Cancel at least 2 hours before the consultation time.",
        target_role: "patient",
        display_order: 1,
      },
      {
        faq_category_id: catByCode.PAYMENTS_BILLING,
        question: "What should I do if payment was deducted but booking was not confirmed?",
        answer: "Duplicate or failed authorization holds usually reverse within 3–5 business days. Raise a Billing ticket with your transaction reference if not refunded.",
        target_role: "all",
        display_order: 1,
      },
      {
        faq_category_id: catByCode.ACCOUNT_LOGIN,
        question: "How do I reset my account password?",
        answer: "Click Forgot Password on the login page to receive a verification OTP on your registered email address.",
        target_role: "all",
        display_order: 1,
      },
    ]);
  }

  const existingTutorials = await knex("tutorials").count("id as c").first();
  if (Number(existingTutorials.c) === 0) {
    await knex("tutorials").insert([
      {
        title: "Managing Your Virtual Lobby & Consultations",
        description: "Step-by-step walkthrough for doctors on starting video consultations and managing patient queues.",
        video_url: "https://example.com/tutorials/virtual-lobby",
        duration_seconds: 240,
        target_role: "doctor",
        display_order: 1,
      },
      {
        title: "Issuing Digital Prescriptions & Follow-ups",
        description: "Learn how to create, sign, and share digital prescriptions with patients.",
        video_url: "https://example.com/tutorials/prescriptions",
        duration_seconds: 180,
        target_role: "doctor",
        display_order: 2,
      },
    ]);
  }
};
