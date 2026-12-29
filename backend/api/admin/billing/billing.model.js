const db = require("../../../knex_db/db");

const listTransactions = async (filters) => {
  const query = db("appointment_payments as p")
    .join("appointments as a", "a.id", "p.appointment_id")
    .join("patient as pt", "pt.patient_id", "a.patient_id")
    .join("users as pu", "pu.id", "pt.user_id")
    .leftJoin("doctor as d", "d.doc_id", "a.doc_id")
    .leftJoin("users as du", "du.id", "d.user_id")
    .select("p.payment_id as id", "p.payment_id", "p.amount", "p.status", "p.payment_date as date", "p.service_name as type", "p.payment_method")
    .select(db.raw("concat_ws(' ', pu.first_name, pu.last_name) as patient"))
    .select(db.raw("CASE WHEN du.id IS NULL THEN NULL ELSE concat_ws(' ', du.first_name, du.last_name) END as provider"));
  if (filters.status) query.whereRaw("lower(p.status) = lower(?)", [filters.status]);
  if (filters.from) query.where("p.payment_date", ">=", filters.from);
  if (filters.to) query.where("p.payment_date", "<=", filters.to);
  if (filters.search) query.andWhere((builder) => builder
    .whereRaw("strpos(lower(concat_ws(' ', pu.first_name, pu.last_name)), lower(?)) > 0", [filters.search])
    .orWhereRaw("strpos(lower(concat_ws(' ', du.first_name, du.last_name)), lower(?)) > 0", [filters.search])
    .orWhereRaw("p.payment_id::text = ?", [filters.search]));
  const appointmentRows = await query.orderBy("p.payment_date", "desc").orderBy("p.payment_id", "desc");
  const directQuery = db("payments as p")
    .join("patient as pt", "pt.patient_id", "p.patient_id")
    .join("users as pu", "pu.id", "pt.user_id")
    .select("p.payment_id as id", "p.amount", "p.status", "p.payment_date as date", "p.currency")
    .select(db.raw("concat_ws(' ', pu.first_name, pu.last_name) as patient"))
    .where("p.is_deleted", false);
  if (filters.status) directQuery.whereRaw("lower(p.status) = lower(?)", [filters.status]);
  if (filters.from) directQuery.where("p.payment_date", ">=", filters.from);
  if (filters.to) directQuery.where("p.payment_date", "<=", filters.to);
  if (filters.search) directQuery.andWhere((builder) => builder.whereRaw("strpos(lower(concat_ws(' ', pu.first_name, pu.last_name)), lower(?)) > 0", [filters.search]).orWhereRaw("p.payment_id::text = ?", [filters.search]));
  const directRows = await directQuery.orderBy("p.payment_date", "desc").orderBy("p.payment_id", "desc");
  const invoiceQuery = db("invoices as i").join("users as u", "u.id", "i.user_id")
    .where((builder) => builder.whereNotNull("i.receipt_no").orWhereNotNull("i.paid_on"))
    .select("i.id", "i.status", "i.paid_on as date", "i.receipt_no", "i.payment_type")
    .select(db.raw("NULL::numeric as amount"))
    .select(db.raw("concat_ws(' ', u.first_name, u.last_name) as patient"));
  if (filters.status) invoiceQuery.whereRaw("lower(i.status) = lower(?)", [filters.status]);
  if (filters.from) invoiceQuery.where("i.paid_on", ">=", filters.from);
  if (filters.to) invoiceQuery.where("i.paid_on", "<=", filters.to);
  if (filters.search) invoiceQuery.andWhere((builder) => builder.whereRaw("strpos(lower(concat_ws(' ', u.first_name, u.last_name)), lower(?)) > 0", [filters.search]).orWhereRaw("strpos(lower(COALESCE(i.receipt_no, '')), lower(?)) > 0", [filters.search]));
  const invoiceRows = await invoiceQuery.orderBy("i.paid_on", "desc").orderBy("i.id", "desc");
  const mappedAppointmentRows = appointmentRows.map((row) => ({ ...row, transactionId: `AP-${row.payment_id}`, id: `AP-${row.payment_id}`, source: "appointment_payments", currency: "INR", amount_unit: "INR major units (decimal rupees)" }));
  const mappedDirectRows = directRows.map((row) => ({ ...row, transactionId: `PAY-${row.id}`, id: `PAY-${row.id}`, type: row.status.toLowerCase() === "failed" ? "Failed Payment" : "Consultation Payment", provider: null, source: "payments", amount_unit: `${row.currency} major units` }));
  const mappedInvoiceRows = invoiceRows.map((row) => ({ ...row, id: `INV-${row.id}`, transactionId: row.receipt_no || `INV-${row.id}`, type: row.payment_type || "Invoice Payment", provider: null, source: "invoices", currency: "INR", amount_unit: "Unavailable: invoice schema does not store the amount actually paid separately" }));
  return [...mappedAppointmentRows, ...mappedDirectRows, ...mappedInvoiceRows].sort((a, b) => new Date(b.date) - new Date(a.date) || String(b.transactionId).localeCompare(String(a.transactionId)));
};

