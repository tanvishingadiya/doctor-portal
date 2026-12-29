import * as Yup from "yup";

// The warning message must not be empty
export const communityWarnValidationSchema = Yup.object({
  message: Yup.string().trim().required("Warning message is required"),
});
