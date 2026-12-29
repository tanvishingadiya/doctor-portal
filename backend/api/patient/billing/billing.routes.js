// Express routes for Insurance & Billing (/api/billing)
const express = require("express");
const router = express.Router();

const ctrl = require("./billing.controller");
const { authenticate } = require("../../../middleware/auth.middleware");
const v = require("./billing.validator");

// Protect all billing & insurance endpoints using existing JWT auth middleware
router.use(authenticate);

// Page 1 & Page 3: Combined Insurance & Billing overview (populated or empty state)
router.get("/", ctrl.getOverview);
router.get("/overview", ctrl.getOverview);

// Insurance Overview (Add, View, Update, Remove Insurance)
router.get("/insurance", ctrl.getInsurance);
router.post("/insurance", v.createInsuranceValidator, v.validateRequest, ctrl.createOrUpdateInsurance);
router.put("/insurance", v.updateInsuranceValidator, v.validateRequest, ctrl.updateInsurance);
router.put("/insurance/:id", v.updateInsuranceValidator, v.validateRequest, ctrl.updateInsurance);
router.delete("/insurance", ctrl.removeInsurance);
router.delete("/insurance/:id", ctrl.removeInsurance);

// Policy Document Actions (List, Upload, View, Share, Delete)
router.get("/insurance/documents", ctrl.listDocuments);
router.post("/insurance/documents", v.uploadDocumentJsonValidator, ctrl.uploadDocument);
router.get("/insurance/documents/:id/view", v.documentIdParamValidator, v.validateRequest, ctrl.viewDocument);
router.get("/insurance/documents/:id", v.documentIdParamValidator, v.validateRequest, ctrl.viewDocument);
router.post("/insurance/documents/:id/share", v.shareDocumentValidator, v.validateRequest, ctrl.shareDocument);
router.delete("/insurance/documents/:id", v.documentIdParamValidator, v.validateRequest, ctrl.deleteDocument);

// Payment History & View Receipt (filter with ?type=all|consultation|subscription)
router.get("/payments", v.listPaymentsValidator, v.validateRequest, ctrl.listPayments);
router.post("/payments", v.createPaymentValidator, v.validateRequest, ctrl.createPayment);
router.get("/payments/:id/receipt", v.paymentIdParamValidator, v.validateRequest, ctrl.getPaymentReceipt);

// Billing Records (Page 1) & Invoice Details / Download / Print (Page 2)
router.get("/invoices", ctrl.listInvoices);
router.post("/invoices", v.createInvoiceValidator, v.validateRequest, ctrl.createInvoice);
router.get("/invoices/:id", ctrl.getInvoiceDetails);
router.patch("/invoices/:id/status", v.updateInvoiceStatusValidator, v.validateRequest, ctrl.updateInvoiceStatus);
router.get("/invoices/:id/download", ctrl.downloadInvoice);
router.get("/invoices/:id/print", ctrl.printInvoice);

module.exports = router;