const getTransaction = (id) => db("appointment_payments as p")
  .join("appointments as a", "a.id", "p.appointment_id")
  .join("patient as pt", "pt.patient_id", "a.patient_id")
  .join("users as pu", "pu.id", "pt.user_id")
  .leftJoin("doctor as d", "d.doc_id", "a.doc_id")
  .leftJoin("users as du", "du.id", "d.user_id")
  .where("p.payment_id", id)
  .select("p.payment_id as id", "p.amount", "p.status", "p.payment_date as date", "p.service_name as type")
  .select(db.raw("concat_ws(' ', pu.first_name, pu.last_name) as patient"))
  .select(db.raw("CASE WHEN du.id IS NULL THEN NULL ELSE concat_ws(' ', du.first_name, du.last_name) END as provider"))
  .first();

const getDirectTransaction = (id) => db("payments as p")
  .join("patient as pt", "pt.patient_id", "p.patient_id")
  .join("users as pu", "pu.id", "pt.user_id")
  .where("p.payment_id", id).where("p.is_deleted", false)
  .select("p.payment_id as id", "p.amount", "p.status", "p.payment_date as date", "p.currency")
  .select(db.raw("concat_ws(' ', pu.first_name, pu.last_name) as patient"))
  .first();

const getInvoiceTransaction = (id) => db("invoices as i").join("users as u", "u.id", "i.user_id")
  .where("i.id", id).where((builder) => builder.whereNotNull("i.receipt_no").orWhereNotNull("i.paid_on"))
  .select("i.id", "i.status", "i.paid_on as date", "i.receipt_no", "i.payment_type")
  .select(db.raw("NULL::numeric as amount"))
  .select(db.raw("concat_ws(' ', u.first_name, u.last_name) as patient")).first();

const listInvoiceLogs = (transactionId) => {
  const query = db("admin_billing_invoice_events as event")
    .leftJoin("invoices as invoice", "invoice.id", "event.invoice_id")
    .select("event.event", "event.occurred_at as timestamp", "event.status", "event.invoice_id", "event.related_transaction_id as transactionId", "event.actor_user_id")
    .where((builder) => builder.where("event.related_transaction_id", transactionId));
  const invoiceMatch = /^INV-(\d+)$/.exec(String(transactionId));
  if (invoiceMatch) query.orWhere("event.invoice_id", Number(invoiceMatch[1]));
  return query.orderBy("event.occurred_at", "asc").orderBy("event.id", "asc");
};

const insertInvoiceEvent = (event, transaction = db) => transaction("admin_billing_invoice_events")
  .insert({
    invoice_id: event.invoice_id || null,
    event: event.event,
    occurred_at: event.occurred_at || db.fn.now(),
    status: event.status,
    related_transaction_id: event.related_transaction_id || null,
    actor_user_id: event.actor_user_id || null,
  }).returning("id");

const payoutAllocationSummary = () => db("provider_payout_allocations as allocation")
  .join("provider_payouts as payout", "payout.id", "allocation.payout_id")
  .join("doctor_invoices as invoice", "invoice.id", "allocation.doctor_invoice_id")
  .where("invoice.status", "paid").where("invoice.payment_source", "online_payment")
  .whereNotNull("invoice.net_earnings_minor")
  .where((builder) => builder.whereNull("invoice.payout_status").orWhere("invoice.payout_status", "pending"))
  .whereNull("invoice.payout_at").whereNull("invoice.settlement_reference")
  .groupBy("payout.doctor_id", "payout.currency")
  .select("payout.doctor_id", "payout.currency")
  .select(db.raw("COALESCE(SUM(allocation.allocated_minor) FILTER (WHERE payout.status IN ('pending', 'processing')), 0)::bigint as reserved_minor"))
  .select(db.raw("COALESCE(SUM(allocation.allocated_minor) FILTER (WHERE payout.status = 'settled'), 0)::bigint as settled_allocated_minor"))
  .select(db.raw("COALESCE(SUM(allocation.allocated_minor) FILTER (WHERE payout.status = 'processing'), 0)::bigint as processing_minor"));

