const express = require("express");

const router = express.Router();

// Import doctor controller
const doctorController = require("./doctor.controller");

// Import existing authentication middleware
const {
  authenticate,
  authorizeRoles
} = require("../../../middleware/auth.middleware");

// Import doctor validators
const {
  getDoctorsValidator,
  getDoctorByIdValidator,
  validateRequest
} = require("./doctor.validator");

// API 1: Get all doctors with search and filters
router.get(
  "/",
  authenticate,
  authorizeRoles("Patient"),
  getDoctorsValidator,
  validateRequest,
  doctorController.getDoctors
);

// API 2: Get complete doctor details by ID
router.get(
  "/:id",
  authenticate,
  authorizeRoles("Patient"),
  getDoctorByIdValidator,
  validateRequest,
  doctorController.getDoctorById
);

// Export router
module.exports = router;