const fs = require("fs");
const service = require("./prescription.service");
const upload = require("./prescription.upload");

const handle = (action, status = 200) => async (req, res, next) => {
  try {
    const data = await action(req);
    return res.status(status).json({ success: true, data });
  } catch (error) {
    return next(error);
  }
};

const listPatients = handle((req) => service.listPatients(req.user, req.prescriptionInput));
const getPatient = handle((req) => service.getPatient(req.user, req.params.patientId));
const listPrescriptions = handle((req) => service.listPrescriptions(req.user, req.params.patientId));
const createPrescription = handle((req) => service.createPrescription(req.user, req.params.patientId, req.prescriptionInput), 201);
const saveCurrentPrescription = handle((req) => service.saveCurrentPrescription(req.user, req.params.patientId, req.prescriptionInput));
const updatePrescription = handle((req) => service.updatePrescription(req.user, req.params.prescriptionId, req.prescriptionInput));
const getMedications = handle((req) => service.getMedications(req.user, req.params.patientId));
const addMedication = handle((req) => service.addMedication(req.user, req.params.prescriptionId, req.prescriptionInput), 201);
const addPatientMedication = handle((req) => service.addMedicationForPatient(req.user, req.params.patientId, req.prescriptionInput), 201);
const removeMedication = handle((req) => service.removeMedication(req.user, req.params.prescriptionId, req.params.medicationId));
const removePatientMedication = handle((req) => service.removePatientMedication(req.user, req.params.patientId, req.params.medicationId));
const getSafety = handle((req) => service.getSafety(req.user, req.params.patientId, req.query.medication || ""));
const getLabOrders = handle((req) => service.getLabOrders(req.user, req.params.patientId));
const createLabOrder = handle((req) => service.createLabOrder(req.user, req.params.patientId, req.prescriptionInput), 201);
const getLabOrder = handle((req) => service.getLabOrder(req.user, req.params.labOrderId));
const getLabTracking = handle(async (req) => (await service.getLabOrder(req.user, req.params.labOrderId)).tracking);
const updateLabStatus = handle((req) => service.updateLabStatus(req.user, req.params.labOrderId, req.prescriptionInput));

const uploadLabReport = async (req, res, next) => {
  try {
    const existing = await service.getLabOrder(req.user, req.params.labOrderId);
    const data = await service.uploadLabReport(req.user, req.params.labOrderId, req.file);
    if (existing.report_storage_key && existing.report_storage_key !== data.report_storage_key) {
      await upload.removeReport(existing.report_storage_key);
    }
    return res.status(201).json({ success: true, data });
  } catch (error) {
    await fs.promises.unlink(req.file.path).catch(() => {});
    return next(error);
  }
};

const downloadLabReport = async (req, res, next) => {
  try {
    const order = await service.getLabOrder(req.user, req.params.labOrderId);
    if (!order.report_storage_key) return res.status(404).json({ success: false, message: "Lab report is not available" });
    return res.download(upload.resolveReport(order.report_storage_key), order.report_file_name || "lab-report.pdf", (error) => {
      if (error && !res.headersSent) next(error);
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { listPatients, getPatient, listPrescriptions, createPrescription, saveCurrentPrescription, updatePrescription, getMedications, addMedication, addPatientMedication, removeMedication, removePatientMedication, getSafety, getLabOrders, createLabOrder, getLabOrder, getLabTracking, updateLabStatus, uploadLabReport, downloadLabReport };