const allSettledAllocations = () => db("provider_payout_allocations as allocation")
  .join("provider_payouts as payout", "payout.id", "allocation.payout_id")
  .where("payout.status", "settled")
  .groupBy("payout.doctor_id", "payout.currency")
  .select("payout.doctor_id", "payout.currency")
  .sum({ settled_minor: "allocation.allocated_minor" });

const listPayouts = (filters = {}) => {
  const eligible = "i.status = 'paid' AND i.payment_source = 'online_payment' AND i.net_earnings_minor IS NOT NULL AND (i.payout_status = 'pending' OR i.payout_status IS NULL) AND i.payout_at IS NULL AND i.settlement_reference IS NULL";
  const query = db("doctor_invoices as i")
    .join("doctor as d", "d.doc_id", "i.doctor_id")
    .join("users as u", "u.id", "d.user_id")
    .leftJoin(payoutAllocationSummary().as("allocation_summary"), function () {
      this.on("allocation_summary.doctor_id", "=", "i.doctor_id").andOn("allocation_summary.currency", "=", "i.currency");
    })
    .leftJoin(allSettledAllocations().as("settled_summary"), function () {
      this.on("settled_summary.doctor_id", "=", "i.doctor_id").andOn("settled_summary.currency", "=", "i.currency");
    })
    .groupBy("d.doc_id", "u.first_name", "u.last_name", "i.currency", "allocation_summary.reserved_minor", "allocation_summary.settled_allocated_minor", "allocation_summary.processing_minor", "settled_summary.settled_minor")
    .select("d.doc_id as id", "d.doc_id", "i.currency")
    .select(db.raw("concat_ws(' ', u.first_name, u.last_name) as provider"))
    .select(db.raw("COALESCE(SUM(i.net_earnings_minor) FILTER (WHERE i.status = 'paid'), 0)::bigint as earnings_minor"))
    .select(db.raw(`GREATEST(COALESCE(SUM(i.net_earnings_minor) FILTER (WHERE ${eligible}), 0) - COALESCE(MAX(allocation_summary.reserved_minor), 0) - COALESCE(MAX(allocation_summary.settled_allocated_minor), 0), 0)::bigint as pending_minor`))
    .select(db.raw("COALESCE(MAX(allocation_summary.reserved_minor), 0)::bigint as reserved_minor"))
    .select(db.raw("COALESCE(MAX(settled_summary.settled_minor), 0)::bigint as settled_minor"))
    .select(db.raw("COALESCE(MAX(allocation_summary.processing_minor), 0)::bigint as processing_minor"))
    .select(db.raw(`COUNT(*) FILTER (WHERE ${eligible})::int as eligible_count`))
    .select(db.raw("COUNT(*) FILTER (WHERE i.status = 'paid' AND i.payment_source = 'online_payment' AND i.payout_status = 'settled')::int as settled_count"));
  if (filters.currency) query.where("i.currency", filters.currency);
  if (filters.search) query.havingRaw("strpos(lower(concat_ws(' ', u.first_name, u.last_name)), lower(?)) > 0", [filters.search]);
  const status = String(filters.status || "").toLowerCase();
  if (status === "pending") query.havingRaw(`GREATEST(COALESCE(SUM(i.net_earnings_minor) FILTER (WHERE ${eligible}), 0) - COALESCE(MAX(allocation_summary.reserved_minor), 0) - COALESCE(MAX(allocation_summary.settled_allocated_minor), 0), 0) > 0`);
  if (status === "processing") query.havingRaw("COALESCE(MAX(allocation_summary.processing_minor), 0) > 0");
  if (status === "settled") query.havingRaw("COUNT(*) FILTER (WHERE i.status = 'paid' AND i.payment_source = 'online_payment' AND i.payout_status = 'settled') > 0");
  if (status === "failed") query.havingRaw("EXISTS (SELECT 1 FROM provider_payouts failed_payout WHERE failed_payout.doctor_id = d.doc_id AND failed_payout.currency = i.currency AND failed_payout.status = 'failed')");
  return query.orderBy("d.doc_id").orderBy("i.currency");
};

