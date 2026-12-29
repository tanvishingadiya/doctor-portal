// Business logic for Insurance & Billing (Pages 1, 2, and 3)
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const billingModel = require("./billing.model");

const UPLOAD_DIR = path.resolve(__dirname, "../../uploads/policies");

// Empty-state messages shown on Page 3 when a user has no billing data
const EMPTY_STATES = {
  insurance: "No insurance added yet. Add your insurance to get coverage benefits.",
  payments: "No payment history available.",
  invoices: "No invoices found.",
};

const httpError = (status, message) => Object.assign(new Error(message), { status });

const sanitizeName = (name) => path.basename(String(name || "policy.pdf")).replace(/[^a-zA-Z0-9._-]/g, "_") || "policy.pdf";

const normalizeStatus = (val, fallback = "Pending") => {
  const map = { paid: "Success", success: "Success", pending: "Pending", failed: "Failed", cancelled: "Cancelled", active: "Active", inactive: "Inactive", expired: "Expired" };
  return val ? map[String(val).trim().toLowerCase()] || val : fallback;
};

const normalizePaymentType = (val) => {
  if (!val) return null;
  const lower = String(val).trim().toLowerCase();
  if (lower === "all") return null;
  if (lower.startsWith("consultation")) return "consultation";
  if (lower.startsWith("subscription")) return "subscription";
  return lower;
};

const PAYMENT_METHOD_LABELS = {
  "credit card": "Credit Card",
  "debit card": "Debit Card",
  upi: "UPI",
  "net banking": "Net Banking",
  cash: "Cash",
  wallet: "Wallet",
  insurance: "Insurance",
};

const normalizePaymentMethod = (val) => {
  if (!val) return null;
  const trimmed = String(val).trim();
  return PAYMENT_METHOD_LABELS[trimmed.toLowerCase()] || trimmed;
};

const formatDisplayDate = (dateInput) => {
  if (!dateInput) return null;
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return String(dateInput);
  return date.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
};

const patientName = (user) => (user ? [user.first_name, user.last_name].filter(Boolean).join(" ").trim() || "Patient" : "Patient");

// Scope data to logged-in user (Admin/Doctor can optionally query a specific user_id)
const resolveUserId = async (authUser, requestedId) => {
  if (requestedId && ["admin", "doctor"].includes(String(authUser.roleName || "").toLowerCase())) {
    const id = Number(requestedId);
    if (!Number.isSafeInteger(id) || id < 1) throw httpError(400, "Invalid user_id");
    if (!(await billingModel.findUserSummaryById(id))) throw httpError(404, "Target user not found");
    return id;
  }
  return authUser.id;
};

// Formatters matching UI fields on Pages 1, 2, and 3
const formatInsurance = (ins) => {
  if (!ins) return null;
  const today = new Date().toISOString().slice(0, 10);
  const until = ins.valid_until ? new Date(ins.valid_until).toISOString().slice(0, 10) : null;
  return { ...ins, status: normalizeStatus(ins.status, "Active"), is_expired: Boolean(until && until < today) };
};

const formatDocument = (doc) => ({
  id: doc.id,
  insurance_id: doc.insurance_id,
  user_id: doc.user_id,
  file_name: doc.file_name,
  file_path: doc.file_path,
  mime_type: doc.mime_type || "application/pdf",
  doctor_name: doc.doctor_name || null,
  shared_with: doc.shared_with || null,
  share_token: doc.share_token || null,
  uploaded_at: doc.uploaded_at,
});

