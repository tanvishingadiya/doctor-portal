const model = require("./billing.model");
const { createServiceError } = require("../../../utils/serviceHelpers");
const supportedCurrencies = new Set(typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("currency") : []);

const pageData = async (loader, filters) => {
  const rows = await loader(filters);
  if (filters.sort_by) {
    const field = filters.sort_by;
    const direction = filters.sort_order === "asc" ? 1 : -1;
    rows.sort((left, right) => {
      const a = field === "amount" ? (left.amount ?? left.pending_minor ?? left.total_minor) : left[field];
      const b = field === "amount" ? (right.amount ?? right.pending_minor ?? right.total_minor) : right[field];
      const comparison = field === "amount" ? Number(a || 0) - Number(b || 0) : String(a ?? "").localeCompare(String(b ?? ""), undefined, { sensitivity: "base" });
      return comparison * direction;
    });
  }
  const start = (filters.page - 1) * filters.limit;
  return { data: rows.slice(start, start + filters.limit), pagination: { page: filters.page, limit: filters.limit, total: rows.length, total_pages: Math.ceil(rows.length / filters.limit) } };
};

const transactionList = (filters) => pageData(model.listTransactions, filters);
const transaction = async (identifier) => {
  const match = /^(AP|PAY|INV)-(\d+)$/.exec(String(identifier));
  if (!match) return null;
  const row = match[1] === "AP" ? await model.getTransaction(Number(match[2])) : match[1] === "PAY" ? await model.getDirectTransaction(Number(match[2])) : await model.getInvoiceTransaction(Number(match[2]));
  return row ? { ...row, transactionId: row.receipt_no || String(identifier), id: String(identifier), type: String(row.status).toLowerCase() === "failed" ? "Failed Payment" : (row.type || row.payment_type || "Consultation Payment"), currency: row.currency || "INR", amount_unit: match[1] === "INV" ? "Unavailable: invoice schema does not store the amount actually paid separately" : row.currency ? `${row.currency} major units` : "INR major units (decimal rupees)" } : null;
};
const invoiceLogs = async (id) => (await transaction(id)) ? model.listInvoiceLogs(id) : null;
const recordInvoiceEvent = (event, trx) => {
  if (!event || typeof event !== "object" || Array.isArray(event)) throw new TypeError("Invoice event must be an object");
  if (typeof event.event !== "string" || !event.event.trim() || event.event.trim().length > 100) throw new TypeError("Invoice event name must contain 1 to 100 characters");
  if (typeof event.status !== "string" || !event.status.trim() || event.status.trim().length > 30) throw new TypeError("Invoice event status must contain 1 to 30 characters");
  if (event.invoice_id == null && !event.related_transaction_id) throw new TypeError("Invoice event requires invoice_id or related_transaction_id");
  if (event.related_transaction_id != null && (typeof event.related_transaction_id !== "string" || event.related_transaction_id.length > 120)) throw new TypeError("Invoice event related transaction ID must be at most 120 characters");
  return model.insertInvoiceEvent({ ...event, event: event.event.trim(), status: event.status.trim() }, trx);
};

const decimalToMinor = (value) => {
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(String(value));
  if (!match) throw createServiceError("Stored INR amount is not a valid decimal value", 409);
  return BigInt(match[1]) * 100n + BigInt((match[2] || "").padEnd(2, "0") || "0");
};
const claimIdentifier = (id) => /^IC-([1-9]\d{0,15})$/.exec(String(id));
const formatInsuranceClaim = (row) => {
  const amountMinor = BigInt(row.claim_amount_minor || 0);
  const reservedMinor = BigInt(row.reserved_minor || 0);
  const settledMinor = BigInt(row.settled_minor || 0);
  const remaining = amountMinor > reservedMinor + settledMinor ? amountMinor - reservedMinor - settledMinor : 0n;
  const settlementStatus = settledMinor >= amountMinor ? "Settled" : BigInt(row.processing_minor || 0) > 0n ? "Processing" : reservedMinor > 0n ? "Pending" : row.status === "approved" ? "Eligible" : "Not eligible";
  return {
    ...row,
    id: `IC-${row.id}`,
    claimId: row.claimId,
    claimNumber: row.claimNumber,
    claimAmount: formatMinor(amountMinor, "INR"),
    amount: formatMinor(amountMinor, "INR"),
    amount_unit: "INR major units; claim amount was entered from Admin-verified insurer records",
    reservedAmount: formatMinor(reservedMinor, "INR"),
    settledAmount: formatMinor(settledMinor, "INR"),
    remainingAmount: formatMinor(remaining, "INR"),
    settlementStatus,
  };
};
const formatLegacyInsuranceClaim = (row) => ({
  ...row,
  id: String(row.id),
  claimId: null,
  claimNumber: null,
  status: row.claimStatus,
  claimAmount: null,
  amount: null,
  amount_unit: "Unavailable: doctor_invoice has no claim amount, policy, or external claim identifier",
  settlementStatus: "Not eligible for settlement",
  date: row.date,
});