const withTransaction = (callback) => db.transaction(callback);
const providerExists = (trx, doctorId) => trx("doctor").where({ doc_id: doctorId }).first("doc_id");
const findPayoutById = (trx, payoutId, lock = false) => {
  const query = trx("provider_payouts as payout")
    .join("doctor as d", "d.doc_id", "payout.doctor_id")
    .join("users as u", "u.id", "d.user_id")
    .where("payout.id", payoutId)
    .select("payout.*", "d.doc_id", db.raw("concat_ws(' ', u.first_name, u.last_name) as provider"));
  if (lock) query.forUpdate();
  return query.first();
};

const findPayoutByIdempotencyKey = (trx, key) => trx("provider_payouts").where({ idempotency_key: key }).first();

const lockEligibleInvoices = (trx, doctorId, currency) => trx("doctor_invoices")
  .where({ doctor_id: doctorId, currency, status: "paid" })
  .where("payment_source", "online_payment")
  .whereNotNull("net_earnings_minor")
  .where("net_earnings_minor", ">", 0)
  .where((builder) => builder.whereNull("payout_status").orWhere("payout_status", "pending"))
  .whereNull("payout_at").whereNull("settlement_reference")
  .select("id", "net_earnings_minor", "issued_at", "invoice_number")
  .orderBy("id", "asc").forUpdate();

const getAllocatedMinorByInvoiceIds = async (trx, invoiceIds) => {
  if (!invoiceIds.length) return [];
  return trx("provider_payout_allocations as allocation")
    .join("provider_payouts as payout", "payout.id", "allocation.payout_id")
    .whereIn("allocation.doctor_invoice_id", invoiceIds)
    .whereIn("payout.status", ["pending", "processing", "settled"])
    .groupBy("allocation.doctor_invoice_id")
    .select("allocation.doctor_invoice_id")
    .sum({ allocated_minor: "allocation.allocated_minor" });
};

const insertPayout = (trx, data) => trx("provider_payouts").insert(data).returning("*");
const insertPayoutAllocations = (trx, rows) => trx("provider_payout_allocations").insert(rows).returning("*");
const insertPayoutEvent = (trx, event) => trx("provider_payout_events").insert(event).returning("id");
const listPayoutAllocations = (trx, payoutId) => trx("provider_payout_allocations as a")
  .join("doctor_invoices as i", "i.id", "a.doctor_invoice_id")
  .where("a.payout_id", payoutId)
  .select("a.id", "a.doctor_invoice_id", "a.allocated_minor", "i.invoice_number", "i.currency", "i.net_earnings_minor")
  .orderBy("i.id");
const listProviderPayoutHistory = (doctorId, currency) => db("provider_payouts")
  .where({ doctor_id: doctorId, currency })
  .select("id", "amount_minor", "status", "idempotency_key", "settlement_reference", "failure_reason", "processing_at", "settled_at", "failed_at", "created_at")
  .orderBy("created_at", "desc").orderBy("id", "desc");
const listLegacySettlements = (doctorId, currency) => db("doctor_invoices")
  .where({ doctor_id: doctorId, currency, status: "paid", payment_source: "online_payment", payout_status: "settled" })
  .whereNotNull("payout_at").whereNotNull("settlement_reference")
  .whereNotExists(function () {
    this.select(db.raw("1")).from("provider_payout_allocations as allocation")
      .whereRaw("allocation.doctor_invoice_id = doctor_invoices.id");
  })
  .select("id as doctor_invoice_id", "invoice_number", "net_earnings_minor as amount_minor", "currency", "settlement_reference", "payout_at as settled_at")
  .orderBy("payout_at", "desc").orderBy("id", "desc");
const updatePayout = (trx, payoutId, values) => trx("provider_payouts")
  .where({ id: payoutId }).update({ ...values, updated_at: db.fn.now() }).returning("*");