const formatInvoiceRow = (inv) => {
  const consultationFee = Number(inv.consultation_fee || 0);
  const additionalCharges = Number(inv.additional_charges || 0);
  const computedTotal = Number((consultationFee + additionalCharges).toFixed(2));
  const totalAmount = Number(inv.total_amount || 0) > 0 ? Number(inv.total_amount) : computedTotal;
  const coveredAmount = Number(inv.covered_amount || 0);
  const insuranceApplied = Boolean(inv.insurance_applied) || coveredAmount > 0;
  const computedFinal = Math.max(0, Number((totalAmount - coveredAmount).toFixed(2)));
  const finalAmount = Number(inv.final_amount || 0) > 0 || (totalAmount > 0 && coveredAmount >= totalAmount) ? Number(inv.final_amount) : computedFinal;

  return {
    id: inv.id,
    user_id: inv.user_id,
    insurance_id: inv.insurance_id || null,
    invoice_no: inv.invoice_no,
    service: inv.service,
    billing_date: inv.billing_date,
    consultation_fee: consultationFee,
    additional_charges: additionalCharges,
    amount: totalAmount,
    total_amount: totalAmount,
    insurance_applied: insuranceApplied,
    insurance: insuranceApplied ? "Yes" : "No",
    covered_amount: coveredAmount,
    final_amount: finalAmount,
    remaining_amount: finalAmount,
    status: normalizeStatus(inv.status, "Pending"),
    created_at: inv.created_at,
    updated_at: inv.updated_at,
  };
};

const formatInvoiceDetails = (inv, user) => {
  const row = formatInvoiceRow(inv);
  return {
    id: row.id,
    patient_name: patientName(user),
    invoice_summary: { invoice_no: row.invoice_no, date: row.billing_date, billing_date: row.billing_date, status: row.status },
    service_breakdown: { service: row.service, consultation_fee: row.consultation_fee, additional_charges: row.additional_charges, total_amount: row.total_amount },
    insurance_section: { insurance_applied: row.insurance_applied, insurance_applied_label: row.insurance, covered_amount: row.covered_amount, remaining_amount: row.remaining_amount },
  };
};

const formatPayment = (row) => {
  const amount = Number(row.final_amount || row.total_amount || 0);
  const type = normalizePaymentType(row.payment_type) || "consultation";
  return {
    id: row.id,
    user_id: row.user_id,
    invoice_id: row.invoice_no ? row.id : null,
    invoice_no: row.invoice_no || null,
    receipt_no: row.receipt_no || `RCPT-${row.id}`,
    type,
    category: type === "subscription" ? "Subscriptions" : "Consultations",
    description: row.service || null,
    service: row.service || null,
    doctor_name: row.doctor_name || null,
    doctor: row.doctor_name || "",
    amount,
    amount_display: `₹${amount}`,
    method: normalizePaymentMethod(row.payment_method),
    status: normalizeStatus(row.status, "Success"),
    paid_on: row.paid_on,
    date: formatDisplayDate(row.paid_on || row.created_at),
    created_at: row.created_at,
  };
};

// Delete local file safely if it lives inside UPLOAD_DIR
const unlinkLocalFile = (filePath) => {
  if (!filePath) return;
  const resolved = path.resolve(filePath);
  if (resolved.startsWith(UPLOAD_DIR) && fs.existsSync(resolved)) {
    try { fs.unlinkSync(resolved); } catch (_e) {}
  }
};

// Page 1 & Page 3: Combined Insurance & Billing overview (returns all saved records)
const getBillingOverview = async (authUser, { type, user_id } = {}) => {
  const userId = await resolveUserId(authUser, user_id);
  const [user, inss, docs, pays, invs] = await Promise.all([
    billingModel.findUserSummaryById(userId),
    billingModel.findInsurancesByUserId(userId),
    billingModel.findDocumentsByUserId(userId),
    billingModel.findPaymentsByUserId(userId, { type: normalizePaymentType(type) }),
    billingModel.findInvoicesByUserId(userId),
  ]);

  const insurances = inss.map(formatInsurance);
  const insurance = insurances[0] || null;
  const documents = docs.map(formatDocument);
  const payments = pays.map(formatPayment);
  const invoices = invs.map(formatInvoiceRow);

  return {
    patient: { id: userId, name: patientName(user), email: user ? user.email : authUser.email },
    is_empty: !insurances.length && !payments.length && !invoices.length,
    insurance,
    insurances,
    documents,
    payments,
    invoices,
    empty_states: {
      insurance: insurances.length ? null : EMPTY_STATES.insurance,
      payments: payments.length ? null : EMPTY_STATES.payments,
      invoices: invoices.length ? null : EMPTY_STATES.invoices,
    },
  };
};

