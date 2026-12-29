// HTTP controllers for Insurance & Billing routes
const billingService = require("./billing.service");

// Wrap async route handlers so errors automatically go to Express error middleware
const handle = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Lightweight multipart/form-data parser for PDF/image uploads without extra packages
const parseMultipart = (req) =>
  new Promise((resolve, reject) => {
    const match = (req.headers["content-type"] || "").match(/boundary=(?:"([^"]+)"|([^;]+))/i);
    if (!match) return reject(Object.assign(new Error("Invalid multipart/form-data boundary"), { status: 400 }));

    const boundary = Buffer.from(`--${match[1] || match[2]}`);
    const chunks = [];
    let size = 0;
    let settled = false;
    const fail = (err) => { if (!settled) { settled = true; reject(err); } };

    req.on("data", (c) => {
      if (settled) return;
      if ((size += c.length) > 10 * 1024 * 1024) {
        fail(Object.assign(new Error("Uploaded file exceeds 10 MB limit"), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(c);
    });

    req.on("end", () => {
      if (settled) return;
      try {
        const raw = Buffer.concat(chunks);
        const fields = {};
        let uploadedFile = null;
        let idx = raw.indexOf(boundary);

        while (idx !== -1) {
          const start = idx + boundary.length;
          if (raw.slice(start, start + 2).toString() === "--") break;
          const contentStart = raw.slice(start, start + 2).toString() === "\r\n" ? start + 2 : start;
          const next = raw.indexOf(boundary, contentStart);
          if (next === -1) break;

          const end = raw.slice(next - 2, next).toString() === "\r\n" ? next - 2 : next;
          const hdrEnd = raw.indexOf(Buffer.from("\r\n\r\n"), contentStart);
          if (hdrEnd !== -1 && hdrEnd <= end) {
            const hdr = raw.slice(contentStart, hdrEnd).toString("utf8");
            const body = raw.slice(hdrEnd + 4, end);
            const name = hdr.match(/name="([^"]+)"/i)?.[1];
            const filename = hdr.match(/filename="([^"]*)"/i)?.[1];
            const mimetype = hdr.match(/Content-Type:\s*([^\r\n]+)/i)?.[1]?.trim();

            if (name && filename) uploadedFile = { fieldname: name, originalname: filename, mimetype: mimetype || "application/octet-stream", buffer: body };
            else if (name) fields[name] = body.toString("utf8");
          }
          idx = next;
        }
        settled = true;
        resolve({ fields, uploadedFile });
      } catch (err) {
        fail(err);
      }
    });
    req.on("error", fail);
  });

// Page 1 & Page 3: Combined Overview
const getOverview = handle(async (req, res) => {
  const data = await billingService.getBillingOverview(req.user, { type: req.query.type || req.query.payment_type, user_id: req.query.user_id });
  res.status(200).json({ success: true, message: data.is_empty ? "No billing or insurance records found" : "Billing overview fetched successfully", data });
});

// Insurance endpoints
const getInsurance = handle(async (req, res) => {
  const data = await billingService.getInsuranceDetails(req.user, req.query.user_id);
  res.status(200).json({ success: true, message: data.insurance ? "Insurance details fetched successfully" : data.empty_message, data });
});

const createOrUpdateInsurance = handle(async (req, res) => {
  const { insurance, created } = await billingService.addOrReplaceInsurance(req.user, req.body);
  res.status(created ? 201 : 200).json({ success: true, message: created ? "Insurance added successfully" : "Insurance updated successfully", data: insurance });
});

const updateInsurance = handle(async (req, res) => {
  const data = await billingService.updateInsuranceDetails(req.user, req.params.id, req.body);
  res.status(200).json({ success: true, message: "Insurance updated successfully", data });
});

const removeInsurance = handle(async (req, res) => {
  const data = await billingService.removeInsurance(req.user, req.params.id, req.query.user_id);
  res.status(200).json({ success: true, message: "Insurance removed successfully", data });
});

// Policy Document endpoints
const listDocuments = handle(async (req, res) => {
  const data = await billingService.listPolicyDocuments(req.user, req.query.user_id);
  res.status(200).json({ success: true, message: "Policy documents fetched successfully", data });
});

const uploadDocument = handle(async (req, res) => {
  const { fields, uploadedFile } = req.is("multipart/form-data") ? await parseMultipart(req) : { fields: req.body || {}, uploadedFile: null };
  const data = await billingService.uploadPolicyDocument(req.user, fields, uploadedFile);
  res.status(201).json({ success: true, message: "Policy document uploaded successfully", data });
});

const viewDocument = handle(async (req, res) => {
  const result = await billingService.getPolicyDocumentForView(req.user, req.params.id, req.query.user_id);
  if (result.isLocalUpload && req.query.format !== "json") {
    res.setHeader("Content-Type", result.document.mime_type || "application/pdf");
    res.setHeader("Content-Disposition", `${req.query.download === "true" ? "attachment" : "inline"}; filename="${result.document.file_name}"`);
    return res.sendFile(result.resolvedPath);
  }
  return res.status(200).json({ success: true, message: "Policy document fetched successfully", data: result.document });
});

const shareDocument = handle(async (req, res) => {
  const data = await billingService.sharePolicyDocument(req.user, req.params.id, req.body || {});
  res.status(200).json({ success: true, message: "Policy document shared successfully", data });
});

const deleteDocument = handle(async (req, res) => {
  const data = await billingService.deletePolicyDocument(req.user, req.params.id, req.query.user_id);
  res.status(200).json({ success: true, message: "Policy document deleted successfully", data });
});

// Payment History & Receipt endpoints
const listPayments = handle(async (req, res) => {
  const data = await billingService.listPayments(req.user, { type: req.query.type, status: req.query.status, user_id: req.query.user_id });
  res.status(200).json({ success: true, message: data.payments.length ? "Payment history fetched successfully" : data.empty_message, data });
});

const createPayment = handle(async (req, res) => {
  const data = await billingService.createPayment(req.user, req.body);
  res.status(201).json({ success: true, message: "Payment recorded successfully", data });
});

const getPaymentReceipt = handle(async (req, res) => {
  const data = await billingService.getPaymentReceipt(req.user, req.params.id, req.query.user_id);
  res.status(200).json({ success: true, message: "Payment receipt fetched successfully", data });
});

// Invoice & Page 2 Details / Download / Print endpoints
const listInvoices = handle(async (req, res) => {
  const data = await billingService.listInvoices(req.user, req.query.user_id);
  res.status(200).json({ success: true, message: data.invoices.length ? "Billing records fetched successfully" : data.empty_message, data });
});

const createInvoice = handle(async (req, res) => {
  const data = await billingService.createInvoice(req.user, req.body);
  res.status(201).json({ success: true, message: "Invoice created successfully", data });
});

const getInvoiceDetails = handle(async (req, res) => {
  const data = await billingService.getInvoiceDetails(req.user, req.params.id, req.query.user_id);
  res.status(200).json({ success: true, message: "Invoice details fetched successfully", data });
});

const updateInvoiceStatus = handle(async (req, res) => {
  const data = await billingService.updateInvoiceStatus(req.user, req.params.id, req.body);
  res.status(200).json({ success: true, message: "Invoice status updated successfully", data });
});

// Shared helper to send Invoice PDF (attachment for download, inline for print)
const sendInvoicePdf = (disposition) =>
  handle(async (req, res) => {
    const { details, pdfBuffer, fileName } = await billingService.getInvoiceDownload(req.user, req.params.id, req.query.user_id);
    if (req.query.format === "json") return res.status(200).json({ success: true, message: "Invoice PDF data fetched successfully", data: details });
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `${disposition}; filename="${fileName}"`);
    return res.status(200).send(pdfBuffer);
  });

const downloadInvoice = sendInvoicePdf("attachment");
const printInvoice = sendInvoicePdf("inline");

module.exports = {
  getOverview,
  getInsurance,
  createOrUpdateInsurance,
  updateInsurance,
  removeInsurance,
  listDocuments,
  uploadDocument,
  viewDocument,
  shareDocument,
  deleteDocument,
  listPayments,
  createPayment,
  getPaymentReceipt,
  listInvoices,
  createInvoice,
  getInvoiceDetails,
  updateInvoiceStatus,
  downloadInvoice,
  printInvoice,
};
