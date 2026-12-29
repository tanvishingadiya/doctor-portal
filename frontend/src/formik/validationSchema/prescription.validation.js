import * as Yup from "yup";

const requiredText = (message) => Yup.string().trim().required(message);

const optionalText = (max) => Yup.string().trim().max(max, `Please keep this within ${max} characters.`);

export const diagnosisSchema = Yup.object({
    diagnosis: requiredText("Please enter a diagnosis.")
        .min(3, "The diagnosis must be at least 3 characters.")
        .max(200, "Please keep the diagnosis within 200 characters."),
    treatmentPlan: optionalText(500),
    clinicalNotes: optionalText(1000),
});

export const medicationSchema = Yup.object({
    name: requiredText("Please enter the medication name.")
        .min(2, "The name must be at least 2 characters.")
        .max(60, "Please keep the name within 60 characters.")
        .matches(/^[A-Za-z][A-Za-z0-9 ().,'-]*$/, "The name must start with a letter and use only letters, numbers and spaces."),
    dosage: requiredText("Please enter the dosage.").matches(
        /^\d+(\.\d+)?\s?(mg|mcg|g|ml|iu|units?|puffs?|tablets?|capsules?|drops?)$/i,
        "Enter a number with a unit, e.g. 500 mg."
    ),
    frequency: requiredText("Please enter the frequency.")
        .min(3, "The frequency must be at least 3 characters.")
        .max(40, "Please keep the frequency within 40 characters."),
    duration: requiredText("Please enter the duration.").matches(
        /^\d+\s?(day|days|week|weeks|month|months)$/i,
        "Enter a number with days, weeks or months, e.g. 7 days."
    ),
    route: requiredText("Please choose a route."),
    instructions: optionalText(200),
});

export const labOrderSchema = Yup.object({
    test: requiredText("Please select a test.")
        .min(3, "The test name must be at least 3 characters.")
        .max(80, "Please keep the test name within 80 characters."),
    labPartner: requiredText("Please enter a lab partner.")
        .min(3, "The lab partner must be at least 3 characters.")
        .max(60, "Please keep the lab partner within 60 characters."),
    instructions: optionalText(200),
    priority: Yup.string().oneOf(["Routine", "Urgent"], "Please choose a priority.").required("Please choose a priority."),
});
