const bcrypt = require("bcryptjs");

/**
 * DEV / TEST DATA ONLY. Safe to re-run.
 * All demo users share the password: Test@1234
 * @param { import("knex").Knex } knex
 */
exports.seed = async function (knex) {
  const roles = await knex("roles").select("id", "name");
  const roleId = Object.fromEntries(roles.map((r) => [r.name.toLowerCase(), r.id]));
  if (!roleId.patient || !roleId.doctor || !roleId.support || !roleId.admin) {
    throw new Error("Run 01_roles.js first");
  }

  const hashed = await bcrypt.hash("Test@1234", 10);
  const demoUsers = [
    ["Aman", "Joshi", "aman.joshi@demo.telemed.test", "patient"],
    ["Riya", "Sharma", "riya.sharma@demo.telemed.test", "patient"],
    ["Karan", "Mehta", "karan.mehta@demo.telemed.test", "doctor"],
    ["Support", "Team", "support.team@demo.telemed.test", "support"],
    ["Priya", "Sharma", "priya.sharma@demo.telemed.test", "support"],
    ["Vikram", "Malhotra", "vikram.malhotra@demo.telemed.test", "support"],
    ["Sneha", "Patel", "sneha.patel@demo.telemed.test", "support"],
    ["Admin", "User", "admin@demo.telemed.test", "admin"],
  ];

  await knex("users")
    .insert(
      demoUsers.map(([first_name, last_name, email, role], i) => ({
        first_name,
        last_name,
        email,
        phone: `92000000${String(i + 1).padStart(2, "0")}`,
        password: hashed,
        role_id: roleId[role],
        status: "active",
        is_verified: true,
        is_email_verified: true,
      }))
    )
    .onConflict("email")
    .ignore();

  const existing = await knex("support_tickets").count("id as c").first();
  if (Number(existing.c) > 0) return;

  const byEmail = async (email) =>
    (await knex("users").where({ email }).first("id")).id;

  const aman = await byEmail("aman.joshi@demo.telemed.test");
  const riya = await byEmail("riya.sharma@demo.telemed.test");
  const karan = await byEmail("karan.mehta@demo.telemed.test");
  const aarav = await byEmail("support.team@demo.telemed.test");
  const priya = await byEmail("priya.sharma@demo.telemed.test");
  const admin = await byEmail("admin@demo.telemed.test");
  // Keep the support demo doctor tied to a doctor profile so the legacy
  // doctor_id column and unified user_id point to the same person.
  await knex("doctor").insert({ user_id: karan }).onConflict("user_id").ignore();
  // A doctor-owned ticket must reference the matching doctor profile. The
  // unified ticket trigger rejects a doc_id that belongs to another user.
  const supportDoctor = await knex("doctor").where({ user_id: karan }).first("doc_id");
  if (!supportDoctor) throw new Error("Seed at least one doctor before support demo data.");

  const cats = Object.fromEntries(
    (await knex("ticket_categories").select("id", "code")).map((c) => [c.code, c.id])
  );
  const statuses = Object.fromEntries(
    (await knex("ticket_statuses").select("id", "code")).map((s) => [s.code, s.id])
  );
  const priorities = Object.fromEntries(
    (await knex("ticket_priorities").select("id", "code")).map((p) => [p.code, p.id])
  );
  const contactMethods = Object.fromEntries(
    (await knex("contact_methods").select("id", "code")).map((m) => [m.code, m.id])
  );
  const categoryNames = Object.fromEntries(
    (await knex("ticket_categories").select("id", "name")).map((row) => [row.id, row.name])
  );
  const priorityNames = Object.fromEntries(
    (await knex("ticket_priorities").select("id", "name")).map((row) => [row.id, row.name])
  );
  const statusNames = Object.fromEntries(
    (await knex("ticket_statuses").select("id", "name")).map((row) => [row.id, row.name])
  );

  const day = (d) => new Date(Date.UTC(2026, 3, d, 5, 0, 0));

  const tickets = [
    {
      user_id: aman,
      requester_role_id: roleId.patient,
      category_id: cats.TECHNICAL,
      priority_id: priorities.HIGH,
      status_id: statuses.IN_PROGRESS,
      preferred_contact_method_id: contactMethods.EMAIL,
      subject: "Login issue",
      description: "I am unable to log into my account. It shows an error.",
      assigned_agent_id: aarav,
      assigned_by_admin_id: admin,
      assigned_at: day(10),
      admin_approval_status: "approved",
      approved_by_admin_id: admin,
      approved_at: day(10),
      last_activity_at: day(12),
      created_at: day(10),
      updated_at: day(12),
    },
    {
      user_id: aman,
      requester_role_id: roleId.patient,
      category_id: cats.BILLING,
      priority_id: priorities.HIGH,
      status_id: statuses.RESOLVED,
      preferred_contact_method_id: contactMethods.IN_APP,
      subject: "Payment failed",
      description: "My payment was deducted but the appointment was not confirmed.",
      assigned_agent_id: priya,
      assigned_by_admin_id: admin,
      assigned_at: day(9),
      admin_approval_status: "pending_closure",
      resolved_by_agent_id: priya,
      resolved_at: day(11),
      last_activity_at: day(11),
      created_at: day(9),
      updated_at: day(11),
    },
    {
      user_id: aman,
      requester_role_id: roleId.patient,
      category_id: cats.TECHNICAL,
      priority_id: priorities.HIGH,
      status_id: statuses.CLOSED,
      preferred_contact_method_id: contactMethods.EMAIL,
      subject: "App crashing",
      description: "The app closes by itself when I open my reports.",
      assigned_agent_id: aarav,
      assigned_by_admin_id: admin,
      assigned_at: day(8),
      admin_approval_status: "closure_approved",
      approved_by_admin_id: admin,
      approved_at: day(10),
      resolved_by_agent_id: aarav,
      resolved_at: day(9),
      closed_at: day(10),
      last_activity_at: day(10),
      created_at: day(8),
      updated_at: day(10),
    },
    {
      user_id: karan,
      requester_role_id: roleId.doctor,
      category_id: cats.ACCOUNT,
      priority_id: priorities.MEDIUM,
      status_id: statuses.OPEN,
      preferred_contact_method_id: contactMethods.EMAIL,
      subject: "Profile update error",
      description: "I cannot update my clinic address on my profile.",
      admin_approval_status: "pending_assignment",
      last_activity_at: day(9),
      created_at: day(7),
      updated_at: day(9),
    },
    {
      user_id: riya,
      requester_role_id: roleId.patient,
      category_id: cats.TECHNICAL,
      priority_id: priorities.LOW,
      status_id: statuses.AWAITING_RESPONSE,
      preferred_contact_method_id: contactMethods.SMS,
      subject: "Slow loading",
      description: "Pages take very long to load on mobile data.",
      assigned_agent_id: priya,
      assigned_by_admin_id: admin,
      assigned_at: day(12),
      admin_approval_status: "approved",
      approved_by_admin_id: admin,
      approved_at: day(12),
      last_activity_at: day(12),
      created_at: day(12),
      updated_at: day(12),
    },
  ];

  const inserted = await knex("support_tickets")
    .insert(tickets.map((ticket) => ({
      doctor_id: supportDoctor.doc_id,
      category: categoryNames[ticket.category_id],
      priority: priorityNames[ticket.priority_id],
      status: statusNames[ticket.status_id],
      ...ticket,
    })))
    .returning(["id", "ticket_code", "user_id"]);

  const first = inserted[0];
  await knex("support_ticket_messages").insert([
    {
      ticket_id: first.id,
      sender_id: aman,
      sender_type: "user",
      message_type: "text",
      body: "I am unable to log into my account. It shows an error.",
      created_at: day(10),
    },
    {
      ticket_id: first.id,
      sender_id: aarav,
      sender_type: "support",
      message_type: "text",
      body: "Please try resetting your password and let us know if the issue persists.",
      created_at: day(11),
    },
    {
      ticket_id: first.id,
      sender_id: aman,
      sender_type: "user",
      message_type: "text",
      body: "I tried, but still facing the same issue.",
      created_at: day(12),
    },
  ]);

  await knex("support_ticket_notes").insert({
    ticket_id: first.id,
    author_id: aarav,
    note: "Checked logs, account looks fine. Escalate to dev if reset fails again.",
    created_at: day(12),
  });

  await knex("support_ticket_history").insert([
    {
      ticket_id: first.id,
      actor_id: admin,
      action: "assigned",
      from_value: "Unassigned",
      to_value: "Support Team",
      remarks: "Admin assigned and approved ticket",
      created_at: day(10),
    },
    {
      ticket_id: first.id,
      actor_id: aarav,
      action: "status_changed",
      from_value: "Open",
      to_value: "In Progress",
      created_at: day(11),
    },
  ]);

  await knex("support_notifications").insert([
    {
      recipient_id: aman,
      ticket_id: first.id,
      notification_type: "ticket_created",
      title: "Ticket Created",
      message: `Your ticket ${first.ticket_code} has been created.`,
      delivery_channel: "in_app",
      delivery_status: "sent",
      is_read: false,
      created_at: day(10),
    },
    {
      recipient_id: aman,
      ticket_id: first.id,
      notification_type: "support_replied",
      title: "Support Replied",
      message: `Support replied to your ticket ${first.ticket_code}.`,
      delivery_channel: "in_app",
      delivery_status: "sent",
      is_read: false,
      created_at: day(11),
    },
    {
      recipient_id: aarav,
      ticket_id: first.id,
      notification_type: "ticket_assigned",
      title: "Ticket Assigned",
      message: `Ticket ${first.ticket_code} has been assigned to you by Admin.`,
      delivery_channel: "in_app",
      delivery_status: "sent",
      is_read: false,
      created_at: day(10),
    },
    {
      recipient_id: admin,
      ticket_id: inserted[1].id,
      notification_type: "closure_requested",
      title: "Closure Approval Needed",
      message: `Ticket ${inserted[1].ticket_code} was marked Resolved by Priya Sharma and awaits your final approval.`,
      delivery_channel: "in_app",
      delivery_status: "sent",
      is_read: false,
      created_at: day(11),
    },
  ]);
};
