// -------------------------------------------------------- All Imports -------------------------------------------------------- //
const express = require("express");

const controller = require("./records.controller");

const {
  authenticate,
  authorizeRoles
} = require("../../../middleware/auth.middleware");

const {
  uploadFile
} = require("./records.upload");

const {
  idValidator,
  paginationValidator,
  categoryValidator,
  rescheduleValidator,
  reportUploadValidator,
  attachmentUploadValidator
} = require("./records.validator");


// -------------------------------------------------------- Router Initialization -------------------------------------------------------- //

const router = express.Router();


// -------------------------------------------------------- Cache Control -------------------------------------------------------- //

// Prevent caching of private patient information.
router.use((req, res, next) => {

  res.set("Cache-Control", "private, no-store");

  next();

});


// -------------------------------------------------------- Authentication and Authorization -------------------------------------------------------- //

// Allow only authenticated patients to access Records APIs.
router.use(

  authenticate,

  authorizeRoles("Patient")

);


// -------------------------------------------------------- Records Summary -------------------------------------------------------- //

// 1. Get the patient's records dashboard summary.
router.get(

  "/summary",

  controller.summary

);


// -------------------------------------------------------- Consultations -------------------------------------------------------- //

// 2. Get consultation history.
router.get(

  "/consultations",

  paginationValidator,

  controller.list(
    "consultations",
    "Consultations fetched successfully"
  )

);


// 3. Get consultation details.
router.get(

  "/consultations/:id",

  idValidator,

  controller.detail(
    "consultations",
    "Consultation details fetched successfully"
  )

);


// 4. Download the encrypted consultation document.
router.get(

  "/consultations/:id/download",

  idValidator,

  controller.file("consultations")

);


// -------------------------------------------------------- Prescriptions -------------------------------------------------------- //

// 5. Get prescription history.
router.get(

  "/prescriptions",

  paginationValidator,

  controller.list(
    "prescriptions",
    "Prescriptions fetched successfully"
  )

);


// 6. Get prescription details.
router.get(

  "/prescriptions/:id",

  idValidator,

  controller.detail(
    "prescriptions",
    "Prescription details fetched successfully"
  )

);


// 7. Download or print the prescription document.
router.get(

  "/prescriptions/:id/download",

  idValidator,

  controller.file("prescriptions")

);


// -------------------------------------------------------- Lab Orders -------------------------------------------------------- //

// 8. Get the patient's lab orders.
router.get(

  "/lab-orders",

  paginationValidator,

  controller.list(
    "labOrders",
    "Lab orders fetched successfully"
  )

);


// 9. Get lab order details.
router.get(

  "/lab-orders/:id",

  idValidator,

  controller.detail(
    "labOrders",
    "Lab order details fetched successfully"
  )

);


// 10. Get lab order tracking information.
router.get(

  "/lab-orders/:id/tracking",

  idValidator,

  controller.tracking

);


// 11. Download the lab report.
router.get(

  "/lab-orders/:id/download",

  idValidator,

  controller.file("labOrders")

);


// 12. Reschedule an eligible lab order.
router.patch(

  "/lab-orders/:id/reschedule",

  idValidator,

  rescheduleValidator,

  controller.reschedule

);


// -------------------------------------------------------- Medical Reports -------------------------------------------------------- //

// 13. Get the patient's medical reports.
router.get(

  "/reports",

  paginationValidator,

  controller.list(
    "reports",
    "Medical reports fetched successfully"
  )

);


// 14. Upload a medical report using encrypted local storage.
router.post(

  "/reports",

  uploadFile,

  reportUploadValidator,

  controller.uploadReport

);


// 15. Preview a decrypted medical report.
router.get(

  "/reports/:id/preview",

  idValidator,

  controller.file("reports", true)

);


// 16. Download a decrypted medical report.
router.get(

  "/reports/:id/download",

  idValidator,

  controller.file("reports")

);


// 17. Soft delete a medical report.
router.delete(

  "/reports/:id",

  idValidator,

  controller.deleteReport

);


// -------------------------------------------------------- Payments -------------------------------------------------------- //

// 18. Get the patient's payment history.
router.get(

  "/payments",

  paginationValidator,

  controller.list(
    "payments",
    "Payments fetched successfully"
  )

);


// 19. Preview the payment invoice.
router.get(

  "/payments/:id/preview",

  idValidator,

  controller.file("payments", true)

);


// 20. Download the payment invoice.
router.get(

  "/payments/:id/download",

  idValidator,

  controller.file("payments")

);


// -------------------------------------------------------- Medical History -------------------------------------------------------- //

// 21. Get the patient's medical history by category.
router.get(

  "/medical-history",

  paginationValidator,

  categoryValidator,

  controller.medicalHistory

);


// -------------------------------------------------------- Medical History Attachments -------------------------------------------------------- //

// 22. Upload a medical history attachment using encrypted local storage.
router.post(

  "/medical-history/attachments",

  uploadFile,

  attachmentUploadValidator,

  controller.uploadAttachment

);


// 23. Preview a decrypted medical history attachment.
router.get(

  "/medical-history/attachments/:id/preview",

  idValidator,

  controller.file("attachments", true)

);


// 24. Download a decrypted medical history attachment.
router.get(

  "/medical-history/attachments/:id/download",

  idValidator,

  controller.file("attachments")

);


// 25. Soft delete a medical history attachment.
router.delete(

  "/medical-history/attachments/:id",

  idValidator,

  controller.deleteAttachment

);


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

// Export Records routes for central API registration.
module.exports = router;