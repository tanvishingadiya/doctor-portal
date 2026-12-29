const doctorModel = require("./doctor.model");

// Convert text into proper capitalization
const capitalize = (value) => {
  if (!value) {
    return null;
  }

  const text = value.trim().toLowerCase();

  if (!text) {
    return null;
  }

  return text.charAt(0).toUpperCase() + text.slice(1);
};


// 1. Get all doctors with search and filters
const getDoctors = async (query = {}) => {

  const filters = {

    // Search filter
    search: query.search?.trim() || "",

    // Availability filter
    availability:
      query.availability?.trim().toLowerCase() || null,

    // Location filter
    location: query.location?.trim() || null,

    // Specialty filter
    specialty: query.specialty?.trim() || null,

    // Language filter
    language: capitalize(query.language),

    // Consultation type filter
    consultation: capitalize(query.consultation),

    // Minimum consultation fee
    minFee: query.minFee != null
      ? Number(query.minFee)
      : null,

    // Maximum consultation fee
    maxFee: query.maxFee != null
      ? Number(query.maxFee)
      : null,

    // Minimum rating
    rating: query.rating != null
      ? Number(query.rating)
      : null
  };

  // Fetch doctors from model
  const doctors = await doctorModel.getDoctors(filters);

  return doctors;
};


// 2. Get complete details of a specific doctor
const getDoctorById = async (doctorId) => {

  const doctor = await doctorModel.getDoctorById(
    Number(doctorId)
  );

  // Check whether doctor exists
  if (!doctor) {

    const error = new Error("Doctor not found");

    error.status = 404;

    throw error;
  }

  return doctor;
};


// Export service functions
module.exports = {
  getDoctors,
  getDoctorById
};