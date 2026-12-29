//---------------------Imports----------------//
import * as Yup from "yup";

//---------------------Number Validation----------------//
const requiredNumber = (label) =>
  Yup.number()
    .transform((value, originalValue) => {
      if (
        originalValue === "" ||
        originalValue === null ||
        originalValue === undefined
      ) {
        return undefined;
      }

      return value;
    })
    .typeError(`${label} must be a number.`)
    .required(`${label} is required.`);

//---------------------Professional Validation----------------//
export const doctorProfessionalValidationSchema = Yup.object({
  specialties: Yup.array()
    .of(Yup.string().trim().required())
    .min(1, "Select at least one specialty.")
    .required("Select at least one specialty."),

  yearsOfExperience: requiredNumber("Years of experience")
    .integer("Enter a whole number of years.")
    .min(0, "Years of experience cannot be negative.")
    .max(80, "Enter a value of 80 years or less."),

  qualifications: Yup.string()
    .trim()
    .required("Qualifications are required.")
    .max(150, "Qualifications cannot exceed 150 characters."),

  medicalRegistrationNumber: Yup.string()
    .trim()
    .required("Medical registration number is required.")
    .min(3, "Enter a valid registration number.")
    .max(50, "Registration number cannot exceed 50 characters."),

  clinicName: Yup.string()
    .trim()
    .required("Clinic or hospital name is required.")
    .min(2, "Clinic or hospital name must contain at least 2 characters.")
    .max(120, "Clinic or hospital name cannot exceed 120 characters."),

  languages: Yup.array()
    .of(Yup.string().trim().required())
    .min(1, "Select at least one language.")
    .required("Select at least one language."),

  consultationFees: requiredNumber("Consultation fees")
    .min(0, "Consultation fees cannot be negative.")
    .max(1000000, "Consultation fees cannot exceed 1,000,000."),

  bio: Yup.string()
    .trim()
    .required("Professional bio is required.")
    .min(20, "Bio must contain at least 20 characters.")
    .max(1000, "Bio cannot exceed 1,000 characters."),
});