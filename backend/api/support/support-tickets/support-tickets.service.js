const fs = require("fs");
const path = require("path");
const db = require("../../../knex_db/db");
const model = require("./support-tickets.model");
const notificationService = require("../notifications/notifications.service");
const { UPLOAD_DIR } = require("../../../middleware/upload.middleware");

const DEFAULT_PAGE_SIZE = 5;

const httpError = (statusCode, message) => {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.status = statusCode;
  return err;
};

const removeUploadedFiles = (files = []) =>
  Promise.all(files.map((f) => (f?.path ? fs.promises.unlink(f.path).catch(() => {}) : null)));

const detectAttachmentKind = (mimeType = "") => {
  const lower = String(mimeType).toLowerCase();
  if (lower.startsWith("audio/")) return "voice";
  if (lower.startsWith("image/")) return "image";
  return "document";
};

const loadTicket = async (ref, trx = db) => {
  const ticket = await model.findTicketByRef(ref, trx);
  if (!ticket) throw httpError(404, "Ticket not found");
  return ticket;
};

const toListItem = (r) => ({
  id: r.ticket_code,
  dbId: r.id,
  user: r.user_name,
  userId: r.user_id,
  role: r.user_role,
  subject: r.subject,
  description: r.description || null,
  category: r.category_name,
  categoryId: r.category_id,
  categoryCode: r.category_code,
  priority: r.priority_name,
  priorityId: r.priority_id,
  priorityCode: r.priority_code,
  status: r.status_name,
  statusId: r.status_id,
  statusCode: r.status_code,
  statusColor: r.status_color,
  preferredContactMethod: r.contact_method_name || null,
  adminApprovalStatus: r.admin_approval_status,
  assignedAgent: r.assigned_agent_id
    ? { id: r.assigned_agent_id, name: r.assigned_agent_name }
    : null,
  approvedByAdmin: r.approved_by_admin_id
    ? { id: r.approved_by_admin_id, name: r.approved_by_admin_name }
    : null,
  createdDate: r.created_at,
  lastUpdated: r.last_activity_at || r.updated_at,
});

const buildDetail = async (
  ticketId,
  { includeStaffData = true, viewerBasePath = "/api/support/tickets" } = {}
) => {
  const [header, messages, attachments, notes, history] = await Promise.all([
    model.getTicketHeader(ticketId),
    model.getMessages(ticketId),
    model.getAttachments(ticketId),
    includeStaffData ? model.getNotes(ticketId) : Promise.resolve([]),
    includeStaffData ? model.getHistory(ticketId) : Promise.resolve([]),
  ]);

  const attachmentsByMessage = {};
  const ticketAttachments = [];

  for (const a of attachments) {
    const shaped = {
      id: a.id,
      kind: a.attachment_kind,
      name: a.original_name,
      mimeType: a.mime_type,
      size: a.size_bytes,
      durationSeconds: a.duration_seconds || null,
      url: `${viewerBasePath}/${header.ticket_code}/attachments/${a.id}`,
    };
    if (a.message_id) {
      (attachmentsByMessage[a.message_id] ||= []).push(shaped);
    } else {
      ticketAttachments.push(shaped);
    }
  }

  const detail = {
    ticket: {
      ...toListItem(header),
      description: header.description,
      userEmail: header.user_email,
      userPhone: header.user_phone,
      adminReviewNote: includeStaffData ? header.admin_review_note : undefined,
      resolvedAt: header.resolved_at,
      closedAt: header.closed_at,
      attachments: ticketAttachments,
    },
    messages: messages.map((m) => ({
      id: m.id,
      sender: m.sender_type,
      senderId: m.sender_id,
      senderName: m.sender_name,
      senderRole: m.sender_role,
      messageType: m.message_type,
      text: m.body,
      attachments: attachmentsByMessage[m.id] || [],
      time: m.created_at,
    })),
  };

  if (includeStaffData) {
    detail.internalNotes = notes.map((n) => ({
      id: n.id,
      note: n.note,
      authorId: n.author_id,
      author: n.author_name,
      time: n.created_at,
    }));
    detail.history = history.map((h) => ({
      id: h.id,
      action: h.action,
      from: h.from_value,
      to: h.to_value,
      remarks: h.remarks || null,
      actorId: h.actor_id,
      actor: h.actor_name,
      time: h.created_at,
    }));
  }

  return detail;
};

