const { query, param, validationResult, matchedData, body } = require("express-validator");

const idRules = ["patientId", "prescriptionId", "medicationId", "labOrderId"].map((field) =>
  param(field).optional().matches(/^(?:PAT-)?0*[1-9]\d*$/i).withMessage(`Invalid ${field}`)
);

const validate = (rules, locations = ["body"]) => [...rules, (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({
    success: false,
    message: "Validation failed",
    errors: errors.array({ onlyFirstError: true }).map(({ path, msg }) => ({ field: path, message: msg })),
  });
  req.prescriptionInput = matchedData(req, { locations });
  return next();
}];

const patientList = validate([
  query("search").optional().trim().isLength({ max: 100 }),
  query("allergy").optional().isIn(["all", "allergies", "none"]),
  query("page").optional().isInt({ min: 1, max: 100000 }).toInt(),
  query("page_size").optional().isInt({ min: 1, max: 100 }).toInt(),
], ["query"]);

const diagnosis = validate([
  body("diagnosis").isString().bail().trim().isLength({ min: 3, max: 200 }),
  body("treatment_plan").optional({ values: "falsy" }).isString().bail().trim().isLength({ max: 500 }),
  body("clinical_notes").optional({ values: "falsy" }).isString().bail().trim().isLength({ max: 1000 }),
  body("appointment_id").optional({ values: "falsy" }).matches(/^(?:APT-)?0*[1-9]\d*$/i),
]);

const diagnosisPatch = validate([
  body("diagnosis").optional().isString().bail().trim().isLength({ min: 3, max: 200 }),
  body("treatment_plan").optional({ values: "null" }).isString().bail().trim().isLength({ max: 500 }),
  body("clinical_notes").optional({ values: "null" }).isString().bail().trim().isLength({ max: 1000 }),
]);

const medication = validate([
  body("name").isString().bail().trim().isLength({ min: 2, max: 60 }),
  body("dosage").isString().bail().trim().isLength({ min: 1, max: 40 }),
  body("frequency").isString().bail().trim().isLength({ min: 3, max: 40 }),
  body("duration").isString().bail().trim().isLength({ min: 1, max: 30 }),
  body("route").isString().bail().trim().isLength({ min: 1, max: 30 }),
  body("instructions").optional({ values: "falsy" }).isString().bail().trim().isLength({ max: 200 }),
]);

const labOrder = validate([
  body("test").isString().bail().trim().isLength({ min: 3, max: 80 }),
  body("lab_partner").isString().bail().trim().isLength({ min: 3, max: 60 }),
  body("instructions").optional({ values: "falsy" }).isString().bail().trim().isLength({ max: 200 }),
  body("priority").isIn(["Routine", "Urgent"]),
  body("category").optional().isIn(["Lab", "Imaging", "Other"]),
  body("prescription_id").optional({ values: "falsy" }).matches(/^(?:RX-)?0*[1-9]\d*$/i),
  body("appointment_id").optional({ values: "falsy" }).matches(/^(?:APT-)?0*[1-9]\d*$/i),
]);

const labStatus = validate([
  body("status").isIn(["sample_scheduled", "sample_collected", "processing", "report_ready", "delivered", "cancelled"]),
  body("note").optional({ values: "falsy" }).isString().bail().trim().isLength({ max: 500 }),
  body("result").optional({ values: "falsy" }).isString().bail().trim().isLength({ max: 32 }),
]);

module.exports = { validate, idRules, patientList, diagnosis, diagnosisPatch, medication, labOrder, labStatus };