// Insurance handlers
const getInsuranceDetails = async (authUser, reqUserId) => {
  const userId = await resolveUserId(authUser, reqUserId);
  const [inss, docs] = await Promise.all([
    billingModel.findInsurancesByUserId(userId),
    billingModel.findDocumentsByUserId(userId),
  ]);
  if (!inss.length) return { insurance: null, insurances: [], documents: [], empty_message: EMPTY_STATES.insurance };
  const insurances = inss.map(formatInsurance);
  const documents = docs.map(formatDocument);
  return { insurance: insurances[0], insurances, documents, empty_message: null };
};

// Always insert a new insurance record on POST so old entries are preserved (use PUT to update)
const addOrReplaceInsurance = async (authUser, body) => {
  const userId = await resolveUserId(authUser, body.user_id);
  if (body.valid_from && body.valid_until && String(body.valid_until) < String(body.valid_from)) {
    throw httpError(400, "Valid until date cannot be before valid from date");
  }
  const fields = {
    user_id: userId,
    provider_name: body.provider_name.trim(),
    policy_number: body.policy_number.trim(),
    policy_holder: body.policy_holder.trim(),
    coverage_type: body.coverage_type ? body.coverage_type.trim() : null,
    status: normalizeStatus(body.status, "Active"),
    valid_from: body.valid_from || null,
    valid_until: body.valid_until || null,
  };
  return { insurance: formatInsurance(await billingModel.createInsurance(fields)), created: true };
};

const updateInsuranceDetails = async (authUser, insuranceId, body) => {
  const userId = await resolveUserId(authUser, body.user_id);
  const existing = insuranceId ? await billingModel.findInsuranceById(Number(insuranceId), userId) : await billingModel.findInsuranceByUserId(userId);
  if (!existing) throw httpError(404, "Insurance record not found");

  const updates = {};
  for (const key of ["provider_name", "policy_number", "policy_holder", "coverage_type"]) {
    if (body[key] !== undefined) updates[key] = body[key] ? body[key].trim() : null;
  }
  if (body.status !== undefined) updates.status = normalizeStatus(body.status, "Active");
  if (body.valid_from !== undefined) updates.valid_from = body.valid_from || null;
  if (body.valid_until !== undefined) updates.valid_until = body.valid_until || null;
  if (!Object.keys(updates).length) throw httpError(400, "No valid fields provided for update");

  const from = updates.valid_from !== undefined ? updates.valid_from : existing.valid_from;
  const until = updates.valid_until !== undefined ? updates.valid_until : existing.valid_until;
  if (from && until && new Date(until) < new Date(from)) throw httpError(400, "Valid until date cannot be before valid from date");

  return formatInsurance(await billingModel.updateInsurance(existing.id, userId, updates));
};

const removeInsurance = async (authUser, insuranceId, reqUserId) => {
  const userId = await resolveUserId(authUser, reqUserId);
  const { deletedCount, documents } = await billingModel.deleteInsurance(insuranceId ? Number(insuranceId) : null, userId);
  if (!deletedCount) throw httpError(404, "No insurance record found to remove");
  documents.forEach((d) => unlinkLocalFile(d.file_path));
  const remaining = await billingModel.findInsurancesByUserId(userId);
  return { removed: true, deleted_count: deletedCount, remaining_count: remaining.length, empty_message: remaining.length ? null : EMPTY_STATES.insurance };
};