const lockPayoutInvoices = (trx, payoutId) => trx("doctor_invoices as invoice")
  .join("provider_payout_allocations as allocation", "allocation.doctor_invoice_id", "invoice.id")
  .where("allocation.payout_id", payoutId).select("invoice.id", "invoice.net_earnings_minor", "invoice.status", "invoice.payment_source")
  .orderBy("invoice.id").forUpdate();
const getSettledAllocationTotals = async (trx, invoiceIds) => {
  if (!invoiceIds.length) return [];
  return trx("provider_payout_allocations as allocation")
    .join("provider_payouts as payout", "payout.id", "allocation.payout_id")
    .whereIn("allocation.doctor_invoice_id", invoiceIds).where("payout.status", "settled")
    .groupBy("allocation.doctor_invoice_id").select("allocation.doctor_invoice_id")
    .sum({ settled_minor: "allocation.allocated_minor" });
};
const markInvoiceSettled = (trx, invoiceId, settlementReference) => trx("doctor_invoices")
  .where({ id: invoiceId, status: "paid", payment_source: "online_payment" })
  .update({ payout_status: "settled", payout_at: db.fn.now(), settlement_reference: settlementReference });

const getPayoutRequest = async (payoutId, connection = db) => {
  const payout = await findPayoutById(connection, payoutId);
  if (!payout) return null;
  const [allocations, events] = await Promise.all([
    listPayoutAllocations(connection, payoutId),
    connection("provider_payout_events").where({ payout_id: payoutId }).orderBy("created_at").orderBy("id"),
  ]);
  return { ...payout, allocations, events };
};

const listClaims = async (filters) => {
  const query = db("doctor_invoices as i")
    .join("patient as p", "p.patient_id", "i.patient_id")
    .join("users as pu", "pu.id", "p.user_id")
    .join("doctor as d", "d.doc_id", "i.doctor_id")
    .join("users as du", "du.id", "d.user_id")
    .where("i.payment_source", "insurance").whereNotNull("i.claim_status")
    .select("i.id", "i.invoice_number as doctorInvoiceNumber", "i.claim_status as claimStatus", "i.currency", "i.issued_at as date")
    .select(db.raw("concat_ws(' ', pu.first_name, pu.last_name) as patient"))
    .select(db.raw("concat_ws(' ', du.first_name, du.last_name) as provider"));
  if (filters.search) query.andWhere((builder) => builder.whereRaw("strpos(lower(i.invoice_number), lower(?)) > 0", [filters.search]).orWhereRaw("strpos(lower(concat_ws(' ', pu.first_name, pu.last_name)), lower(?)) > 0", [filters.search]).orWhereRaw("strpos(lower(concat_ws(' ', du.first_name, du.last_name)), lower(?)) > 0", [filters.search]));
  if (filters.status) query.where("i.claim_status", filters.status);
  if (filters.from) query.where("i.issued_at", ">=", `${filters.from}T00:00:00Z`);
  if (filters.to) query.where("i.issued_at", "<", `${filters.to}T23:59:59.999Z`);
  return query.orderBy("i.issued_at", "desc").orderBy("i.id", "desc");
};

const claimSettlementSummary = (connection = db) => connection("insurance_settlement_requests")
  .groupBy("claim_id")
  .select("claim_id")
  .select(connection.raw("COALESCE(SUM(amount_minor) FILTER (WHERE status IN ('pending', 'processing')), 0)::bigint as reserved_minor"))
  .select(connection.raw("COALESCE(SUM(amount_minor) FILTER (WHERE status = 'settled'), 0)::bigint as settled_minor"))
  .select(connection.raw("COALESCE(SUM(amount_minor) FILTER (WHERE status = 'processing'), 0)::bigint as processing_minor"));