const getMetadata = async (role) => {
  const [categories, statuses, priorities, contactMethods] = await Promise.all([
    model.getActiveCategories(role),
    model.getActiveStatuses(),
    model.getActivePriorities(),
    model.getActiveContactMethods(),
  ]);
  return { categories, statuses, priorities, contactMethods };
};

const createTicket = async (actor, payload, files = []) => {
  try {
    const categoryRef = payload.categoryId || payload.category || payload.issueType;
    const category = await model.findCategory(categoryRef);
    if (!category) throw httpError(400, "Valid ticket category is required");

    const priority = await model.findPriority(payload.priorityId || payload.priority || "MEDIUM");
    if (!priority) throw httpError(400, "Invalid ticket priority");

    const openStatus = await model.findStatus("OPEN");
    if (!openStatus) throw httpError(500, "Ticket status master data is not seeded");

    let contactMethod = null;
    if (payload.contactMethodId || payload.contactMethod) {
      contactMethod = await model.findContactMethod(payload.contactMethodId || payload.contactMethod);
      if (!contactMethod) throw httpError(400, "Invalid preferred contact method");
    }

    const description = (payload.description || "").trim() || null;
    const durationSeconds = payload.durationSeconds ? Number(payload.durationSeconds) : null;

    const created = await db.transaction(async (trx) => {
      const [ticket] = await trx("support_tickets")
        .insert({
          user_id: actor.id,
          requester_role_id: actor.roleId,
          category_id: category.id,
          priority_id: priority.id,
          status_id: openStatus.id,
          preferred_contact_method_id: contactMethod ? contactMethod.id : null,
          subject: payload.subject.trim(),
          description,
          source: "portal_form",
          admin_approval_status: "pending_assignment",
        })
        .returning("*");

      let initialMessageId = null;
      if (description || files.length > 0) {
        const hasVoice = files.some((f) => detectAttachmentKind(f.mimetype) === "voice");
        const [msg] = await trx("support_ticket_messages")
          .insert({
            ticket_id: ticket.id,
            sender_id: actor.id,
            sender_type: "user",
            message_type: hasVoice ? "voice" : files.length && !description ? "file" : "text",
            body: description,
          })
          .returning("id");
        initialMessageId = msg.id;
      }

      if (files.length > 0) {
        await trx("support_ticket_attachments").insert(
          files.map((f) => ({
            ticket_id: ticket.id,
            message_id: initialMessageId,
            uploaded_by: actor.id,
            attachment_kind: detectAttachmentKind(f.mimetype),
            original_name: Buffer.from(f.originalname, "latin1").toString("utf8").slice(0, 255),
            stored_name: f.filename,
            mime_type: f.mimetype,
            size_bytes: f.size,
            duration_seconds:
              detectAttachmentKind(f.mimetype) === "voice" ? durationSeconds : null,
          }))
        );
      }

      await trx("support_ticket_history").insert({
        ticket_id: ticket.id,
        actor_id: actor.id,
        action: "created",
        to_value: openStatus.name,
        remarks: "Ticket raised via Portal",
      });

      await notificationService.notifyAdmins(
        {
          ticketId: ticket.id,
          type: "ticket_created",
          title: "New Support Ticket",
          message: `Ticket ${ticket.ticket_code} ("${ticket.subject}") awaits assignment.`,
        },
        trx
      );

      await notificationService.dispatchNotifications(
        [
          {
            recipientId: actor.id,
            ticketId: ticket.id,
            type: "ticket_created",
            title: "Ticket Created",
            message: `Your ticket ${ticket.ticket_code} has been created.`,
          },
        ],
        {
          trx,
          preferredContactMethodCode: contactMethod?.code || null,
          emailRecipientId: actor.id,
        }
      );

      return ticket;
    });

    return buildDetail(created.id, {
      includeStaffData: false,
      viewerBasePath: "/api/support/tickets/mine",
    });
  } catch (err) {
    await removeUploadedFiles(files);
    throw err;
  }
};