// Policy Document handlers
const listPolicyDocuments = async (authUser, reqUserId) =>
  (await billingModel.findDocumentsByUserId(await resolveUserId(authUser, reqUserId))).map(formatDocument);

const uploadPolicyDocument = async (authUser, body, file) => {
  const userId = await resolveUserId(authUser, body.user_id);
  const ins = body.insurance_id ? await billingModel.findInsuranceById(Number(body.insurance_id), userId) : await billingModel.findInsuranceByUserId(userId);
  if (!ins) throw httpError(400, "Please add insurance details before uploading a policy document");

  let fileName, filePath, mimeType = body.mime_type ? String(body.mime_type).trim() : "application/pdf";
  if (file && file.buffer) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    fileName = sanitizeName(file.originalname);
    mimeType = file.mimetype || mimeType;
    filePath = path.join(UPLOAD_DIR, `${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${fileName}`);
    fs.writeFileSync(filePath, file.buffer);
  } else {
    if (!body.file_name || !String(body.file_name).trim()) throw httpError(400, "file_name or uploaded file is required");
    fileName = sanitizeName(body.file_name);
    if (body.file_base64) {
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      filePath = path.join(UPLOAD_DIR, `${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${fileName}`);
      fs.writeFileSync(filePath, Buffer.from(String(body.file_base64).replace(/^data:[^;]+;base64,/, ""), "base64"));
    } else {
      filePath = body.file_path ? String(body.file_path).trim() : `/uploads/policies/${fileName}`;
    }
  }

  return formatDocument(await billingModel.createDocument({
    insurance_id: ins.id,
    user_id: userId,
    file_name: fileName,
    file_path: filePath,
    mime_type: mimeType,
    doctor_name: body.doctor_name ? String(body.doctor_name).trim() : null,
  }));
};

const getPolicyDocumentForView = async (authUser, docId, reqUserId) => {
  const userId = await resolveUserId(authUser, reqUserId);
  const doc = await billingModel.findDocumentById(Number(docId), userId);
  if (!doc) throw httpError(404, "Policy document not found");
  const resolvedPath = path.resolve(doc.file_path || "");
  const isLocalUpload = resolvedPath.startsWith(UPLOAD_DIR) && fs.existsSync(resolvedPath);
  return { document: formatDocument(doc), isLocalUpload, resolvedPath: isLocalUpload ? resolvedPath : null };
};

const sharePolicyDocument = async (authUser, docId, body) => {
  const userId = await resolveUserId(authUser, body.user_id);
  const doc = await billingModel.findDocumentById(Number(docId), userId);
  if (!doc) throw httpError(404, "Policy document not found");
  const shareToken = doc.share_token || crypto.randomBytes(16).toString("hex");
  const sharedWith = body.shared_with ? String(body.shared_with).trim() : doc.shared_with || "Shared Link";
  const updated = await billingModel.updateDocumentShare(doc.id, userId, { sharedWith, shareToken });
  return { document: formatDocument(updated), share_url: `/api/billing/insurance/documents/${updated.id}/view?token=${shareToken}` };
};

const deletePolicyDocument = async (authUser, docId, reqUserId) => {
  const deleted = await billingModel.deleteDocumentById(Number(docId), await resolveUserId(authUser, reqUserId));
  if (!deleted) throw httpError(404, "Policy document not found");
  unlinkLocalFile(deleted.file_path);
  return { deleted: true, id: deleted.id };
};

// Payment handlers
const listPayments = async (authUser, { type, status, user_id } = {}) => {
  const rows = await billingModel.findPaymentsByUserId(await resolveUserId(authUser, user_id), {
    type: normalizePaymentType(type),
    status: status ? normalizeStatus(status) : null,
  });
  return {
    is_empty: rows.length === 0,
    payments: rows.map(formatPayment),
    empty_message: rows.length ? null : EMPTY_STATES.payments,
  };
};

