const doctorService = require("./doctor.service");

// 1. Get all doctors with search and filters
const getDoctors = async (req, res, next) => {
  try {

    // Pass query parameters to service
    const doctors = await doctorService.getDoctors(
      req.query
    );

    // Return successful response
    return res.status(200).json({
      success: true,
      message: "Doctors retrieved successfully",
      count: doctors.length,
      data: doctors
    });

  } catch (error) {

    // Forward error to central error handler
    error.status = error.statusCode || error.status || 500;

    return next(error);
  }
};

// 2. Get complete doctor details by ID
const getDoctorById = async (req, res, next) => {
  try {

    // Get doctor ID from URL
    const doctorId = req.params.id;

    // Call service function
    const doctor = await doctorService.getDoctorById(
      doctorId
    );

    // Return successful response
    return res.status(200).json({
      success: true,
      message: "Doctor details retrieved successfully",
      data: doctor
    });

  } catch (error) {

    // Forward error to central error handler
    error.status = error.statusCode || error.status || 500;

    return next(error);
  }
};

// Export controller functions
module.exports = {
  getDoctors,
  getDoctorById
};