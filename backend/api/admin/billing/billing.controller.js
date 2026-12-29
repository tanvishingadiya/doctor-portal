const service = require("./billing.service");

const respond = (method, message) => async (req, res, next) => {
  try {
    const routeId = req.params.id || req.params.payoutId;
    const argument = routeId ? (["transaction", "invoiceLogs", "payout", "claim"].includes(method) ? routeId : Number(routeId)) : req.billingFilters;
    const data = method === "payout" ? await service.payout(argument, req.query.currency) : await service[method](argument);
    if (data === null) return res.status(404).json({ success: false, message: "Billing record not found" });
    return res.status(200).json({ success: true, message, data });
  } catch (error) { return next(error); }
};
const createProviderPayout = async (req, res, next) => {
  try {
    const match = /^([1-9]\d{0,9})(?:-([A-Z]{3}))?$/.exec(req.params.id);
    const currency = req.body.currency || match?.[2];
    if (match?.[2] && req.body.currency && req.body.currency !== match[2]) {
      return res.status(400).json({ success: false, message: "Request currency must match the provider payout row currency" });
    }
    const data = await service.requestProviderPayout(Number(match?.[1]), req.user.id, {
      ...req.body,
      currency,
      idempotency_key: req.get("Idempotency-Key"),
    });
    return res.status(data.idempotent_replay ? 200 : 201).json({ success: true, message: data.idempotent_replay ? "Existing payout request returned" : "Payout request created; no transfer has been made", data });
  } catch (error) { return next(error); }
};
const updateProviderPayout = async (req, res, next) => {
  try {
    const data = await service.updateProviderPayoutStatus(req.params.payoutId, req.user.id, req.body);
    if (!data) return res.status(404).json({ success: false, message: "Payout request not found" });
    return res.status(200).json({ success: true, message: "Payout request status updated", data });
  } catch (error) { return next(error); }
};
const confirmProviderPayout = async (req, res, next) => {
  try {
    const data = await service.confirmProviderPayoutSettlement(req.params.payoutId, req.user.id, req.body);
    if (!data) return res.status(404).json({ success: false, message: "Payout request not found" });
    return res.status(200).json({ success: true, message: "Externally verified settlement recorded", data });
  } catch (error) { return next(error); }
};
const payoutRequestDetails = respond("payoutRequest", "Payout request fetched successfully");
const createInsuranceClaim = async (req, res, next) => {
  try {
    const data = await service.registerInsuranceClaim(req.user.id, req.body);
    return res.status(201).json({ success: true, message: "Verified insurance claim registered", data });
  } catch (error) { return next(error); }
};
const updateInsuranceClaim = async (req, res, next) => {
  try {
    const data = await service.updateInsuranceClaimStatus(req.params.id, req.user.id, req.body);
    if (!data) return res.status(404).json({ success: false, message: "Insurance claim not found" });
    return res.status(200).json({ success: true, message: "Insurance claim review updated", data });
  } catch (error) { return next(error); }
};
const createInsuranceSettlement = async (req, res, next) => {
  try {
    const data = await service.startInsuranceSettlement(req.params.id, req.user.id, {
      ...req.body, idempotency_key: req.get("Idempotency-Key"),
    });
    return res.status(data.idempotent_replay ? 200 : 201).json({ success: true, message: data.idempotent_replay ? "Existing settlement request returned" : "Internal settlement request created; no transfer has been made", data });
  } catch (error) { return next(error); }
};
const updateInsuranceSettlement = async (req, res, next) => {
  try {
    const data = await service.updateInsuranceSettlementStatus(Number(req.params.settlementId), req.user.id, req.body);
    if (!data) return res.status(404).json({ success: false, message: "Insurance settlement request not found" });
    return res.status(200).json({ success: true, message: "Insurance settlement status updated", data });
  } catch (error) { return next(error); }
};
const confirmInsuranceSettlement = async (req, res, next) => {
  try {
    const data = await service.confirmInsuranceSettlement(Number(req.params.settlementId), req.user.id, req.body);
    if (!data) return res.status(404).json({ success: false, message: "Insurance settlement request not found" });
    return res.status(200).json({ success: true, message: "Externally verified insurance settlement recorded", data });
  } catch (error) { return next(error); }
};
const insuranceSettlementDetails = async (req, res, next) => {
  try {
    const data = await service.insuranceSettlement(Number(req.params.settlementId));
    if (!data) return res.status(404).json({ success: false, message: "Insurance settlement request not found" });
    return res.status(200).json({ success: true, message: "Insurance settlement request fetched successfully", data });
  } catch (error) { return next(error); }
};
const exportCsv = (method, filename, headers) => async (req, res, next) => {
  try {
    const result = await service[method]({ ...req.billingFilters, page: 1, limit: Number.MAX_SAFE_INTEGER });
    const rows = result.data || [];
    const cell = (value) => {
      let text = value == null ? "" : String(value);
      if (/^[\s]*[=+\-@\t\r]/.test(text)) text = `'${text}`;
      return `"${text.replace(/"/g, '""')}"`;
    };
    const csv = [headers.map(([, label]) => cell(label)).join(","), ...rows.map((row) => headers.map(([key]) => cell(row[key])).join(","))].join("\r\n");
    res.type("text/csv; charset=utf-8").set("Content-Disposition", `attachment; filename="${filename}.csv"`).send(csv);
  } catch (error) { return next(error); }
};
module.exports = {
  transactions: respond("transactionList", "Transactions fetched successfully"),
  transaction: respond("transaction", "Transaction fetched successfully"),
  invoiceLogs: respond("invoiceLogs", "Invoice logs fetched successfully"),
  payouts: respond("payoutList", "Provider payouts fetched successfully"),
  payout: respond("payout", "Payout detail fetched successfully"),
  payoutRequestDetails,
  createInsuranceClaim, updateInsuranceClaim, createInsuranceSettlement,
  updateInsuranceSettlement, confirmInsuranceSettlement, insuranceSettlementDetails,
  claims: respond("claimList", "Insurance claims fetched successfully"),
  claim: respond("claim", "Insurance claim fetched successfully"),
  exportTransactions: exportCsv("transactionList", "admin-transactions", [["transactionId", "Transaction ID"], ["type", "Type"], ["patient", "Patient"], ["provider", "Provider"], ["amount", "Amount"], ["currency", "Currency"], ["status", "Status"], ["date", "Date"]]),
  exportPayouts: exportCsv("payoutList", "admin-provider-payouts", [["providerId", "Provider ID"], ["provider", "Provider"], ["earnings", "Total Earnings"], ["pendingPayout", "Available Pending Payout"], ["reservedPayout", "Reserved Payout"], ["currency", "Currency"], ["settlementStatus", "Settlement Status"]]),
  exportClaims: exportCsv("claimList", "admin-insurance-claims", [["claimId", "Claim ID"], ["patient", "Patient"], ["provider", "Provider"], ["claimAmount", "Claim Amount"], ["currency", "Currency"], ["status", "Status"], ["date", "Date"]]),
  createProviderPayout,
  updateProviderPayout,
  confirmProviderPayout,
  triggerInsurancePayout: createInsuranceSettlement,
};