const registerInsuranceClaim = async (adminUserId, input) => {
  const claimNumber = input.claim_number.trim();
  const amountMinor = Number(input.claim_amount_minor);
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 1) throw createServiceError("claim_amount_minor must be a positive safe integer", 400);
  const idempotencyKey = `claim:${claimNumber}`;
  try {
    return await model.withTransaction(async (trx) => {
      await trx.raw("SELECT pg_advisory_xact_lock(hashtext(?))", [idempotencyKey]);
      if (await model.findClaimByNumber(trx, claimNumber)) throw createServiceError("This external claim number is already registered", 409);

      const invoice = await model.findClaimInvoice(trx, Number(input.patient_invoice_id), true);
      if (!invoice) throw createServiceError("Patient invoice not found", 404);
      const insurance = await model.findClaimInsurance(trx, Number(input.insurance_id), true);
      if (!insurance) throw createServiceError("Insurance policy not found", 404);
      if (invoice.user_id !== insurance.user_id || invoice.insurance_id !== insurance.id || !invoice.insurance_applied) {
        throw createServiceError("The selected policy is not linked to this patient invoice", 409);
      }
      const patient = await model.findPatientByUserId(trx, invoice.user_id);
      if (!patient) throw createServiceError("Invoice owner does not have a patient profile", 409);
      const billDate = invoice.billing_date || invoice.created_at;
      if (!billDate || String(insurance.status).toLowerCase() !== "active"
        || (insurance.valid_from && new Date(billDate) < new Date(insurance.valid_from))
        || (insurance.valid_until && new Date(billDate) > new Date(`${insurance.valid_until}T23:59:59.999Z`))) {
        throw createServiceError("The policy was not active on the invoice date", 409);
      }
      const coveredMinor = decimalToMinor(invoice.covered_amount);
      if (coveredMinor <= 0n || BigInt(amountMinor) > coveredMinor) {
        throw createServiceError("Verified claim amount must be positive and cannot exceed the linked invoice coverage amount", 409);
      }
      const previousClaims = BigInt(await model.sumClaimsForPatientInvoice(trx, invoice.id));
      if (previousClaims + BigInt(amountMinor) > coveredMinor) {
        throw createServiceError("Registered claims would exceed the patient invoice coverage amount", 409);
      }

      let doctorInvoice = null;
      if (input.doctor_invoice_id != null) {
        doctorInvoice = await model.findInsuranceDoctorInvoice(trx, Number(input.doctor_invoice_id), true);
        if (!doctorInvoice) throw createServiceError("Doctor invoice not found", 404);
        if (doctorInvoice.patient_id !== patient.patient_id || doctorInvoice.payment_source !== "insurance" || doctorInvoice.currency !== "INR" || doctorInvoice.claim_status === "rejected") {
          throw createServiceError("Doctor invoice does not match the insured patient or is not an eligible insurance invoice", 409);
        }
      }
      if (input.beneficiary_type === "doctor" && !doctorInvoice) {
        throw createServiceError("A verified insurance doctor invoice is required for a provider beneficiary", 400);
      }

      const [claim] = await model.insertManagedClaim(trx, {
        claim_number: claimNumber,
        patient_invoice_id: invoice.id,
        insurance_id: insurance.id,
        patient_id: patient.patient_id,
        doctor_invoice_id: doctorInvoice?.id || null,
        beneficiary_type: input.beneficiary_type,
        beneficiary_patient_id: input.beneficiary_type === "patient" ? patient.patient_id : null,
        beneficiary_doctor_id: input.beneficiary_type === "doctor" ? doctorInvoice.doctor_id : null,
        currency: "INR",
        claim_amount_minor: amountMinor,
        status: "in_progress",
        verification_reference: input.verification_reference.trim(),
        verification_note: input.verification_note.trim(),
        verified_by: adminUserId,
      });
      await model.insertClaimEvent(trx, {
        claim_id: claim.id, actor_user_id: adminUserId, action: "claim_registered",
        previous_status: null, new_status: "in_progress", claim_amount_minor: amountMinor,
        verification_reference: input.verification_reference.trim(), note: input.verification_note.trim(),
      });
      return model.getManagedClaim(claim.id, trx);
    });
  } catch (error) {
    if (error.code === "23505" && String(error.constraint || "").includes("claim_number")) throw createServiceError("This external claim number is already registered", 409);
    throw error;
  }
};