const createPayment = async (authUser, body) => {
  const userId = await resolveUserId(authUser, body.user_id);
  const invoice = body.invoice_id ? await billingModel.findInvoiceByIdOrNo(body.invoice_id, userId) : null;
  if (body.invoice_id && !invoice) throw httpError(404, "Linked invoice not found");

  const status = normalizeStatus(body.status, "Success");
  if (invoice && status === "Success") {
    const alreadyPaid = await billingModel.findSuccessfulPaymentByInvoiceId(invoice.id, userId);
    if (alreadyPaid) throw httpError(409, "Payment for this invoice has already been completed");
  }

  const rawAmount = body.amount !== undefined && body.amount !== null
    ? Number(body.amount)
    : invoice
      ? Number(invoice.final_amount || invoice.total_amount || 0)
      : NaN;
  if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
    throw httpError(400, "Payment amount must be greater than 0");
  }

  const rawDescription = body.description !== undefined ? body.description : body.service;
  const service = rawDescription && String(rawDescription).trim()
    ? String(rawDescription).trim()
    : invoice
      ? invoice.service
      : "Payment";
  const rawDoctor = body.doctor_name !== undefined ? body.doctor_name : body.doctor;
  const doctorName = rawDoctor && String(rawDoctor).trim() ? String(rawDoctor).trim() : null;
  const paidOn = body.paid_on || body.date || new Date().toISOString().slice(0, 10);

  return formatPayment(await billingModel.createPayment({
    user_id: userId,
    receipt_no: await billingModel.generateUniqueReceiptNo(),
    payment_type: normalizePaymentType(body.type || body.category),
    service,
    doctor_name: doctorName,
    amount: Number(rawAmount.toFixed(2)),
    payment_method: normalizePaymentMethod(body.method),
    status,
    paid_on: paidOn,
  }, invoice ? invoice.id : null));
};

const getPaymentReceipt = async (authUser, paymentId, reqUserId) => {
  const userId = await resolveUserId(authUser, reqUserId);
  const payment = await billingModel.findPaymentById(Number(paymentId), userId);
  if (!payment) throw httpError(404, "Payment record not found");
  const user = await billingModel.findUserSummaryById(userId);
  const formatted = formatPayment(payment);
  return {
    receipt_no: formatted.receipt_no,
    patient_name: patientName(user),
    patient_email: user ? user.email : authUser.email,
    payment: formatted,
    invoice: payment.invoice_no ? formatInvoiceRow(payment) : null,
  };
};

// Invoice handlers (Page 1 Billing Records & Page 2 Invoice Details)
const listInvoices = async (authUser, reqUserId) => {
  const rows = await billingModel.findInvoicesByUserId(await resolveUserId(authUser, reqUserId));
  return { invoices: rows.map(formatInvoiceRow), empty_message: rows.length ? null : EMPTY_STATES.invoices };
};

const createInvoice = async (authUser, body) => {
  const userId = await resolveUserId(authUser, body.user_id);
  let invoiceNo = body.invoice_no ? body.invoice_no.trim() : null;
  if (invoiceNo && (await billingModel.findInvoiceByNo(invoiceNo))) throw httpError(409, "Invoice number already exists");
  if (!invoiceNo) invoiceNo = await billingModel.generateUniqueInvoiceNo();

  let insuranceId = body.insurance_id ? Number(body.insurance_id) : null;
  if (insuranceId && !(await billingModel.findInsuranceById(insuranceId, userId))) throw httpError(404, "Insurance record not found for user");
  if (!insuranceId && body.insurance_applied === true) {
    const activeIns = await billingModel.findInsuranceByUserId(userId);
    if (activeIns) insuranceId = activeIns.id;
  }

  const consultationFee = Number(Number(body.consultation_fee || 0).toFixed(2));
  const additionalCharges = Number(Number(body.additional_charges || 0).toFixed(2));
  const totalAmount = Number((consultationFee + additionalCharges).toFixed(2));
  const coveredAmount = Number(Number(body.covered_amount || 0).toFixed(2));
  const insuranceApplied = body.insurance_applied !== undefined ? Boolean(body.insurance_applied) : coveredAmount > 0 || Boolean(insuranceId);

  return formatInvoiceRow(await billingModel.createInvoice({
    user_id: userId,
    insurance_id: insuranceId,
    invoice_no: invoiceNo,
    service: body.service.trim(),
    billing_date: body.billing_date,
    consultation_fee: consultationFee,
    additional_charges: additionalCharges,
    total_amount: totalAmount,
    insurance_applied: insuranceApplied,
    covered_amount: coveredAmount,
    final_amount: Math.max(0, Number((totalAmount - coveredAmount).toFixed(2))),
    status: normalizeStatus(body.status, "Pending"),
  }));
};

