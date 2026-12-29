import * as yup from "yup";
export const dependentValidationSchema = yup.object({
firstname: yup.string()
.trim()
.required("This Field is required. "),
lastname: yup.string()
.trim()
.required("This field is required. "),
date: yup.date()
.required("Enter Your birth date")
.max(new Date()),
gender:yup.string()
.oneOf(['Male','Female','Other'])
.required("This field is required"),
relationship:yup.string()
.oneOf(['Child','Spouse','Parent','Guardian','Other'])
.required("This field is required"),
ph_number: yup.string()
.required("Enter your Phone Number")
.test(
'phone test',
'Phone number is not valid',
(value) => /^[6-9]\d{9}$/.test((value || "").replace(/\s/g, ""))
),
emergency_number: yup.string()
.required("Enter your Emergency Contact")
.test(
'emergency_test',
'Pemergency_contact is not valid',
(value) => /^[6-9]\d{9}$/.test((value || "").replace(/\s/g, ""))
),
});