const updateInsuranceClaimStatus = async (claimId, adminUserId, { status, verification_reference: reference, verification_note: note }) => {
  const match = claimIdentifier(claimId);
  if (!match) throw createServiceError("Only Admin-registered claims can be updated", 409);
  return model.withTransaction(async (trx) => {
    const claim = await model.lockManagedClaim(trx, Number(match[1]));
    if (!claim) return null;
    if (claim.status !== "in_progress" || !["approved", "rejected"].includes(status)) throw createServiceError("Invalid insurance claim status transition", 409);
    const settlements = await model.getSettlementTotals(trx, claim.id);
    if (BigInt(settlements.reserved_minor) > 0n || BigInt(settlements.settled_minor) > 0n) throw createServiceError("A claim with settlement requests cannot change review status", 409);
    await model.updateManagedClaim(trx, claim.id, {
      status, verification_reference: reference.trim(), verification_note: note.trim(),
      verified_by: adminUserId, verified_at: new Date(),
    });
    await model.insertClaimEvent(trx, {
      claim_id: claim.id, actor_user_id: adminUserId, action: `claim_${status}`,
      previous_status: claim.status, new_status: status, claim_amount_minor: claim.claim_amount_minor,
      verification_reference: reference.trim(), note: note.trim(),
    });
    return model.getManagedClaim(claim.id, trx);
  });
};

const claimList = async (filters) => {
  const [managed, legacy] = await Promise.all([model.managedClaimsQuery(filters), model.listClaims(filters)]);
  const rows = [...managed.map(formatInsuranceClaim), ...legacy.map(formatLegacyInsuranceClaim)];
  if (filters.sort_by) {
    const direction = filters.sort_order === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      const left = filters.sort_by === "amount" ? Number(a.claimAmount || 0) : a[filters.sort_by];
      const right = filters.sort_by === "amount" ? Number(b.claimAmount || 0) : b[filters.sort_by];
      return (filters.sort_by === "amount" ? Number(left || 0) - Number(right || 0) : String(left ?? "").localeCompare(String(right ?? ""), undefined, { sensitivity: "base" })) * direction;
    });
  }
  const start = (filters.page - 1) * filters.limit;
  return { data: rows.slice(start, start + filters.limit), pagination: { page: filters.page, limit: filters.limit, total: rows.length, total_pages: Math.ceil(rows.length / filters.limit) } };
};

const claim = async (identifier) => {
  const match = claimIdentifier(identifier);
  if (match) {
    const row = await model.getManagedClaim(Number(match[1]));
    if (!row) return null;
    const [events, settlements] = await Promise.all([
      model.listClaimEvents(require("../../../knex_db/db"), row.id),
      model.listClaimSettlements(require("../../../knex_db/db"), row.id),
    ]);
    return { ...formatInsuranceClaim(row), events, settlements };
  }
  const legacyId = Number(identifier);
  if (!Number.isSafeInteger(legacyId) || legacyId < 1) return null;
  const rows = await model.listClaims({});
  const row = rows.find((item) => Number(item.id) === legacyId);
  return row ? formatLegacyInsuranceClaim(row) : null;
};

