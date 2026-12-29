/**
 * Unifies the support schema on top of the 20261214 baseline migrations:
 * - Creates 6 master/config tables + 2 seeded Help Center tables + support_profiles
 * - Migrates support_tickets from string enums to master table FKs & Admin approval fields
 * - Extends messages, attachments (nullable message_id + voice duration), and history
 * @param { import("knex").Knex } knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable("ticket_categories", (table) => {
    table.increments("id").primary();
    table.string("code", 50).notNullable().unique();
    table.string("name", 100).notNullable().unique();
    table.string("description", 255).nullable();
    table
      .jsonb("applicable_roles")
      .notNullable()
      .defaultTo(knex.raw("'[\"patient\",\"doctor\",\"support\"]'::jsonb"));
    table.integer("display_order").notNullable().defaultTo(0);
    table.boolean("is_active").notNullable().defaultTo(true);
    table.timestamps(true, true);
  });

  await knex.schema.createTable("ticket_statuses", (table) => {
    table.increments("id").primary();
    table.string("code", 50).notNullable().unique();
    table.string("name", 50).notNullable().unique();
    table.string("color_token", 30).notNullable().defaultTo("blue");
    table.boolean("is_terminal").notNullable().defaultTo(false);
    table.boolean("requires_admin_approval").notNullable().defaultTo(false);
    table.integer("display_order").notNullable().defaultTo(0);
    table.boolean("is_active").notNullable().defaultTo(true);
    table.timestamps(true, true);
  });

  await knex.schema.createTable("ticket_priorities", (table) => {
    table.increments("id").primary();
    table.string("code", 30).notNullable().unique();
    table.string("name", 50).notNullable().unique();
    table.integer("sla_hours").unsigned().notNullable().defaultTo(24);
    table.string("color_token", 30).notNullable().defaultTo("amber");
    table.integer("display_order").notNullable().defaultTo(0);
    table.boolean("is_active").notNullable().defaultTo(true);
    table.timestamps(true, true);
  });

  await knex.schema.createTable("contact_methods", (table) => {
    table.increments("id").primary();
    table.string("code", 30).notNullable().unique();
    table.string("name", 50).notNullable().unique();
    table.integer("display_order").notNullable().defaultTo(0);
    table.boolean("is_active").notNullable().defaultTo(true);
    table.timestamps(true, true);
  });

  await knex.schema.createTable("faq_categories", (table) => {
    table.increments("id").primary();
    table.string("code", 60).notNullable().unique();
    table.string("title", 120).notNullable();
    table.string("subtitle", 255).nullable();
    table
      .enum("target_role", ["patient", "doctor", "all"])
      .notNullable()
      .defaultTo("all");
    table.integer("display_order").notNullable().defaultTo(0);
    table.boolean("is_active").notNullable().defaultTo(true);
    table.timestamps(true, true);
  });

  await knex.schema.createTable("support_contact_configs", (table) => {
    table.increments("id").primary();
    table
      .enum("portal_role", ["all", "patient", "doctor"])
      .notNullable()
      .unique();
    table.string("support_email", 255).notNullable();
    table.string("support_phone", 30).notNullable();
    table.string("working_hours_text", 255).notNullable();
    table.string("closed_days_text", 255).nullable();
    table.string("sla_message", 255).notNullable();
    table.boolean("is_live_chat_enabled").notNullable().defaultTo(true);
    table.timestamps(true, true);
  });

  await knex.schema.createTable("faqs", (table) => {
    table.increments("id").primary();
    table
      .integer("faq_category_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("faq_categories")
      .onDelete("CASCADE");
    table.text("question").notNullable();
    table.text("answer").notNullable();
    table
      .enum("target_role", ["patient", "doctor", "all"])
      .notNullable()
      .defaultTo("all");
    table.integer("display_order").notNullable().defaultTo(0);
    table.boolean("is_active").notNullable().defaultTo(true);
    table.timestamps(true, true);

    table.index(["faq_category_id", "is_active"]);
  });

  await knex.schema.createTable("tutorials", (table) => {
    table.increments("id").primary();
    table.string("title", 200).notNullable();
    table.text("description").nullable();
    table.text("video_url").notNullable();
    table.text("thumbnail_url").nullable();
    table.integer("duration_seconds").unsigned().nullable();
    table
      .enum("target_role", ["patient", "doctor", "all"])
      .notNullable()
      .defaultTo("doctor");
    table.integer("display_order").notNullable().defaultTo(0);
    table.boolean("is_active").notNullable().defaultTo(true);
    table.timestamps(true, true);

    table.index(["target_role", "is_active"]);
  });

  const hasSupportProfiles = await knex.schema.hasTable("support_profiles");
  if (!hasSupportProfiles) {
    await knex.schema.createTable("support_profiles", (table) => {
      table.increments("id").primary();
      table
        .integer("user_id")
        .unsigned()
        .notNullable()
        .unique()
        .references("id")
        .inTable("users")
        .onDelete("CASCADE");
      table.string("gender", 30).nullable();
      table.string("city", 100).nullable();
      table.text("profile_image").nullable();
      table.timestamps(true, true);
    });
  }

  // Ensure baseline master rows exist before migrating existing support_tickets rows
  await knex("ticket_categories")
    .insert([
      { code: "TECHNICAL", name: "Technical Issue", display_order: 1 },
      { code: "APPOINTMENT", name: "Appointment Issue", display_order: 2 },
      { code: "BILLING", name: "Billing / Payment", display_order: 3 },
      { code: "INSURANCE", name: "Insurance", display_order: 4 },
      { code: "RECORDS", name: "Records / Reports", display_order: 5 },
      { code: "DEVICES", name: "Devices & Measurements", display_order: 6 },
      { code: "PRIVACY", name: "Privacy & Security", display_order: 7 },
      { code: "ACCOUNT", name: "Account / Profile", display_order: 8 },
      { code: "OTHER", name: "Other", display_order: 9 },
    ])
    .onConflict("code")
    .ignore();

  await knex("ticket_statuses")
    .insert([
      { code: "OPEN", name: "Open", color_token: "blue", is_terminal: false, requires_admin_approval: false, display_order: 1 },
      { code: "IN_PROGRESS", name: "In Progress", color_token: "amber", is_terminal: false, requires_admin_approval: false, display_order: 2 },
      { code: "AWAITING_RESPONSE", name: "Awaiting Response", color_token: "purple", is_terminal: false, requires_admin_approval: false, display_order: 3 },
      { code: "RESOLVED", name: "Resolved", color_token: "green", is_terminal: false, requires_admin_approval: false, display_order: 4 },
      { code: "CLOSED", name: "Closed", color_token: "red", is_terminal: true, requires_admin_approval: true, display_order: 5 },
    ])
    .onConflict("code")
    .ignore();

  await knex("ticket_priorities")
    .insert([
      { code: "LOW", name: "Low", sla_hours: 48, color_token: "gray", display_order: 1 },
      { code: "MEDIUM", name: "Medium", sla_hours: 24, color_token: "amber", display_order: 2 },
      { code: "HIGH", name: "High", sla_hours: 4, color_token: "red", display_order: 3 },
    ])
    .onConflict("code")
    .ignore();

  await knex("contact_methods")
    .insert([
      { code: "EMAIL", name: "Email", display_order: 1 },
      { code: "SMS", name: "SMS", display_order: 2 },
      { code: "IN_APP", name: "In-app", display_order: 3 },
    ])
    .onConflict("code")
    .ignore();

  // Upgrade support_tickets
  await knex.raw("ALTER TABLE support_tickets ALTER COLUMN subject TYPE VARCHAR(255)");
  await knex.schema.alterTable("support_tickets", (table) => {
    table
      .integer("requester_role_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("roles")
      .onDelete("RESTRICT");
    table
      .integer("category_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("ticket_categories")
      .onDelete("RESTRICT");
    table
      .integer("priority_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("ticket_priorities")
      .onDelete("RESTRICT");
    table
      .integer("status_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("ticket_statuses")
      .onDelete("RESTRICT");
    table
      .integer("preferred_contact_method_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("contact_methods")
      .onDelete("SET NULL");
    table
      .enum("source", ["portal_form", "live_chat"])
      .notNullable()
      .defaultTo("portal_form");
    table
      .integer("assigned_by_admin_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("users")
      .onDelete("SET NULL");
    table.timestamp("assigned_at", { useTz: true }).nullable();
    table
      .enum("admin_approval_status", [
        "pending_assignment",
        "approved",
        "pending_closure",
        "closure_approved",
        "closure_rejected",
      ])
      .notNullable()
      .defaultTo("pending_assignment");
    table
      .integer("approved_by_admin_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("users")
      .onDelete("SET NULL");
    table.timestamp("approved_at", { useTz: true }).nullable();
    table.text("admin_review_note").nullable();
    table
      .integer("resolved_by_agent_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("users")
      .onDelete("SET NULL");
    table
      .timestamp("last_activity_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
  });

  // Backfill any existing rows from old enum columns into master FKs
  await knex.raw(`
    UPDATE support_tickets t
    SET
      requester_role_id = u.role_id,
      category_id = COALESCE(
        (SELECT id FROM ticket_categories c WHERE LOWER(c.name) = LOWER(t.category::text) LIMIT 1),
        (SELECT id FROM ticket_categories WHERE code = 'OTHER' LIMIT 1)
      ),
      priority_id = COALESCE(
        (SELECT id FROM ticket_priorities p WHERE LOWER(p.name) = LOWER(t.priority::text) LIMIT 1),
        (SELECT id FROM ticket_priorities WHERE code = 'MEDIUM' LIMIT 1)
      ),
      status_id = COALESCE(
        (SELECT id FROM ticket_statuses s WHERE LOWER(s.name) = LOWER(t.status::text) LIMIT 1),
        (SELECT id FROM ticket_statuses WHERE code = 'OPEN' LIMIT 1)
      ),
      admin_approval_status = CASE
        WHEN t.status::text = 'Closed' THEN 'closure_approved'
        WHEN t.status::text = 'Resolved' THEN 'pending_closure'
        WHEN t.assigned_agent_id IS NOT NULL THEN 'approved'
        ELSE 'pending_assignment'
      END,
      last_activity_at = COALESCE(t.updated_at, t.created_at, NOW())
    FROM users u
    WHERE u.id = t.user_id
  `);

  // Keep the legacy Doctor ticket columns alongside the master foreign keys.
  // The Doctor API still inserts/reads doctor_id, category, priority and
  // status, while Patient/Admin workflows use user_id and the master IDs.
  await knex.raw(`
    CREATE OR REPLACE FUNCTION support_ticket_doctor_owner_sync()
    RETURNS trigger AS $$
    DECLARE
      doctor_user_id INTEGER;
      role_id_value INTEGER;
      category_name_value TEXT;
      priority_name_value TEXT;
      status_name_value TEXT;
      master_id_value INTEGER;
    BEGIN
      IF NEW.doctor_id IS NOT NULL THEN
        SELECT d.user_id INTO doctor_user_id FROM doctor d WHERE d.doc_id = NEW.doctor_id;
        IF doctor_user_id IS NULL THEN
          RAISE EXCEPTION 'Doctor % does not exist', NEW.doctor_id;
        END IF;
        IF NEW.user_id IS NULL THEN
          NEW.user_id := doctor_user_id;
        ELSIF NEW.user_id <> doctor_user_id THEN
          RAISE EXCEPTION 'Support ticket user does not own the supplied doctor profile';
        END IF;
      END IF;

      SELECT u.role_id INTO role_id_value FROM users u WHERE u.id = NEW.user_id;
      IF role_id_value IS NULL THEN
        RAISE EXCEPTION 'Support ticket owner % does not exist', NEW.user_id;
      END IF;
      IF TG_OP = 'INSERT' THEN
        NEW.requester_role_id := role_id_value;
      ELSIF NEW.requester_role_id IS NULL OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN
        NEW.requester_role_id := role_id_value;
      END IF;

      IF TG_OP = 'INSERT' THEN
        IF NEW.category_id IS NOT NULL THEN
          SELECT c.name INTO category_name_value FROM ticket_categories c WHERE c.id = NEW.category_id;
          NEW.category := COALESCE(category_name_value, NEW.category);
        ELSE
          SELECT c.id INTO master_id_value FROM ticket_categories c
            WHERE LOWER(c.name) = LOWER(NEW.category) OR UPPER(c.code) = UPPER(NEW.category)
            ORDER BY CASE WHEN LOWER(c.name) = LOWER(NEW.category) THEN 0 ELSE 1 END LIMIT 1;
          NEW.category_id := COALESCE(master_id_value, (SELECT id FROM ticket_categories WHERE code = 'OTHER' LIMIT 1));
        END IF;
      ELSIF NEW.category_id IS DISTINCT FROM OLD.category_id THEN
        SELECT c.name INTO category_name_value FROM ticket_categories c WHERE c.id = NEW.category_id;
        NEW.category := COALESCE(category_name_value, NEW.category);
      ELSIF NEW.category IS DISTINCT FROM OLD.category THEN
        SELECT c.id INTO master_id_value FROM ticket_categories c
          WHERE LOWER(c.name) = LOWER(NEW.category) OR UPPER(c.code) = UPPER(NEW.category)
          ORDER BY CASE WHEN LOWER(c.name) = LOWER(NEW.category) THEN 0 ELSE 1 END LIMIT 1;
        NEW.category_id := COALESCE(master_id_value, (SELECT id FROM ticket_categories WHERE code = 'OTHER' LIMIT 1));
      END IF;

      IF TG_OP = 'INSERT' THEN
        IF NEW.priority_id IS NOT NULL THEN
          SELECT p.name INTO priority_name_value FROM ticket_priorities p WHERE p.id = NEW.priority_id;
          NEW.priority := COALESCE(priority_name_value, NEW.priority);
        ELSE
          SELECT p.id INTO master_id_value FROM ticket_priorities p
            WHERE LOWER(p.name) = LOWER(NEW.priority) OR UPPER(p.code) = UPPER(NEW.priority)
            ORDER BY CASE WHEN LOWER(p.name) = LOWER(NEW.priority) THEN 0 ELSE 1 END LIMIT 1;
          NEW.priority_id := COALESCE(master_id_value, (SELECT id FROM ticket_priorities WHERE code = 'MEDIUM' LIMIT 1));
        END IF;
      ELSIF NEW.priority_id IS DISTINCT FROM OLD.priority_id THEN
        SELECT p.name INTO priority_name_value FROM ticket_priorities p WHERE p.id = NEW.priority_id;
        NEW.priority := COALESCE(priority_name_value, NEW.priority);
      ELSIF NEW.priority IS DISTINCT FROM OLD.priority THEN
        SELECT p.id INTO master_id_value FROM ticket_priorities p
          WHERE LOWER(p.name) = LOWER(NEW.priority) OR UPPER(p.code) = UPPER(NEW.priority)
          ORDER BY CASE WHEN LOWER(p.name) = LOWER(NEW.priority) THEN 0 ELSE 1 END LIMIT 1;
        NEW.priority_id := COALESCE(master_id_value, (SELECT id FROM ticket_priorities WHERE code = 'MEDIUM' LIMIT 1));
      END IF;

      IF TG_OP = 'INSERT' THEN
        IF NEW.status_id IS NOT NULL THEN
          SELECT s.name INTO status_name_value FROM ticket_statuses s WHERE s.id = NEW.status_id;
          NEW.status := COALESCE(status_name_value, NEW.status);
        ELSE
          SELECT s.id INTO master_id_value FROM ticket_statuses s
            WHERE LOWER(s.name) = LOWER(NEW.status) OR UPPER(s.code) = UPPER(NEW.status)
            ORDER BY CASE WHEN LOWER(s.name) = LOWER(NEW.status) THEN 0 ELSE 1 END LIMIT 1;
          NEW.status_id := COALESCE(master_id_value, (SELECT id FROM ticket_statuses WHERE code = 'OPEN' LIMIT 1));
        END IF;
      ELSIF NEW.status_id IS DISTINCT FROM OLD.status_id THEN
        SELECT s.name INTO status_name_value FROM ticket_statuses s WHERE s.id = NEW.status_id;
        NEW.status := COALESCE(status_name_value, NEW.status);
      ELSIF NEW.status IS DISTINCT FROM OLD.status THEN
        SELECT s.id INTO master_id_value FROM ticket_statuses s
          WHERE LOWER(s.name) = LOWER(NEW.status) OR UPPER(s.code) = UPPER(NEW.status)
          ORDER BY CASE WHEN LOWER(s.name) = LOWER(NEW.status) THEN 0 ELSE 1 END LIMIT 1;
        NEW.status_id := COALESCE(master_id_value, (SELECT id FROM ticket_statuses WHERE code = 'OPEN' LIMIT 1));
      END IF;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `);

  await knex.raw(`
    ALTER TABLE support_tickets
      ALTER COLUMN requester_role_id SET NOT NULL,
      ALTER COLUMN category_id SET NOT NULL,
      ALTER COLUMN priority_id SET NOT NULL,
      ALTER COLUMN status_id SET NOT NULL
  `);

  await knex.raw("DROP INDEX IF EXISTS support_tickets_status_index");
  await knex.raw("DROP INDEX IF EXISTS support_tickets_category_index");
  await knex.raw("ALTER TABLE support_tickets DROP CONSTRAINT IF EXISTS support_tickets_category_check");
  await knex.raw("ALTER TABLE support_tickets DROP CONSTRAINT IF EXISTS support_tickets_priority_check");
  await knex.raw("ALTER TABLE support_tickets DROP CONSTRAINT IF EXISTS support_tickets_status_check");

  await knex.schema.alterTable("support_tickets", (table) => {
    table.index(["status_id"]);
    table.index(["category_id"]);
    table.index(["priority_id"]);
    table.index(["user_id", "created_at"]);
    table.index(["assigned_agent_id", "status_id"]);
    table.index(["admin_approval_status"]);
  });

  // Upgrade support_ticket_messages
  await knex.raw("ALTER TABLE support_ticket_messages DROP CONSTRAINT IF EXISTS support_ticket_messages_sender_type_check");
  await knex.raw("ALTER TABLE support_ticket_messages ADD CONSTRAINT support_ticket_messages_sender_type_check CHECK (sender_type IN ('user', 'support', 'admin', 'system'))");
  await knex.schema.alterTable("support_ticket_messages", (table) => {
    table
      .enum("message_type", ["text", "voice", "file", "system_event"])
      .notNullable()
      .defaultTo("text");
    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
  });

  // Upgrade support_ticket_attachments
  await knex.raw("ALTER TABLE support_ticket_attachments ALTER COLUMN message_id DROP NOT NULL");
  await knex.schema.alterTable("support_ticket_attachments", (table) => {
    table
      .integer("uploaded_by")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("users")
      .onDelete("RESTRICT");
    table
      .enum("attachment_kind", ["document", "image", "voice"])
      .notNullable()
      .defaultTo("document");
    table.integer("duration_seconds").unsigned().nullable();
    table.index(["ticket_id"]);
  });
  await knex.raw(`
    UPDATE support_ticket_attachments a
    SET uploaded_by = t.user_id
    FROM support_tickets t
    WHERE t.id = a.ticket_id AND a.uploaded_by IS NULL
  `);
  await knex.raw("ALTER TABLE support_ticket_attachments ALTER COLUMN uploaded_by SET NOT NULL");

  // Upgrade support_ticket_history
  await knex.raw("ALTER TABLE support_ticket_history DROP CONSTRAINT IF EXISTS support_ticket_history_action_check");
  await knex.raw(`
    ALTER TABLE support_ticket_history
    ADD CONSTRAINT support_ticket_history_action_check
    CHECK (action IN (
      'created',
      'assigned',
      'reassigned',
      'status_changed',
      'priority_changed',
      'closure_requested',
      'closure_approved',
      'closure_rejected',
      'escalated_from_chat',
      'call_logged'
    ))
  `);
  await knex.schema.alterTable("support_ticket_history", (table) => {
    table.text("remarks").nullable();
  });
};

exports.down = async function (knex) {
  await knex.schema.alterTable("support_ticket_history", (table) => {
    table.dropColumn("remarks");
  });

  await knex.schema.alterTable("support_ticket_attachments", (table) => {
    table.dropIndex(["ticket_id"]);
    table.dropColumn("duration_seconds");
    table.dropColumn("attachment_kind");
    table.dropColumn("uploaded_by");
  });

  await knex.schema.alterTable("support_ticket_messages", (table) => {
    table.dropColumn("updated_at");
    table.dropColumn("message_type");
  });

  await knex.raw(`
    UPDATE support_tickets t
    SET
      category = COALESCE((SELECT name FROM ticket_categories c WHERE c.id = t.category_id), 'Other'),
      priority = COALESCE((SELECT name FROM ticket_priorities p WHERE p.id = t.priority_id), 'Medium'),
      status = CASE
        WHEN (SELECT code FROM ticket_statuses s WHERE s.id = t.status_id) = 'AWAITING_RESPONSE' THEN 'In Progress'
        ELSE COALESCE((SELECT name FROM ticket_statuses s WHERE s.id = t.status_id), 'Open')
      END
  `);

  await knex.schema.alterTable("support_tickets", (table) => {
    table.dropColumn("last_activity_at");
    table.dropColumn("resolved_by_agent_id");
    table.dropColumn("admin_review_note");
    table.dropColumn("approved_at");
    table.dropColumn("approved_by_admin_id");
    table.dropColumn("admin_approval_status");
    table.dropColumn("assigned_at");
    table.dropColumn("assigned_by_admin_id");
    table.dropColumn("source");
    table.dropColumn("preferred_contact_method_id");
    table.dropColumn("status_id");
    table.dropColumn("priority_id");
    table.dropColumn("category_id");
    table.dropColumn("requester_role_id");
  });

  // Restore the owner-only trigger installed by the preceding migration.
  await knex.raw(`
    CREATE OR REPLACE FUNCTION support_ticket_doctor_owner_sync()
    RETURNS trigger AS $$
    DECLARE doctor_user_id INTEGER;
    BEGIN
      IF NEW.doctor_id IS NOT NULL THEN
        SELECT d.user_id INTO doctor_user_id FROM doctor d WHERE d.doc_id = NEW.doctor_id;
        IF doctor_user_id IS NULL THEN
          RAISE EXCEPTION 'Doctor % does not exist', NEW.doctor_id;
        END IF;
        IF NEW.user_id IS NULL THEN
          NEW.user_id := doctor_user_id;
        ELSIF NEW.user_id <> doctor_user_id THEN
          RAISE EXCEPTION 'Support ticket user does not own the supplied doctor profile';
        END IF;
      END IF;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `);

  await knex.schema.dropTableIfExists("support_profiles");
  await knex.schema.dropTableIfExists("tutorials");
  await knex.schema.dropTableIfExists("faqs");
  await knex.schema.dropTableIfExists("support_contact_configs");
  await knex.schema.dropTableIfExists("faq_categories");
  await knex.schema.dropTableIfExists("contact_methods");
  await knex.schema.dropTableIfExists("ticket_priorities");
  await knex.schema.dropTableIfExists("ticket_statuses");
  await knex.schema.dropTableIfExists("ticket_categories");
};
