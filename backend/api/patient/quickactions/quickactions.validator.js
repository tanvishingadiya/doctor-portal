// -------------------------------------------------------- Send Validation Error -------------------------------------------------------- //

const sendValidationError = (res, message) => {
    return res.status(400).json({
        success: false,
        message: message
    });
};


// -------------------------------------------------------- Validate Measurement Type Parameter -------------------------------------------------------- //

const measurementTypeValidator = (req, res, next) => {

    const { type } = req.params;

    if (
        typeof type !== "string" ||
        !/^[a-z][a-z0-9_]{0,99}$/.test(type)
    ) {
        return sendValidationError(
            res,
            "Invalid measurement type"
        );
    }

    req.measurementType = type;

    next();
};


// -------------------------------------------------------- Validate Measurement Date -------------------------------------------------------- //

const isValidDate = (value) => {

    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    if (value.startsWith("0000")) {
        return false;
    }

    const date = new Date(`${value}T00:00:00.000Z`);

    if (Number.isNaN(date.getTime())) {
        return false;
    }

    return date.toISOString().slice(0, 10) === value;
};


// -------------------------------------------------------- Validate Numeric Input -------------------------------------------------------- //

const isNumericInput = (value) => {

    if (
        typeof value !== "number" &&
        typeof value !== "string"
    ) {
        return false;
    }

    const rawValue = String(value).trim();

    return (
        /^-?\d+(\.\d{1,3})?$/.test(rawValue) &&
        Number.isFinite(Number(rawValue))
    );
};


// -------------------------------------------------------- Add Measurement Validator -------------------------------------------------------- //

const addMeasurementValidator = (req, res, next) => {

    // Validate Request Body
    if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body)
    ) {
        return sendValidationError(
            res,
            "Invalid request body"
        );
    }

    const {
        measurement_type,
        unit,
        value,
        secondary_value,
        measurement_date,
        notes
    } = req.body;

    // Validate Measurement Type
    if (
        typeof measurement_type !== "string" ||
        !/^[a-z][a-z0-9_]{0,99}$/.test(measurement_type.trim())
    ) {
        return sendValidationError(
            res,
            "Valid measurement type is required"
        );
    }

    // Validate Unit
    if (
        typeof unit !== "string" ||
        !unit.trim() ||
        unit.trim().length > 30
    ) {
        return sendValidationError(
            res,
            "Valid measurement unit is required"
        );
    }

    // Validate Primary Value
    if (!isNumericInput(value)) {
        return sendValidationError(
            res,
            "Value must be numeric with maximum 3 decimal places"
        );
    }

    // Validate Secondary Value
    if (
        secondary_value !== undefined &&
        secondary_value !== null &&
        secondary_value !== "" &&
        !isNumericInput(secondary_value)
    ) {
        return sendValidationError(
            res,
            "Secondary value must be numeric with maximum 3 decimal places"
        );
    }

    // Validate Measurement Date
    if (!isValidDate(measurement_date)) {
        return sendValidationError(
            res,
            "Measurement date must be a valid YYYY-MM-DD date"
        );
    }

    // Get Current Date In Indian Timezone
    const today = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());

    // Reject Future Measurement Date
    if (measurement_date > today) {
        return sendValidationError(
            res,
            "Measurement date cannot be in the future"
        );
    }

    // Validate Notes
    if (notes !== undefined && notes !== null) {

        if (typeof notes !== "string") {
            return sendValidationError(
                res,
                "Notes must be a string"
            );
        }

        if (notes.trim().length > 5000) {
            return sendValidationError(
                res,
                "Notes cannot exceed 5000 characters"
            );
        }
    }

    // Prepare Validated Measurement Data
    req.measurementData = {
        measurement_type: measurement_type.trim(),
        unit: unit.trim(),
        value: Number(value),
        secondary_value:
            secondary_value === undefined ||
            secondary_value === null ||
            secondary_value === ""
                ? null
                : Number(secondary_value),
        measurement_date: measurement_date,
        notes: notes?.trim() || null
    };

    next();
};


// -------------------------------------------------------- Module Exports -------------------------------------------------------- //

module.exports = {
    measurementTypeValidator,
    addMeasurementValidator
};