const startInsuranceSettlement = async (identifier, adminUserId, { amount_minor: requestedMinor, idempotency_key: idempotencyKey }) => {
  const match = claimIdentifier(identifier);
  if (!match) throw createServiceError("Only an Admin-registered, externally verified claim can be settled", 409);
  const claimId = Number(match[1]);
  if (requestedMinor != null && (!Number.isSafeInteger(Number(requestedMinor)) || Number(requestedMinor) < 1)) throw createServiceError("amount_minor must be a positive safe integer", 400);
  if (typeof idempotencyKey !== "string" || idempotencyKey.length < 8 || idempotencyKey.length > 120) throw createServiceError("Idempotency-Key must contain 8 to 120 characters", 400);
  return model.withTransaction(async (trx) => {
    await trx.raw("SELECT pg_advisory_xact_lock(hashtext(?))", [`insurance-settlement:${idempotencyKey}`]);
    const existing = await model.findSettlementByIdempotencyKey(trx, idempotencyKey);
    if (existing) {
      if (Number(existing.claim_id) !== claimId || (requestedMinor != null && BigInt(existing.amount_minor) !== BigInt(requestedMinor))) throw createServiceError("Idempotency key was used for a different settlement request", 409);
      return { ...await model.getSettlementRequest(existing.id, trx), idempotent_replay: true };
    }
    const claim = await model.lockManagedClaim(trx, claimId);
    if (!claim) throw createServiceError("Insurance claim not found", 404);
    if (claim.status !== "approved" || !claim.verification_reference || !claim.verification_note) throw createServiceError("Only an externally verified approved claim is settlement-eligible", 409);
    const totals = await model.getSettlementTotals(trx, claimId);
    const remaining = BigInt(claim.claim_amount_minor) - BigInt(totals.reserved_minor) - BigInt(totals.settled_minor);
    const amountMinor = requestedMinor == null ? remaining : BigInt(requestedMinor);
    if (amountMinor <= 0n || amountMinor > remaining) throw createServiceError("Requested settlement exceeds the verified claim's unsettled amount", 409);
    const [request] = await model.insertSettlementRequest(trx, {
      claim_id: claimId, amount_minor: amountMinor.toString(), status: "pending",
      idempotency_key: idempotencyKey, initiated_by: adminUserId,
    });
    await model.insertSettlementEvent(trx, {
      settlement_request_id: request.id, actor_user_id: adminUserId, action: "requested",
      previous_status: null, new_status: "pending", amount_minor: amountMinor.toString(),
      note: "Internal settlement request created; no transfer has been made.",
    });
    return model.getSettlementRequest(request.id, trx);
  });
};

const updateInsuranceSettlementStatus = async (settlementId, adminUserId, { status, failure_reason: failureReason }) => model.withTransaction(async (trx) => {
  const request = await model.lockSettlementRequest(trx, settlementId);
  if (!request) return null;
  const allowed = (request.status === "pending" && status === "processing")
    || (["pending", "processing"].includes(request.status) && status === "failed");
  if (!allowed) throw createServiceError("Invalid insurance settlement status transition", 409);
  if (status === "failed" && (typeof failureReason !== "string" || !failureReason.trim())) throw createServiceError("A failure reason is required", 400);
  const values = status === "processing" ? { status, processing_at: new Date() } : { status, failure_reason: failureReason.trim(), failed_at: new Date() };
  await model.updateSettlementRequest(trx, settlementId, values);
  await model.insertSettlementEvent(trx, {
    settlement_request_id: settlementId, actor_user_id: adminUserId, action: status,
    previous_status: request.status, new_status: status, amount_minor: request.amount_minor,
    note: status === "failed" ? failureReason.trim() : null,
  });
  return model.getSettlementRequest(settlementId, trx);
});

