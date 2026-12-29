const express = require("express");
const { authenticate, authorizeRoles } = require("../../../middleware/auth.middleware");
const { listInvoices, getInvoice, getSummary, document, changeStatus } = require("./billing.controller");
const { listValidator, invoiceValidator, validate } = require("./billing.validator");

const router = express.Router();
router.use(authenticate, authorizeRoles("Doctor"));
router.get("/summary", getSummary);
router.get("/invoices", listValidator, validate, listInvoices);
router.get("/invoices/:invoiceNumber", invoiceValidator, validate, getInvoice);

router.get("/invoices/:invoiceNumber/pdf", invoiceValidator, validate, document);
router.post("/invoices/:invoiceNumber/send", invoiceValidator, validate, document);
router.post("/invoices/:invoiceNumber/:action", invoiceValidator, validate, (req, res, next) => {
  if (!["paid", "reopen"].includes(req.params.action)) return res.sendStatus(404);
  return changeStatus(req, res, next);
});

module.exports = router;
