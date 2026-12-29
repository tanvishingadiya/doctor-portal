// -------------------------------------------------------- All Imports -------------------------------------------------------- //

const quickActionsModel = require("./quickactions.model");


// -------------------------------------------------------- Measurement Types And Units -------------------------------------------------------- //

const MEASUREMENT_TYPES = [
    {
        type: "blood_pressure",
        name: "Blood Pressure",
        units: ["mmHg"],
        value_type: "dual"
    },
    {
        type: "blood_glucose",
        name: "Blood Glucose",
        units: ["mg/dL", "mmol/L"],
        value_type: "single"
    },
    {
        type: "heart_rate",
        name: "Heart Rate",
        units: ["bpm"],
        value_type: "single"
    },
    {
        type: "body_temperature",
        name: "Body Temperature",
        units: ["°C", "°F"],
        value_type: "single"
    },
    {
        type: "oxygen_saturation",
        name: "Oxygen Saturation (SpO2)",
        units: ["%"],
        value_type: "single"
    },
    {
        type: "weight",
        name: "Weight",
        units: ["kg", "lb"],
        value_type: "single"
    },
    {
        type: "height",
        name: "Height",
        units: ["cm", "m", "in"],
        value_type: "single"
    },
    {
        type: "respiratory_rate",
        name: "Respiratory Rate",
        units: ["breaths/min"],
        value_type: "single"
    }
];


// -------------------------------------------------------- Create Error -------------------------------------------------------- //

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};


// -------------------------------------------------------- Get Patient -------------------------------------------------------- //

const getPatient = async (user_id) => {
    const patient = await quickActionsModel.findPatientByUserId(user_id);

    if (!patient) {
        throw createError("Patient profile not found", 403);
    }

    return patient;
};


// -------------------------------------------------------- Find Measurement Type -------------------------------------------------------- //

const findMeasurementType = (type) => {
    const measurementType = MEASUREMENT_TYPES.find(
        (item) => item.type === type
    );

    if (!measurementType) {
        throw createError("Invalid measurement type", 400);
    }

    return measurementType;
};


// -------------------------------------------------------- Get Measurement Types -------------------------------------------------------- //

const getMeasurementTypes = async () => {
    return MEASUREMENT_TYPES.map((item) => ({
        type: item.type,
        name: item.name,
        value_type: item.value_type
    }));
};


// -------------------------------------------------------- Get Measurement Units -------------------------------------------------------- //

const getMeasurementUnits = async (type) => {
    const measurementType = findMeasurementType(type);

    return {
        measurement_type: measurementType.type,
        name: measurementType.name,
        units: [...measurementType.units],
        value_type: measurementType.value_type
    };
};


// -------------------------------------------------------- Validate Numeric Value -------------------------------------------------------- //

const validateNumericValue = (value, fieldName) => {

    if (
        typeof value !== "number" &&
        typeof value !== "string"
    ) {
        throw createError(`${fieldName} must be numeric`, 400);
    }

    const rawValue = String(value).trim();

    if (!/^-?\d+(\.\d{1,3})?$/.test(rawValue)) {
        throw createError(
            `${fieldName} must be numeric with maximum 3 decimal places`,
            400
        );
    }

    const numericValue = Number(rawValue);

    if (
        !Number.isFinite(numericValue) ||
        Math.abs(numericValue) > 9999999.999
    ) {
        throw createError(`${fieldName} is out of range`, 400);
    }

    return numericValue;
};


// -------------------------------------------------------- Add Measurement -------------------------------------------------------- //

const addMeasurement = async (user_id, data) => {

    // Verify Patient
    const patient = await getPatient(user_id);

    // Verify Measurement Type
    const measurementType = findMeasurementType(
        data.measurement_type
    );

    // Verify Measurement Unit
    if (!measurementType.units.includes(data.unit)) {
        throw createError(
            "Invalid unit for selected measurement type",
            400
        );
    }

    // Validate Primary Value
    const value = validateNumericValue(data.value, "Value");

    let secondaryValue = null;

    // Validate Dual Value Measurement
    if (measurementType.value_type === "dual") {

        if (
            data.secondary_value === undefined ||
            data.secondary_value === null ||
            data.secondary_value === ""
        ) {
            throw createError(
                "Secondary value is required for blood pressure",
                400
            );
        }

        secondaryValue = validateNumericValue(
            data.secondary_value,
            "Secondary value"
        );

        if (value <= 0 || secondaryValue <= 0) {
            throw createError(
                "Blood pressure values must be greater than zero",
                400
            );
        }

        if (secondaryValue >= value) {
            throw createError(
                "Systolic value must be greater than diastolic value",
                400
            );
        }

    } else {

        // Reject Secondary Value For Single Measurements
        if (
            data.secondary_value !== undefined &&
            data.secondary_value !== null &&
            data.secondary_value !== ""
        ) {
            throw createError(
                "Secondary value is not allowed for this measurement type",
                400
            );
        }
    }

    // Validate Measurement Value
    if (
        measurementType.type !== "body_temperature" &&
        value <= 0
    ) {
        throw createError(
            "Measurement value must be greater than zero",
            400
        );
    }

    // Validate Oxygen Saturation
    if (
        measurementType.type === "oxygen_saturation" &&
        value > 100
    ) {
        throw createError(
            "Oxygen saturation cannot exceed 100%",
            400
        );
    }

    // Prepare Measurement Data
    const measurementData = {
        measurement_type: measurementType.type,
        unit: data.unit,
        value: value,
        secondary_value: secondaryValue,
        measurement_date: data.measurement_date,
        notes: data.notes?.trim() || null
    };

    // Save Measurement
    const measurement = await quickActionsModel.addMeasurement(
        patient.patient_id,
        measurementData
    );

    return measurement;
};


// -------------------------------------------------------- Module Exports -------------------------------------------------------- //

module.exports = {
    getMeasurementTypes,
    getMeasurementUnits,
    addMeasurement
};