const confirmInsuranceSettlement = async (settlementId, adminUserId, { settlement_reference: reference, verification_note: note }) => {
  if (typeof reference !== "string" || !reference.trim() || reference.trim().length > 120) throw createServiceError("A verified settlement reference of 1 to 120 characters is required", 400);
  if (typeof note !== "string" || !note.trim() || note.trim().length > 1000) throw createServiceError("A verification note is required", 400);
  try {
    return await model.withTransaction(async (trx) => {
      const request = await model.lockSettlementRequest(trx, settlementId);
      if (!request) return null;
      if (request.status !== "processing") throw createServiceError("Only processing settlements can be confirmed", 409);
      if (await trx("insurance_settlement_requests").where({ settlement_reference: reference.trim() }).first("id")) throw createServiceError("Settlement reference is already recorded", 409);
      await model.updateSettlementRequest(trx, settlementId, { status: "settled", settlement_reference: reference.trim(), settled_at: new Date() });
      await model.insertSettlementEvent(trx, {
        settlement_request_id: settlementId, actor_user_id: adminUserId, action: "settlement_confirmed",
        previous_status: "processing", new_status: "settled", amount_minor: request.amount_minor,
        settlement_reference: reference.trim(), note: note.trim(),
      });
      return model.getSettlementRequest(settlementId, trx);
    });
  } catch (error) {
    if (error.code === "23505" && String(error.constraint || "").includes("settlement_reference")) throw createServiceError("Settlement reference is already recorded", 409);
    throw error;
  }
};

const insuranceSettlement = (id) => model.getSettlementRequest(id);

const minorDigits = (currency) => {
  if (!supportedCurrencies.has(currency)) return null;
  try { return new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits; }
  catch (_error) { return null; }
};
const formatMinor = (value, currency) => {
  const digits = minorDigits(currency);
  if (digits === null) return null;
  const amount = BigInt(value || 0);
  const factor = 10n ** BigInt(digits);
  const whole = amount / factor;
  const fraction = String(amount % factor).padStart(digits, "0");
  return digits ? `${whole}.${fraction}` : String(whole);
};

const formatPayout = (row) => ({
  ...row,
  id: `${row.doc_id}-${row.currency}`,
  providerId: row.doc_id,
  earnings: formatMinor(row.earnings_minor, row.currency),
  pendingPayout: formatMinor(row.pending_minor, row.currency),
  reservedPayout: formatMinor(row.reserved_minor, row.currency),
  settledPayout: formatMinor(row.settled_minor, row.currency),
  amount: formatMinor(row.pending_minor, row.currency),
  settlementStatus: BigInt(row.pending_minor || 0) > 0n || (BigInt(row.reserved_minor || 0) > 0n && BigInt(row.processing_minor || 0) === 0n) ? "Pending" : BigInt(row.processing_minor || 0) > 0n ? "Processing" : Number(row.settled_count) > 0 ? "Settled" : "Unknown",
  currency: row.currency,
  amount_unit: `${row.currency} major units; source values are integer currency minor units`,
});
const payoutList = async (filters) => {
  const result = await pageData(model.listPayouts, filters);
  return { ...result, data: result.data.map(formatPayout) };
};
const payout = async (identifier, requestedCurrency) => {
  const match = /^([1-9]\d{0,9})(?:-([A-Z]{3}))?$/.exec(String(identifier));
  if (!match) return null;
  const currency = match[2] || requestedCurrency;
  const rows = await model.listPayouts({ currency });
  const matches = rows.filter((item) => Number(item.doc_id) === Number(match[1]));
  if (!currency && matches.length > 1) throw createServiceError("Currency is required when a provider has payouts in multiple currencies", 400);
  const row = matches[0];
  if (!row) return null;
  const [history, legacySettlements] = await Promise.all([
    model.listProviderPayoutHistory(row.doc_id, row.currency),
    model.listLegacySettlements(row.doc_id, row.currency),
  ]);
  const currentHistory = history.map((item) => ({ ...item, historyType: "admin_payout_request", amount: formatMinor(item.amount_minor, row.currency), amount_unit: `${row.currency} major units` }));
  const legacyHistory = legacySettlements.map((item) => ({ ...item, historyType: "doctor_invoice_settlement", status: "settled", amount: formatMinor(item.amount_minor, row.currency), amount_unit: `${row.currency} major units` }));
  return { ...formatPayout(row), payoutHistory: [...currentHistory, ...legacyHistory].sort((a, b) => new Date(b.settled_at || b.created_at || b.processing_at || 0) - new Date(a.settled_at || a.created_at || a.processing_at || 0)) };
};

