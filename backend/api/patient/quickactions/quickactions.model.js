// -------------------------------------------------------- All Imports -------------------------------------------------------- //

const db = require("../../../knex_db/db");


// -------------------------------------------------------- Find Patient By User ID -------------------------------------------------------- //

const findPatientByUserId = async (user_id) => {
    return await db("patient")
        .select("patient_id", "user_id")
        .where({ user_id })
        .first();
};


// -------------------------------------------------------- Add Patient Measurement -------------------------------------------------------- //

const addMeasurement = async (patient_id, data) => {

    const [measurement] = await db("patient_measurements")
        .insert({
            patient_id: patient_id,
            measurement_type: data.measurement_type,
            unit: data.unit,
            value: data.value,
            secondary_value: data.secondary_value ?? null,
            measurement_date: data.measurement_date,
            notes: data.notes ?? null
        })
        .returning([
            "measurement_id",
            "patient_id",
            "measurement_type",
            "unit",
            "value",
            "secondary_value",
            "measurement_date",
            "notes",
            "created_at",
            "updated_at"
        ]);

    return measurement;
};


// -------------------------------------------------------- Module Exports -------------------------------------------------------- //

module.exports = {
    findPatientByUserId,
    addMeasurement
};