const listMyRaisedTickets = async (userId, q) => {
  const page = Number(q.page) || 1;
  const limit = Number(q.limit) || DEFAULT_PAGE_SIZE;
  const { rows, total } = await model.listTickets(
    {
      userId,
      status: q.status,
      statusId: q.statusId,
      category: q.category,
      categoryId: q.categoryId,
      date: q.date,
      search: q.search,
    },
    { page, limit }
  );

  return {
    tickets: rows.map(toListItem),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

const getMyRaisedTicket = async (userId, ref) => {
  const ticket = await loadTicket(ref);
  if (Number(ticket.user_id) !== Number(userId)) {
    throw httpError(403, "You can only view your own support tickets");
  }
  return buildDetail(ticket.id, {
    includeStaffData: false,
    viewerBasePath: "/api/support/tickets/mine",
  });
};

const addRequesterMessage = async (actor, ref, { text, messageType, durationSeconds, files = [] }) => {
  try {
    const body = (text || "").trim();
    if (!body && files.length === 0) {
      throw httpError(400, "Message text or an attachment is required");
    }

    const ticket = await loadTicket(ref);
    if (Number(ticket.user_id) !== Number(actor.id)) {
      throw httpError(403, "You can only reply to your own support tickets");
    }
    if (ticket.status_code === "CLOSED") {
      throw httpError(409, "This ticket is closed.");
    }

    const inProgressStatus = await model.findStatus("IN_PROGRESS");

    await db.transaction(async (trx) => {
      const hasVoice =
        messageType === "voice" || files.some((f) => detectAttachmentKind(f.mimetype) === "voice");
      const [msg] = await trx("support_ticket_messages")
        .insert({
          ticket_id: ticket.id,
          sender_id: actor.id,
          sender_type: "user",
          message_type: hasVoice ? "voice" : files.length && !body ? "file" : "text",
          body: body || null,
        })
        .returning("id");

      if (files.length) {
        await trx("support_ticket_attachments").insert(
          files.map((f) => ({
            ticket_id: ticket.id,
            message_id: msg.id,
            uploaded_by: actor.id,
            attachment_kind: detectAttachmentKind(f.mimetype),
            original_name: Buffer.from(f.originalname, "latin1").toString("utf8").slice(0, 255),
            stored_name: f.filename,
            mime_type: f.mimetype,
            size_bytes: f.size,
            duration_seconds:
              detectAttachmentKind(f.mimetype) === "voice" && durationSeconds
                ? Number(durationSeconds)
                : null,
          }))
        );
      }

      const ticketPatch = { last_activity_at: trx.fn.now(), updated_at: trx.fn.now() };
      if (["AWAITING_RESPONSE", "RESOLVED"].includes(ticket.status_code) && inProgressStatus) {
        ticketPatch.status_id = inProgressStatus.id;
        await trx("support_ticket_history").insert({
          ticket_id: ticket.id,
          actor_id: actor.id,
          action: "status_changed",
          from_value: ticket.status_name,
          to_value: inProgressStatus.name,
          remarks: "Requester replied",
        });
      }

      await trx("support_tickets").where({ id: ticket.id }).update(ticketPatch);

      if (ticket.assigned_agent_id) {
        await notificationService.dispatchNotifications(
          [
            {
              recipientId: ticket.assigned_agent_id,
              ticketId: ticket.id,
              type: "user_replied",
              title: "User Replied",
              message: `Requester replied on ticket ${ticket.ticket_code}.`,
            },
          ],
          { trx }
        );
      } else {
        await notificationService.notifyAdmins(
          {
            ticketId: ticket.id,
            type: "user_replied",
            title: "User Replied",
            message: `Requester replied on unassigned ticket ${ticket.ticket_code}.`,
          },
          trx
        );
      }
    });

    return buildDetail(ticket.id, {
      includeStaffData: false,
      viewerBasePath: "/api/support/tickets/mine",
    });
  } catch (err) {
    await removeUploadedFiles(files);
    throw err;
  }
};

const listTickets = async (actor, q) => {
  const page = Number(q.page) || 1;
  const limit = Number(q.limit) || DEFAULT_PAGE_SIZE;
  const isSupportOnly = String(actor.roleName).toLowerCase() === "support";
  const assignedToMe = String(q.assignedToMe || "").toLowerCase() === "true";

  const { rows, total } = await model.listTickets(
    {
      status: q.status,
      statusId: q.statusId,
      category: q.category,
      categoryId: q.categoryId,
      priority: q.priority,
      priorityId: q.priorityId,
      role: q.role,
      date: q.date,
      approvalStatus: q.approvalStatus,
      assignedAgentId: isSupportOnly && assignedToMe ? actor.id : q.assignedAgentId,
      search: q.search,
    },
    { page, limit }
  );

  return {
    tickets: rows.map(toListItem),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

const getTicketCounts = async (actor, q) => {
  const isSupportOnly = String(actor.roleName).toLowerCase() === "support";
  const assignedToMe = String(q.assignedToMe || "").toLowerCase() === "true";

  const { statusRows, approvalRows } = await model.getTicketCounts({
    assignedAgentId: isSupportOnly && assignedToMe ? actor.id : q.assignedAgentId,
  });

  const byStatus = Object.fromEntries(statusRows.map((r) => [r.code, r.count]));
  const byApproval = Object.fromEntries(approvalRows.map((r) => [r.admin_approval_status, r.count]));
  const all = statusRows.reduce((sum, r) => sum + r.count, 0);

  return {
    all,
    open: byStatus.OPEN || 0,
    inProgress: byStatus.IN_PROGRESS || 0,
    awaitingResponse: byStatus.AWAITING_RESPONSE || 0,
    resolved: byStatus.RESOLVED || 0,
    closed: byStatus.CLOSED || 0,
    pendingAssignment: byApproval.pending_assignment || 0,
    pendingClosure: byApproval.pending_closure || 0,
  };
};

const getTicket = async (ref) => {
  const ticket = await loadTicket(ref);
  return buildDetail(ticket.id, { includeStaffData: true });
};

const listAgents = async () =>
  (await model.listAgents()).map((a) => ({ id: a.id, name: a.name, email: a.email }));

const assignTicket = async (ref, adminActor, { assignedAgentId, priorityId, priority, remarks }) => {
  if (String(adminActor.roleName).toLowerCase() !== "admin") {
    throw httpError(403, "Only Admin can assign and approve support tickets");
  }

  const ticketId = await db.transaction(async (trx) => {
    const existing = await model.findTicketByRef(ref, trx);
    if (!existing) throw httpError(404, "Ticket not found");

    const t = await trx("support_tickets").where({ id: existing.id }).forUpdate().first();
    const agent = await model.findActiveAgentById(Number(assignedAgentId), trx);
    if (!agent) throw httpError(400, "Selected agent is not an active support user");

    const fromName = t.assigned_agent_id ? await model.getUserName(t.assigned_agent_id, trx) : "Unassigned";
    const action = t.assigned_agent_id ? "reassigned" : "assigned";

    const patch = {
      assigned_agent_id: agent.id,
      assigned_by_admin_id: adminActor.id,
      assigned_at: trx.fn.now(),
      admin_approval_status: "approved",
      approved_by_admin_id: adminActor.id,
      approved_at: trx.fn.now(),
      admin_review_note: remarks || t.admin_review_note,
      last_activity_at: trx.fn.now(),
      updated_at: trx.fn.now(),
    };

    const historyRows = [
      {
        ticket_id: t.id,
        actor_id: adminActor.id,
        action,
        from_value: fromName,
        to_value: agent.name,
        remarks: remarks || null,
      },
    ];

    if (priorityId || priority) {
      const nextPriority = await model.findPriority(priorityId || priority, trx);
      if (!nextPriority) throw httpError(400, "Invalid ticket priority");
      if (nextPriority.id !== t.priority_id) {
        patch.priority_id = nextPriority.id;
        historyRows.push({
          ticket_id: t.id,
          actor_id: adminActor.id,
          action: "priority_changed",
          from_value: existing.priority_name,
          to_value: nextPriority.name,
          remarks: null,
        });
      }
    }

    if (existing.status_code === "OPEN") {
      const inProgress = await model.findStatus("IN_PROGRESS", trx);
      if (inProgress) {
        patch.status_id = inProgress.id;
        historyRows.push({
          ticket_id: t.id,
          actor_id: adminActor.id,
          action: "status_changed",
          from_value: existing.status_name,
          to_value: inProgress.name,
          remarks: "Moved to In Progress upon Admin assignment",
        });
      }
    }

    await trx("support_tickets").where({ id: t.id }).update(patch);
    await trx("support_ticket_history").insert(historyRows);

    await notificationService.dispatchNotifications(
      [
        {
          recipientId: agent.id,
          ticketId: t.id,
          type: "ticket_assigned",
          title: "Ticket Assigned",
          message: `Ticket ${existing.ticket_code} has been assigned to you by Admin.`,
        },
        {
          recipientId: existing.user_id,
          ticketId: t.id,
          type: "status_updated",
          title: "Ticket Assigned",
          message: `Your ticket ${existing.ticket_code} has been assigned to ${agent.name}.`,
        },
      ],
      {
        trx,
        preferredContactMethodCode: existing.contact_method_code,
        emailRecipientId: existing.user_id,
      }
    );

    return t.id;
  });

  return buildDetail(ticketId, { includeStaffData: true });
};

const applyStatusChange = async ({ trx, existing, t, nextStatus, actor, remarks }) => {
  const isAdmin = String(actor.roleName).toLowerCase() === "admin";
  if (nextStatus.requires_admin_approval && !isAdmin) {
    throw httpError(
      403,
      "Only Admin can give final approval to close a ticket. Mark it Resolved to submit for Admin approval."
    );
  }

  const patch = { status_id: nextStatus.id };
  let action = "status_changed";

  if (nextStatus.code === "RESOLVED") {
    patch.resolved_by_agent_id = actor.id;
    patch.resolved_at = trx.fn.now();
    patch.closed_at = null;
    patch.admin_approval_status = "pending_closure";
    action = "closure_requested";
  } else if (nextStatus.code === "CLOSED") {
    patch.closed_at = trx.fn.now();
    patch.approved_by_admin_id = actor.id;
    patch.approved_at = trx.fn.now();
    patch.admin_approval_status = "closure_approved";
    action = "closure_approved";
  } else {
    patch.closed_at = null;
    if (t.admin_approval_status === "pending_closure") {
      patch.admin_approval_status = "approved";
    }
  }

  return { patch, action, remarks: remarks || null };
};

const updateStatus = async (ref, actor, { statusId, status, internalNote }) => {
  const nextStatus = await model.findStatus(statusId || status);
  if (!nextStatus) throw httpError(400, "Invalid ticket status");

  const note = typeof internalNote === "string" ? internalNote.trim() : "";

  const ticketId = await db.transaction(async (trx) => {
    const existing = await model.findTicketByRef(ref, trx);
    if (!existing) throw httpError(404, "Ticket not found");

    const t = await trx("support_tickets").where({ id: existing.id }).forUpdate().first();
    if (nextStatus.id === t.status_id && !note) return t.id;

    const patch = { last_activity_at: trx.fn.now(), updated_at: trx.fn.now() };
    if (nextStatus.id !== t.status_id) {
      const change = await applyStatusChange({ trx, existing, t, nextStatus, actor });
      Object.assign(patch, change.patch);

      await trx("support_ticket_history").insert({
        ticket_id: t.id,
        actor_id: actor.id,
        action: change.action,
        from_value: existing.status_name,
        to_value: nextStatus.name,
        remarks: change.remarks,
      });

      if (nextStatus.code === "RESOLVED") {
        await notificationService.notifyAdmins(
          {
            ticketId: t.id,
            type: "closure_requested",
            title: "Closure Approval Needed",
            message: `Ticket ${existing.ticket_code} was marked Resolved and awaits your final approval.`,
          },
          trx
        );
      }

      await notificationService.dispatchNotifications(
        [
          {
            recipientId: existing.user_id,
            ticketId: t.id,
            type: "status_updated",
            title: "Status Updated",
            message: `Your ticket ${existing.ticket_code} is marked as ${nextStatus.name}.`,
          },
        ],
        {
          trx,
          preferredContactMethodCode: existing.contact_method_code,
          emailRecipientId: existing.user_id,
        }
      );
    }

    if (note) {
      await trx("support_ticket_notes").insert({
        ticket_id: t.id,
        author_id: actor.id,
        note,
      });
    }

    await trx("support_tickets").where({ id: t.id }).update(patch);
    return t.id;
  });

  return buildDetail(ticketId, { includeStaffData: true });
};

const reviewClosureApproval = async (ref, adminActor, { decision, remarks }) => {
  if (String(adminActor.roleName).toLowerCase() !== "admin") {
    throw httpError(403, "Only Admin can perform final ticket approval");
  }

  const closedStatus = await model.findStatus("CLOSED");
  const inProgressStatus = await model.findStatus("IN_PROGRESS");

  const ticketId = await db.transaction(async (trx) => {
    const existing = await model.findTicketByRef(ref, trx);
    if (!existing) throw httpError(404, "Ticket not found");

    const t = await trx("support_tickets").where({ id: existing.id }).forUpdate().first();
    if (existing.status_code !== "RESOLVED" && t.admin_approval_status !== "pending_closure") {
      throw httpError(409, "Only Resolved tickets awaiting approval can be reviewed");
    }

    const approved = decision === "approve";
    const targetStatus = approved ? closedStatus : inProgressStatus;
    const approvalState = approved ? "closure_approved" : "closure_rejected";

    await trx("support_tickets")
      .where({ id: t.id })
      .update({
        status_id: targetStatus.id,
        admin_approval_status: approvalState,
        approved_by_admin_id: adminActor.id,
        approved_at: trx.fn.now(),
        admin_review_note: remarks || null,
        closed_at: approved ? trx.fn.now() : null,
        last_activity_at: trx.fn.now(),
        updated_at: trx.fn.now(),
      });

    await trx("support_ticket_history").insert({
      ticket_id: t.id,
      actor_id: adminActor.id,
      action: approvalState,
      from_value: existing.status_name,
      to_value: targetStatus.name,
      remarks: remarks || null,
    });

    const notifications = [
      {
        recipientId: existing.user_id,
        ticketId: t.id,
        type: approved ? "closure_approved" : "status_updated",
        title: approved ? "Ticket Closed" : "Ticket Reopened",
        message: approved
          ? `Your ticket ${existing.ticket_code} has been approved and closed.`
          : `Your ticket ${existing.ticket_code} was moved back to In Progress for further review.`,
      },
    ];

    if (t.assigned_agent_id) {
      notifications.push({
        recipientId: t.assigned_agent_id,
        ticketId: t.id,
        type: approvalState,
        title: approved ? "Closure Approved" : "Closure Rejected",
        message: approved
          ? `Admin approved closure of ticket ${existing.ticket_code}.`
          : `Admin rejected closure of ticket ${existing.ticket_code}${remarks ? `: ${remarks}` : "."}`,
      });
    }

    await notificationService.dispatchNotifications(notifications, {
      trx,
      preferredContactMethodCode: existing.contact_method_code,
      emailRecipientId: existing.user_id,
    });

    return t.id;
  });

  return buildDetail(ticketId, { includeStaffData: true });
};

const addInternalNote = async (ref, actor, noteText) => {
  const note = String(noteText || "").trim();
  if (!note) throw httpError(400, "Internal note cannot be empty");

  const ticket = await loadTicket(ref);
  await db.transaction(async (trx) => {
    await trx("support_ticket_notes").insert({
      ticket_id: ticket.id,
      author_id: actor.id,
      note,
    });
    await trx("support_tickets")
      .where({ id: ticket.id })
      .update({ last_activity_at: trx.fn.now(), updated_at: trx.fn.now() });
  });

  return buildDetail(ticket.id, { includeStaffData: true });
};

const updateTicketCompat = async (ref, actor, payload) => {
  if (payload.assignedAgentId !== undefined) {
    await assignTicket(ref, actor, {
      assignedAgentId: payload.assignedAgentId,
      priorityId: payload.priorityId,
      priority: payload.priority,
    });
  } else if (payload.priorityId !== undefined || payload.priority !== undefined) {
    const nextPriority = await model.findPriority(payload.priorityId || payload.priority);
    if (!nextPriority) throw httpError(400, "Invalid ticket priority");
    await db.transaction(async (trx) => {
      const existing = await model.findTicketByRef(ref, trx);
      if (!existing) throw httpError(404, "Ticket not found");
      if (nextPriority.id !== existing.priority_id) {
        await trx("support_tickets")
          .where({ id: existing.id })
          .update({ priority_id: nextPriority.id, updated_at: trx.fn.now() });
        await trx("support_ticket_history").insert({
          ticket_id: existing.id,
          actor_id: actor.id,
          action: "priority_changed",
          from_value: existing.priority_name,
          to_value: nextPriority.name,
        });
      }
    });
  }

  if (payload.statusId !== undefined || payload.status !== undefined || payload.internalNote) {
    return updateStatus(ref, actor, {
      statusId: payload.statusId,
      status: payload.status,
      internalNote: payload.internalNote,
    });
  }

  return getTicket(ref);
};

const addStaffMessage = async (ref, actor, { text, messageType, durationSeconds, files = [] }) => {
  try {
    const body = (text || "").trim();
    if (!body && files.length === 0) {
      throw httpError(400, "Message text or an attachment is required");
    }

    const ticket = await loadTicket(ref);
    if (ticket.status_code === "CLOSED") {
      throw httpError(409, "This ticket is closed. Reopen it before replying.");
    }

    const awaitingStatus = await model.findStatus("AWAITING_RESPONSE");
    const isAdmin = String(actor.roleName).toLowerCase() === "admin";

    await db.transaction(async (trx) => {
      const hasVoice =
        messageType === "voice" || files.some((f) => detectAttachmentKind(f.mimetype) === "voice");
      const [msg] = await trx("support_ticket_messages")
        .insert({
          ticket_id: ticket.id,
          sender_id: actor.id,
          sender_type: isAdmin ? "admin" : "support",
          message_type: hasVoice ? "voice" : files.length && !body ? "file" : "text",
          body: body || null,
        })
        .returning("id");

      if (files.length) {
        await trx("support_ticket_attachments").insert(
          files.map((f) => ({
            ticket_id: ticket.id,
            message_id: msg.id,
            uploaded_by: actor.id,
            attachment_kind: detectAttachmentKind(f.mimetype),
            original_name: Buffer.from(f.originalname, "latin1").toString("utf8").slice(0, 255),
            stored_name: f.filename,
            mime_type: f.mimetype,
            size_bytes: f.size,
            duration_seconds:
              detectAttachmentKind(f.mimetype) === "voice" && durationSeconds
                ? Number(durationSeconds)
                : null,
          }))
        );
      }

      const patch = { last_activity_at: trx.fn.now(), updated_at: trx.fn.now() };
      if (["OPEN", "IN_PROGRESS"].includes(ticket.status_code) && awaitingStatus) {
        patch.status_id = awaitingStatus.id;
        await trx("support_ticket_history").insert({
          ticket_id: ticket.id,
          actor_id: actor.id,
          action: "status_changed",
          from_value: ticket.status_name,
          to_value: awaitingStatus.name,
          remarks: "Support team replied",
        });
      }

      await trx("support_tickets").where({ id: ticket.id }).update(patch);

      await notificationService.dispatchNotifications(
        [
          {
            recipientId: ticket.user_id,
            ticketId: ticket.id,
            type: "support_replied",
            title: "Support Replied",
            message: `Support replied to your ticket ${ticket.ticket_code}.`,
          },
        ],
        {
          trx,
          preferredContactMethodCode: ticket.contact_method_code,
          emailRecipientId: ticket.user_id,
        }
      );
    });

    return buildDetail(ticket.id, { includeStaffData: true });
  } catch (err) {
    await removeUploadedFiles(files);
    throw err;
  }
};

const getAttachmentFile = async (ref, attachmentId, requesterUserId = null) => {
  const ticket = await loadTicket(ref);
  if (requesterUserId !== null && Number(ticket.user_id) !== Number(requesterUserId)) {
    throw httpError(403, "You can only access attachments on your own tickets");
  }
  const att = await model.getAttachment(ticket.id, Number(attachmentId));
  if (!att) throw httpError(404, "Attachment not found");
  const filePath = path.join(UPLOAD_DIR, path.basename(att.stored_name));
  if (!fs.existsSync(filePath)) throw httpError(404, "File is no longer available");
  return { filePath, name: att.original_name, mimeType: att.mime_type };
};

module.exports = {
  getMetadata,
  createTicket,
  listMyRaisedTickets,
  getMyRaisedTicket,
  addRequesterMessage,
  listTickets,
  getTicketCounts,
  getTicket,
  listAgents,
  assignTicket,
  updateStatus,
  reviewClosureApproval,
  addInternalNote,
  updateTicketCompat,
  addStaffMessage,
  getAttachmentFile,
};