const requestProviderPayout = async (doctorId, adminUserId, { currency, amount_minor: requestedAmountMinor, idempotency_key: idempotencyKey }) => {
  const amountMinor = Number(requestedAmountMinor);
  if (!Number.isSafeInteger(doctorId) || doctorId < 1) throw createServiceError("Provider ID is invalid", 400);
  if (typeof currency !== "string" || !supportedCurrencies.has(currency)) throw createServiceError("A supported three-letter ISO currency is required", 400);
  if (!Number.isSafeInteger(amountMinor) || amountMinor < 1) throw createServiceError("amount_minor must be a positive safe integer", 400);
  if (typeof idempotencyKey !== "string" || idempotencyKey.length < 8 || idempotencyKey.length > 120) throw createServiceError("Idempotency-Key must contain 8 to 120 characters", 400);

  return model.withTransaction(async (trx) => {
    await trx.raw("SELECT pg_advisory_xact_lock(hashtext(?))", [idempotencyKey]);
    const existing = await model.findPayoutByIdempotencyKey(trx, idempotencyKey);
    if (existing) {
      if (Number(existing.doctor_id) !== doctorId || existing.currency !== currency || BigInt(existing.amount_minor) !== BigInt(amountMinor)) {
        throw createServiceError("Idempotency key was already used with a different payout request", 409);
      }
      return { ...await model.getPayoutRequest(existing.id, trx), idempotent_replay: true };
    }

    if (!(await model.providerExists(trx, doctorId))) throw createServiceError("Provider not found", 404);

    const invoices = await model.lockEligibleInvoices(trx, doctorId, currency);
    const allocations = await model.getAllocatedMinorByInvoiceIds(trx, invoices.map((invoice) => invoice.id));
    const allocatedByInvoice = new Map(allocations.map((row) => [Number(row.doctor_invoice_id), BigInt(row.allocated_minor || 0)]));
    let availableMinor = invoices.reduce((sum, invoice) => {
      const earnings = BigInt(invoice.net_earnings_minor || 0);
      const reservedAndSettled = allocatedByInvoice.get(Number(invoice.id)) || 0n;
      return sum + (earnings > reservedAndSettled ? earnings - reservedAndSettled : 0n);
    }, 0n);
    if (BigInt(amountMinor) > availableMinor) throw createServiceError("Requested amount exceeds available paid earnings", 409);

    const [payoutRow] = await model.insertPayout(trx, {
      doctor_id: doctorId,
      currency,
      amount_minor: amountMinor,
      status: "pending",
      idempotency_key: idempotencyKey,
      initiated_by: adminUserId,
    });
    let remaining = BigInt(amountMinor);
    const allocationRows = [];
    for (const invoice of invoices) {
      if (remaining === 0n) break;
      const earnings = BigInt(invoice.net_earnings_minor || 0);
      const alreadyAllocated = allocatedByInvoice.get(Number(invoice.id)) || 0n;
      const available = earnings > alreadyAllocated ? earnings - alreadyAllocated : 0n;
      if (available === 0n) continue;
      const allocated = available < remaining ? available : remaining;
      allocationRows.push({ payout_id: payoutRow.id, doctor_invoice_id: invoice.id, allocated_minor: allocated.toString() });
      remaining -= allocated;
    }
    if (remaining !== 0n) throw createServiceError("Eligible earnings changed while creating the payout request", 409);
    await model.insertPayoutAllocations(trx, allocationRows);
    await model.insertPayoutEvent(trx, {
      payout_id: payoutRow.id, actor_user_id: adminUserId, action: "requested",
      previous_status: null, new_status: "pending", amount_minor: amountMinor,
      note: "Internal payout request created; no transfer has been made.",
    });
    return model.getPayoutRequest(payoutRow.id, trx);
  });
};

