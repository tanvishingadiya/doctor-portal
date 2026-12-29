// -------------------------------------------------------- All Imports -------------------------------------------------------- //

const quickActionsService = require("./quickactions.service");


// -------------------------------------------------------- Send Success Response -------------------------------------------------------- //

const sendSuccess = (res, message, data, statusCode = 200) => {
    return res.status(statusCode).json({
        success: true,
        message: message,
        data: data
    });
};


// -------------------------------------------------------- Send Error Response -------------------------------------------------------- //

const sendError = (res, error) => {

    const statusCode = error.statusCode;

    if (
        Number.isInteger(statusCode) &&
        statusCode >= 400 &&
        statusCode < 500
    ) {
        return res.status(statusCode).json({
            success: false,
            message: error.message
        });
    }

    // Log Error Without Sensitive Patient Data
    console.error("Quick Actions Error:", {
        name: error.name,
        code: error.code || "INTERNAL_ERROR"
    });

    return res.status(500).json({
        success: false,
        message: "Internal server error"
    });
};


// -------------------------------------------------------- Handle Controller Request -------------------------------------------------------- //

const handle = (handler) => {
    return async (req, res, next) => {

        res.setHeader("Cache-Control", "no-store");

        try {
            return await handler(req, res);

        } catch (error) {

            if (res.headersSent) {
                return next(error);
            }

            return sendError(res, error);
        }
    };
};


// -------------------------------------------------------- Get Measurement Types -------------------------------------------------------- //

const getMeasurementTypes = handle(async (req, res) => {

    const measurementTypes =
        await quickActionsService.getMeasurementTypes();

    return sendSuccess(
        res,
        "Measurement types fetched successfully",
        measurementTypes
    );
});


// -------------------------------------------------------- Get Measurement Units -------------------------------------------------------- //

const getMeasurementUnits = handle(async (req, res) => {

    const measurementUnits =
        await quickActionsService.getMeasurementUnits(
            req.measurementType
        );

    return sendSuccess(
        res,
        "Measurement units fetched successfully",
        measurementUnits
    );
});


// -------------------------------------------------------- Add Patient Measurement -------------------------------------------------------- //

const addMeasurement = handle(async (req, res) => {

    const measurement =
        await quickActionsService.addMeasurement(
            req.user.id,
            req.measurementData
        );

    return sendSuccess(
        res,
        "Measurement added successfully",
        measurement,
        201
    );
});


// -------------------------------------------------------- Module Exports -------------------------------------------------------- //

module.exports = {
    getMeasurementTypes,
    getMeasurementUnits,
    addMeasurement
};