const managedClaimsQuery = (filters = {}, connection = db) => {
  const query = connection("admin_insurance_claims as claim")
    .join("invoices as invoice", "invoice.id", "claim.patient_invoice_id")
    .join("insurances as insurance", "insurance.id", "claim.insurance_id")
    .join("patient as patient", "patient.patient_id", "claim.patient_id")
    .join("users as patient_user", "patient_user.id", "patient.user_id")
    .leftJoin("doctor_invoices as doctor_invoice", "doctor_invoice.id", "claim.doctor_invoice_id")
    .leftJoin("doctor as doctor", "doctor.doc_id", "doctor_invoice.doctor_id")
    .leftJoin("users as doctor_user", "doctor_user.id", "doctor.user_id")
    .leftJoin(claimSettlementSummary(connection).as("settlement_summary"), "settlement_summary.claim_id", "claim.id")
    .select("claim.id", "claim.claim_number as claimId", "claim.claim_number as claimNumber", "claim.patient_invoice_id", "invoice.invoice_no", "claim.insurance_id", "insurance.provider_name as payer", "insurance.policy_number", "claim.patient_id", "claim.doctor_invoice_id", "doctor.doc_id as providerId", "claim.beneficiary_type", "claim.claim_amount_minor", "claim.currency", "claim.status", "claim.verification_reference", "claim.verification_note", "claim.verified_by", "claim.verified_at", "claim.created_at as date")
    .select(db.raw("concat_ws(' ', patient_user.first_name, patient_user.last_name) as patient"))
    .select(db.raw("CASE WHEN doctor_user.id IS NULL THEN NULL ELSE concat_ws(' ', doctor_user.first_name, doctor_user.last_name) END as provider"))
    .select(db.raw("CASE WHEN claim.beneficiary_type = 'doctor' THEN concat_ws(' ', doctor_user.first_name, doctor_user.last_name) ELSE concat_ws(' ', patient_user.first_name, patient_user.last_name) END as beneficiary"))
    .select(db.raw("COALESCE(settlement_summary.reserved_minor, 0)::bigint as reserved_minor"))
    .select(db.raw("COALESCE(settlement_summary.settled_minor, 0)::bigint as settled_minor"))
    .select(db.raw("COALESCE(settlement_summary.processing_minor, 0)::bigint as processing_minor"));
  if (filters.id != null) query.where("claim.id", filters.id);
  if (filters.status) query.where("claim.status", String(filters.status).toLowerCase());
  if (filters.from) query.where("claim.created_at", ">=", `${filters.from}T00:00:00Z`);
  if (filters.to) query.where("claim.created_at", "<", `${filters.to}T23:59:59.999Z`);
  if (filters.search) query.where((builder) => builder
    .whereRaw("strpos(lower(claim.claim_number), lower(?)) > 0", [filters.search])
    .orWhereRaw("strpos(lower(concat_ws(' ', patient_user.first_name, patient_user.last_name)), lower(?)) > 0", [filters.search])
    .orWhereRaw("strpos(lower(concat_ws(' ', doctor_user.first_name, doctor_user.last_name)), lower(?)) > 0", [filters.search])
    .orWhereRaw("strpos(lower(insurance.provider_name), lower(?)) > 0", [filters.search]));
  return query.orderBy("claim.created_at", "desc").orderBy("claim.id", "desc");
};

const findClaimInvoice = (trx, invoiceId, lock = false) => {
  const query = trx("invoices").where({ id: invoiceId });
  if (lock) query.forUpdate();
  return query.first();
};
const findClaimInsurance = (trx, insuranceId, lock = false) => {
  const query = trx("insurances").where({ id: insuranceId });
  if (lock) query.forUpdate();
  return query.first();
};
const findPatientByUserId = (trx, userId) => trx("patient").where({ user_id: userId }).first();
const findInsuranceDoctorInvoice = (trx, invoiceId, lock = false) => {
  const query = trx("doctor_invoices").where({ id: invoiceId });
  if (lock) query.forUpdate();
  return query.first();
};
const sumClaimsForPatientInvoice = async (trx, invoiceId) => {
  const row = await trx("admin_insurance_claims").where({ patient_invoice_id: invoiceId }).whereNot("status", "rejected").sum({ total_minor: "claim_amount_minor" }).first();
  return row?.total_minor || 0;
};
const findClaimByNumber = (trx, claimNumber) => trx("admin_insurance_claims").where({ claim_number: claimNumber }).first();
const insertManagedClaim = (trx, values) => trx("admin_insurance_claims").insert(values).returning("*");
const lockManagedClaim = (trx, claimId) => trx("admin_insurance_claims").where({ id: claimId }).forUpdate().first();
const updateManagedClaim = (trx, claimId, values) => trx("admin_insurance_claims").where({ id: claimId }).update({ ...values, updated_at: db.fn.now() }).returning("*");
const insertClaimEvent = (trx, values) => trx("admin_insurance_claim_events").insert(values).returning("id");
const getManagedClaim = (claimId, connection = db) => managedClaimsQuery({ id: claimId }, connection).first();
const listClaimEvents = (connection, claimId) => connection("admin_insurance_claim_events").where({ claim_id: claimId }).orderBy("created_at").orderBy("id");
const listClaimSettlements = (connection, claimId) => connection("insurance_settlement_requests").where({ claim_id: claimId }).orderBy("created_at", "desc").orderBy("id", "desc");