const updateProviderPayoutStatus = async (payoutId, adminUserId, { status, failure_reason: failureReason }) => {
  if (!Number.isSafeInteger(payoutId) || payoutId < 1) throw createServiceError("Payout request ID is invalid", 400);
  return model.withTransaction(async (trx) => {
    const payoutRow = await model.findPayoutById(trx, payoutId, true);
    if (!payoutRow) return null;
    const validTransition = (payoutRow.status === "pending" && status === "processing")
      || (["pending", "processing"].includes(payoutRow.status) && status === "failed");
    if (!validTransition) {
      throw createServiceError("Invalid payout status transition", 409);
    }
    if (status === "failed" && (typeof failureReason !== "string" || !failureReason.trim() || failureReason.trim().length > 1000)) {
      throw createServiceError("A failure reason of 1 to 1000 characters is required", 400);
    }
    const values = status === "processing"
      ? { status, processing_at: new Date() }
      : { status, failure_reason: failureReason.trim(), failed_at: new Date() };
    await model.updatePayout(trx, payoutId, values);
    await model.insertPayoutEvent(trx, {
      payout_id: payoutId, actor_user_id: adminUserId, action: status,
      previous_status: payoutRow.status, new_status: status, amount_minor: payoutRow.amount_minor,
      note: status === "failed" ? failureReason.trim() : null,
    });
    return model.getPayoutRequest(payoutId, trx);
  });
};

const confirmProviderPayoutSettlement = async (payoutId, adminUserId, { settlement_reference: settlementReference, verification_note: verificationNote }) => {
  if (!Number.isSafeInteger(payoutId) || payoutId < 1) throw createServiceError("Payout request ID is invalid", 400);
  if (typeof settlementReference !== "string" || !settlementReference.trim() || settlementReference.trim().length > 100) throw createServiceError("A verified settlement reference of 1 to 100 characters is required", 400);
  if (typeof verificationNote !== "string" || !verificationNote.trim() || verificationNote.trim().length > 1000) throw createServiceError("A verification note of 1 to 1000 characters is required", 400);

  try {
    return await model.withTransaction(async (trx) => {
    const payoutRow = await model.findPayoutById(trx, payoutId, true);
    if (!payoutRow) return null;
    if (payoutRow.status !== "processing") throw createServiceError("Only processing payouts can be confirmed as settled", 409);
    const duplicateReference = await trx("provider_payouts").where({ settlement_reference: settlementReference.trim() }).first("id");
    if (duplicateReference) throw createServiceError("Settlement reference is already recorded", 409);
    await model.updatePayout(trx, payoutId, {
      status: "settled", settlement_reference: settlementReference.trim(), settled_at: new Date(),
    });
    await model.insertPayoutEvent(trx, {
      payout_id: payoutId, actor_user_id: adminUserId, action: "settlement_confirmed",
      previous_status: "processing", new_status: "settled", amount_minor: payoutRow.amount_minor,
      settlement_reference: settlementReference.trim(), note: verificationNote.trim(),
    });

    const invoiceRows = await model.lockPayoutInvoices(trx, payoutId);
    const totals = await model.getSettledAllocationTotals(trx, invoiceRows.map((row) => row.id));
    const settledByInvoice = new Map(totals.map((row) => [Number(row.doctor_invoice_id), BigInt(row.settled_minor || 0)]));
    for (const invoice of invoiceRows) {
      if (invoice.status === "paid" && invoice.payment_source === "online_payment" && invoice.net_earnings_minor != null
        && (settledByInvoice.get(Number(invoice.id)) || 0n) === BigInt(invoice.net_earnings_minor)) {
        await model.markInvoiceSettled(trx, invoice.id, settlementReference.trim());
      }
    }
      return model.getPayoutRequest(payoutId, trx);
    });
  } catch (error) {
    if (error.code === "23505" && String(error.constraint || "").includes("settlement_reference")) {
      throw createServiceError("Settlement reference is already recorded", 409);
    }
    throw error;
  }
};

const payoutRequest = (id) => model.getPayoutRequest(id);
module.exports = {
  transactionList, transaction, invoiceLogs, recordInvoiceEvent,
  payoutList, payout, requestProviderPayout, updateProviderPayoutStatus,
  confirmProviderPayoutSettlement, payoutRequest, claimList, claim,
  registerInsuranceClaim, updateInsuranceClaimStatus, startInsuranceSettlement,
  updateInsuranceSettlementStatus, confirmInsuranceSettlement, insuranceSettlement,
};
