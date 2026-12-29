const { matchedData } = require("express-validator");
const billingService = require("./billing.service");

const listInvoices = async (req, res, next) => {
  try {
    const { page = 1, limit = 25, ...filters } = matchedData(req, { locations: ["query"] });
    const result = await billingService.listInvoices(req.user.id, { page, limit, ...filters });
    return res.json({ success: true, ...result });
  } catch (error) {
    return next(error);
  }
};

const getInvoice = async (req, res, next) => {
  try {
    const { invoiceNumber } = matchedData(req, { locations: ["params"] });
    const invoice = await billingService.getInvoice(req.user.id, invoiceNumber);
    if (!invoice) return res.status(404).json({ success: false, message: "Invoice not found" });
    return res.json({ success: true, data: invoice });
  } catch (error) {
    return next(error);
  }
};

const getSummary = async (req, res, next) => {
  try {
    return res.json({ success: true, data: await billingService.getSummary(req.user.id) });
  } catch (error) {
    return next(error);
  }
};

module.exports = { listInvoices, getInvoice, getSummary };

const { invoicePdf, displayNumber } = require("./invoicePdf");
const email = require("../../../services/email.service");
const { isEmail } = require("validator");

module.exports.document = async (req, res, next) => {
  try {
    const row = await billingService.getInvoice(req.user.id, req.params.invoiceNumber);
    if (!row) return res.status(404).json({ message: "Invoice not found" });
    const number = displayNumber(row.invoice_number);
    const pdf = await invoicePdf(row);
    if (req.method === "POST") {
      if (!row.patient_email || !isEmail(row.patient_email)) {
        return res.status(422).json({ message: "No valid patient email address on file." });
      }
      if (!await email.sendInvoiceEmail(row.patient_email, number, pdf)) {
        return res.status(502).json({ message: "Email could not be sent. Check the mail service or share the PDF manually." });
      }
      return res.json({ success: true });
    }
    res.set("Cache-Control", "private, no-store");
    return res.attachment("Invoice-" + number + ".pdf").send(pdf);
  } catch (error) { next(error); }
};

module.exports.changeStatus = async (req, res, next) => {
  try {
    const paid = req.params.action === "paid";
    if (!await billingService.changeStatus(req.user.id, req.params.invoiceNumber, paid)) {
      return res.status(409).json({ message: "Invoice unavailable or status has changed. Refresh the invoice list." });
    }
    return res.json({ success: true });
  } catch (error) { next(error); }
};