const getInvoiceDetails = async (authUser, idOrNo, reqUserId) => {
  const userId = await resolveUserId(authUser, reqUserId);
  const inv = await billingModel.findInvoiceByIdOrNo(idOrNo, userId);
  if (!inv) throw httpError(404, "Invoice not found");
  return formatInvoiceDetails(inv, await billingModel.findUserSummaryById(userId));
};

const updateInvoiceStatus = async (authUser, idOrNo, body) => {
  const updated = await billingModel.updateInvoiceStatus(idOrNo, await resolveUserId(authUser, body.user_id), normalizeStatus(body.status, "Pending"));
  if (!updated) throw httpError(404, "Invoice not found");
  return formatInvoiceRow(updated);
};

// Build minimal valid PDF for Invoice Download
const buildInvoicePdf = (d) => {
  const esc = (v) => String(v).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  const lines = [
    "PARAM TeleMed - Invoice Details",
    `Patient Name: ${d.patient_name}`,
    `Invoice No: ${d.invoice_summary.invoice_no} | Date: ${new Date(d.invoice_summary.date).toISOString().slice(0, 10)} | Status: ${d.invoice_summary.status}`,
    `Service: ${d.service_breakdown.service}`,
    `Consultation Fee: INR ${d.service_breakdown.consultation_fee} | Additional Charges: INR ${d.service_breakdown.additional_charges}`,
    `Insurance Applied: ${d.insurance_section.insurance_applied_label} | Covered: INR ${d.insurance_section.covered_amount} | Remaining: INR ${d.insurance_section.remaining_amount}`,
  ];
  const stream = ["BT", "/F1 12 Tf", "50 750 Td", "20 TL", ...lines.map((l, i) => `${i ? "T* " : ""}(${esc(l)}) Tj`), "ET"].join("\n");
  const objs = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(stream, "utf8")} >>\nstream\n${stream}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const obj of objs) { offsets.push(Buffer.byteLength(pdf, "utf8")); pdf += obj; }
  const xref = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offsets.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(pdf, "utf8");
};

// Generate real PDF for both Download (attachment) and Print (inline)
const getInvoiceDownload = async (authUser, idOrNo, reqUserId) => {
  const details = await getInvoiceDetails(authUser, idOrNo, reqUserId);
  return { details, pdfBuffer: buildInvoicePdf(details), fileName: `${details.invoice_summary.invoice_no}.pdf` };
};

const getInvoicePrint = (authUser, idOrNo, reqUserId) =>
  getInvoiceDownload(authUser, idOrNo, reqUserId);

module.exports = {
  getBillingOverview,
  getInsuranceDetails,
  addOrReplaceInsurance,
  updateInsuranceDetails,
  removeInsurance,
  listPolicyDocuments,
  uploadPolicyDocument,
  getPolicyDocumentForView,
  sharePolicyDocument,
  deletePolicyDocument,
  listPayments,
  createPayment,
  getPaymentReceipt,
  listInvoices,
  createInvoice,
  getInvoiceDetails,
  updateInvoiceStatus,
  getInvoiceDownload,
  getInvoicePrint,
};
