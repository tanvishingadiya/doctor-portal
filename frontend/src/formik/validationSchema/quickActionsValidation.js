
import * as Yup from "yup";

// Require measurement metadata and a non-empty value; notes remain optional.
export const addMeasurementValidationSchema = Yup.object({
  measurementType: Yup.string().required("Please select a measurement type."),

  value: Yup.string().trim().required("Please enter a value."),

  unit: Yup.string().required("Please select a unit."),

  date: Yup.string().required("Please select a date."),

  notes: Yup.string().trim(),
});

// Validate required report metadata and recheck file constraints before submission.
export const uploadMedicalReportValidationSchema = Yup.object({
  file: Yup.mixed()
    .nullable()
    .required("Please select a file.")
    .test("file-size", "File must be 10MB or smaller.", (file) => !file || file.size <= 10 * 1024 * 1024)
    .test("file-type", "Select a PDF, JPG, or PNG file.", (file) => {
      if (!file) return true;
      const extension = file.name?.split(".").pop()?.toLowerCase();
      return ["pdf", "jpg", "jpeg", "png"].includes(extension);
    }),

  reportTitle: Yup.string().trim().required("Please enter a report title."),

  reportType: Yup.string().required("Please select a report type."),

  date: Yup.string().required("Please select a date."),

  notes: Yup.string().trim(),
});
