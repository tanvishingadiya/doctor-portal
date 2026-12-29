const express = require("express");
const db = require("../../../knex_db/db");
const { patientIdValidator, validate } = require("./patient.validator");
const { param } = require("express-validator");
const router = express.Router({ mergeParams: true });

router.use(patientIdValidator, validate, async (req, res, next) => {
  try {
    const patient = await db("patient")
      .join("doctor", "doctor.doc_id", "patient.assigned_doctor_id")
      .join("users", "users.id", "patient.user_id")
      .where({ "patient.patient_id": req.params.patientId, "doctor.user_id": req.user.id, "users.is_deleted": false })
      .first("patient.patient_id");
    if (!patient) return res.status(404).json({ message: "Patient unavailable." });
    req.owner = { patient_id: patient.patient_id, provider_id: req.user.id };
    res.set("Cache-Control", "private, no-store");
    next();
  } catch (err) { next(err); }
});

const reports = req => db("doctor_patient_reports").where(req.owner);
router.get("/", async (req, res, next) => {
  try {
    const data = await reports(req).join("users", "users.id", "provider_id")
      .select("doctor_patient_reports.id", "doctor_patient_reports.name", "mime", "uploaded_at",
        db.raw("concat_ws(' ', users.first_name, users.last_name) as provider"))
      .orderBy("doctor_patient_reports.id", "desc");
    res.json({ data });
  } catch (err) { next(err); }
});

const formats = [
  [/\.pdf$/i, "application/pdf", Buffer.from("%PDF-")],
  [/\.png$/i, "image/png", Buffer.from("89504e470d0a1a0a", "hex")],
  [/\.jpe?g$/i, "image/jpeg", Buffer.from("ffd8ff", "hex")],
];
router.post("/", express.raw({ type: "application/octet-stream", limit: "10mb", inflate: false }), async (req, res, next) => {
  try {
    const name = decodeURIComponent(req.get("X-Report-Name") || "");
    const content = req.body;
    if (!name || name.length > 255 || /[\\/\x00-\x1f]/.test(name) || !Buffer.isBuffer(content)) {
      return res.status(400).json({ message: "Invalid report file." });
    }
    const format = formats.find(([ext, , sig]) => ext.test(name) && content.subarray(0, sig.length).equals(sig));
    if (!format) return res.status(400).json({ message: "Choose a valid PDF, JPG or PNG." });
    const [row] = await db("doctor_patient_reports").insert({ ...req.owner, name, content, mime: format[1] }).returning("id");
    res.status(201).json({ data: row });
  } catch (err) {
    if (err instanceof URIError) return res.sendStatus(400);
    next(err);
  }
});

router.route("/:reportId").all(param("reportId").isInt({ min: 1, max: 2147483647 }), validate)
  .get(async (req, res, next) => {
    try {
      const row = await reports(req).where("id", req.params.reportId).first("mime", "content");
      if (!row) return res.sendStatus(404);
      res.set("X-Content-Type-Options", "nosniff").type(row.mime).send(row.content);
    } catch (err) { next(err); }
  })
  .delete(async (req, res, next) => {
    try {
      const count = await reports(req).where("id", req.params.reportId).del();
      res.sendStatus(count ? 204 : 404);
    } catch (err) { next(err); }
  });

module.exports = router;
