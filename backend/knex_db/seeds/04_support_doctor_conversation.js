/**
 * DEV / TEST DATA ONLY.
 * Ensures the demo doctor has a real ticket and a persisted two-way Support
 * conversation. Safe to rerun: ticket and messages are matched by stable keys.
 * @param { import("knex").Knex } knex
 */
exports.seed = async function (knex) {
  const findUser = async (email) => knex("users").where({ email, is_deleted: false }).first("id");
  const doctorUser = await findUser("karan.mehta@demo.telemed.test");
  const supportUser = await findUser("support.team@demo.telemed.test");
  const adminUser = await findUser("admin@demo.telemed.test");
  if (!doctorUser || !supportUser || !adminUser) {
    throw new Error("Run 03_support_demo_data.js first to create the demo Doctor, Support, and Admin accounts.");
  }

  await knex("doctor").insert({ user_id: doctorUser.id }).onConflict("user_id").ignore();
  const doctorProfile = await knex("doctor").where({ user_id: doctorUser.id }).first("doc_id");
  if (!doctorProfile) throw new Error("The demo Doctor profile is missing. Run the doctor demo seed first.");

  const category = await knex("ticket_categories").where({ code: "ACCOUNT", is_active: true }).first("id", "name");
  const priority = await knex("ticket_priorities").where({ code: "MEDIUM", is_active: true }).first("id", "name");
  const openStatus = await knex("ticket_statuses").where({ code: "OPEN", is_active: true }).first("id", "name");
  const awaitingStatus = await knex("ticket_statuses").where({ code: "AWAITING_RESPONSE", is_active: true }).first("id", "name");
  const contactMethod = await knex("contact_methods").where({ code: "IN_APP", is_active: true }).first("id");
  if (!category || !priority || !openStatus || !awaitingStatus || !contactMethod) {
    throw new Error("Run 02_support_masters.js before the Doctor Support conversation seed.");
  }

  const subject = "Demo: Doctor Support chat connection";
  let ticket = await knex("support_tickets")
    .where({ user_id: doctorUser.id, subject, is_deleted: false })
    .first("id", "ticket_code", "assigned_agent_id", "status_id");

  if (!ticket) {
    const [created] = await knex("support_tickets")
      .insert({
        doctor_id: doctorProfile.doc_id,
        user_id: doctorUser.id,
        subject,
        description: "Seeded conversation to verify that Doctor Support tickets and Support replies use the same backend thread.",
        category: category.name,
        category_id: category.id,
        priority: priority.name,
        priority_id: priority.id,
        status: openStatus.name,
        status_id: openStatus.id,
        requester_role_id: (await knex("roles").whereRaw("LOWER(name) = 'doctor'").first("id")).id,
        preferred_contact_method_id: contactMethod.id,
        source: "portal_form",
        assigned_agent_id: supportUser.id,
        assigned_by_admin_id: adminUser.id,
        assigned_at: knex.fn.now(),
        admin_approval_status: "approved",
        approved_by_admin_id: adminUser.id,
        approved_at: knex.fn.now(),
        last_activity_at: knex.fn.now(),
      })
      .returning(["id", "ticket_code", "assigned_agent_id", "status_id"]);
    ticket = created;
  }

  const doctorMessage = "Hi Support, I need help with my doctor profile. This is a seeded test conversation.";
  const supportMessage = "Hello Dr. Mehta, your ticket is connected to the Support team. Reply here to continue the conversation.";

  const doctorReplyExists = await knex("support_ticket_messages")
    .where({ ticket_id: ticket.id, sender_id: doctorUser.id, sender_type: "user", body: doctorMessage })
    .first("id");
  const existingDoctorMessages = await knex("support_ticket_messages")
    .where({ ticket_id: ticket.id, sender_type: "user" })
    .first("id");
  if (!doctorReplyExists && !existingDoctorMessages) {
    await knex("support_ticket_messages").insert({
      ticket_id: ticket.id,
      sender_id: doctorUser.id,
      sender_type: "user",
      message_type: "text",
      body: doctorMessage,
    });
  }

  const supportReplyExists = await knex("support_ticket_messages")
    .where({ ticket_id: ticket.id, sender_id: supportUser.id, sender_type: "support", body: supportMessage })
    .first("id");
  if (!supportReplyExists) {
    await knex("support_ticket_messages").insert({
      ticket_id: ticket.id,
      sender_id: supportUser.id,
      sender_type: "support",
      message_type: "text",
      body: supportMessage,
    });
  }

  const ticketPatch = {};
  if (Number(ticket.status_id) === Number(openStatus.id)) ticketPatch.status_id = awaitingStatus.id;
  if (!ticket.assigned_agent_id) {
    ticketPatch.assigned_agent_id = supportUser.id;
    ticketPatch.assigned_by_admin_id = adminUser.id;
    ticketPatch.assigned_at = knex.fn.now();
    ticketPatch.admin_approval_status = "approved";
    ticketPatch.approved_by_admin_id = adminUser.id;
    ticketPatch.approved_at = knex.fn.now();
  }
  if (Object.keys(ticketPatch).length) {
    ticketPatch.last_activity_at = knex.fn.now();
    ticketPatch.updated_at = knex.fn.now();
    await knex("support_tickets").where({ id: ticket.id }).update(ticketPatch);
  }
};