const getSettlementTotals = async (trx, claimId) => {
  const row = await trx("insurance_settlement_requests").where({ claim_id: claimId })
    .select(db.raw("COALESCE(SUM(amount_minor) FILTER (WHERE status IN ('pending', 'processing')), 0)::bigint as reserved_minor"))
    .select(db.raw("COALESCE(SUM(amount_minor) FILTER (WHERE status = 'settled'), 0)::bigint as settled_minor"))
    .first();
  return { reserved_minor: row?.reserved_minor || 0, settled_minor: row?.settled_minor || 0 };
};
const findSettlementByIdempotencyKey = (trx, key) => trx("insurance_settlement_requests").where({ idempotency_key: key }).first();
const insertSettlementRequest = (trx, values) => trx("insurance_settlement_requests").insert(values).returning("*");
const lockSettlementRequest = (trx, settlementId) => trx("insurance_settlement_requests").where({ id: settlementId }).forUpdate().first();
const updateSettlementRequest = (trx, settlementId, values) => trx("insurance_settlement_requests").where({ id: settlementId }).update({ ...values, updated_at: db.fn.now() }).returning("*");
const insertSettlementEvent = (trx, values) => trx("insurance_settlement_events").insert(values).returning("id");
const getSettlementRequest = async (settlementId, connection = db) => {
  const row = await connection("insurance_settlement_requests as settlement")
    .join("admin_insurance_claims as claim", "claim.id", "settlement.claim_id")
    .join("insurances as insurance", "insurance.id", "claim.insurance_id")
    .join("patient as patient", "patient.patient_id", "claim.patient_id")
    .join("users as patient_user", "patient_user.id", "patient.user_id")
    .leftJoin("doctor as beneficiary_doctor", "beneficiary_doctor.doc_id", "claim.beneficiary_doctor_id")
    .leftJoin("users as doctor_user", "doctor_user.id", "beneficiary_doctor.user_id")
    .where("settlement.id", settlementId)
    .select("settlement.*", "claim.claim_number", "claim.claim_amount_minor", "claim.currency", "insurance.provider_name as payer", "claim.beneficiary_type")
    .select(db.raw("CASE WHEN claim.beneficiary_type = 'doctor' THEN concat_ws(' ', doctor_user.first_name, doctor_user.last_name) ELSE concat_ws(' ', patient_user.first_name, patient_user.last_name) END as beneficiary"))
    .first();
  if (!row) return null;
  const events = await connection("insurance_settlement_events").where({ settlement_request_id: settlementId }).orderBy("created_at").orderBy("id");
  return { ...row, events };
};

module.exports = {
  listTransactions, getTransaction, getDirectTransaction, getInvoiceTransaction,
  listInvoiceLogs, insertInvoiceEvent, listPayouts, withTransaction,
  findPayoutById, findPayoutByIdempotencyKey, lockEligibleInvoices,
  getAllocatedMinorByInvoiceIds, insertPayout, insertPayoutAllocations,
  insertPayoutEvent, listPayoutAllocations, listProviderPayoutHistory, listLegacySettlements,
  updatePayout, lockPayoutInvoices, getSettledAllocationTotals,
  markInvoiceSettled, getPayoutRequest, providerExists, listClaims,
  managedClaimsQuery, withTransaction, findClaimInvoice, findClaimInsurance,
  findPatientByUserId, findInsuranceDoctorInvoice, sumClaimsForPatientInvoice,
  findClaimByNumber, insertManagedClaim, lockManagedClaim, updateManagedClaim,
  insertClaimEvent, getManagedClaim, listClaimEvents, listClaimSettlements,
  getSettlementTotals, findSettlementByIdempotencyKey, insertSettlementRequest,
  lockSettlementRequest, updateSettlementRequest, insertSettlementEvent, getSettlementRequest,
};
