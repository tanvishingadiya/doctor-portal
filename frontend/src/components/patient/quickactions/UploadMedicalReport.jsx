
import { useState } from "react";
import { ErrorMessage, Field, Formik, Form, useFormikContext } from "formik";

import Button from "../../common/Button";
import Calendar from "./Calendar";
import FileUpload from "./FileUpload";

import calendarIcon from "../../../assets/icons/admin/calendar_icon.svg";
import downIcon from "../../../assets/icons/patient/down_icon.svg";

import { uploadMedicalReportInitialValues } from "../../../formik/initialValues/quickActionsInitialValues";
import { uploadMedicalReportValidationSchema } from "../../../formik/validationSchema/quickActionsValidation";

// -------------------------------------------------------- Common Styles -------------------------------------------------------- //
// Shared styling for report fields.
const inputClass = "w-full min-w-0 rounded-[10px] border border-orochimaru bg-white px-[10px] py-[10px] font-poppins text-[16px] font-normal text-black outline-none lg:text-[18px]";

// Shared styling for field labels.
const labelClass = "font-lato text-[16px] font-medium leading-[22px] text-black lg:min-h-[36px] lg:text-[18px]";

// Shared styling for the Cancel and Save buttons.
const buttonClass = "flex min-h-[60px] min-w-0 w-full items-center justify-center rounded-[15px]! px-[16px]! py-0! font-lato text-[20px]! leading-[30px] font-normal whitespace-nowrap";

// Fixed choices shown by the Upload Medical Report form.
const reportTypes = ["Lab Report", "Prescription", "X-Ray", "MRI", "Other"];

// Connect the calendar to the date field in Formik.
const ReportDateCalendar = ({ today }) => {
  // Get the selected date and the function to update it.
  const { values, setFieldValue, setFieldTouched } = useFormikContext();

  // Save the selected calendar date in Formik.
  return <Calendar selected={values.date} today={today} onSelect={(date) => { setFieldValue("date", date); setFieldTouched("date", true); }} />;
};

// Display the selected date or the input placeholder.
const ReportDateValue = () => {
  const { values } = useFormikContext();
  return values.date || "Select Date";
};

// -------------------------------------------------------- Upload Medical Report -------------------------------------------------------- //
const UploadMedicalReport = ({ onCancel }) => {
  // Track which dropdown or calendar is open.
  const [openField, setOpenField] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Open the selected field or close it if already open.
  const toggleField = (field) => {
    setOpenField((prev) => (prev === field ? null : field));
  };

  return (
    <Formik initialValues={uploadMedicalReportInitialValues} validationSchema={uploadMedicalReportValidationSchema} onSubmit={() => setIsSubmitted(true)}>
      <Form noValidate className="min-w-0">

        {/* -------------------------------------------------------- Report Section -------------------------------------------------------- */}
        {/* Display the medical report form. */}
        <section className="rounded-[16px] bg-cloud-break-3 px-[10px] py-[20px]">
          <h2 className="mb-[17px] min-h-[34px] font-poppins text-[20px] leading-[30px] font-medium text-black">
            ADD REPORT
          </h2>

          {/* Display the report fields inside the white container. */}
          <div className="flex min-w-0 flex-col gap-[20px] rounded-[16px] bg-white px-[14px] py-[28px]">
            <h3 className="min-h-[36px] font-lato text-[18px] leading-[22px] font-medium text-black">
              Upload Medical Report
            </h3>

            {/* Display the file upload area without upload functionality. */}
            <FileUpload name="file" />

            {/* Display the report title as  text. */}
            <div className="flex min-w-0 flex-col gap-[20px]">
              <p className={labelClass}>Report Title</p>
              <Field id="reportTitle" name="reportTitle" type="text" placeholder="Enter Report Title" className={`${inputClass} min-h-[56px] text-dim-grey placeholder:text-dim-grey lg:min-h-[67px] lg:py-[20px]`} />
              <ErrorMessage name="reportTitle" component="p" className="font-lato text-sm text-red" />
            </div>

            {/* -------------------------------------------------------- Report Type -------------------------------------------------------- */}
            {/* Open or close the report type dropdown. */}
            <div className="flex min-w-0 flex-col gap-[20px]">
              <p className={labelClass}>Report Type</p>

              <Field name="reportType">
                {({ field, form }) => (
                  <div className="relative w-full min-w-0">
                    <Button
                      type="button"
                      variant="unstyled"
                      size="unstyled"
                      aria-expanded={openField === "reportType"}
                      onClick={() => toggleField("reportType")}
                      className={`${inputClass} relative flex min-h-[60px] w-full cursor-pointer items-center justify-between pr-[64px] text-left text-dim-grey lg:min-h-[85px]`}
                    >
                      <span>{field.value || "Select Report Type"}</span>
                      <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center justify-center border-l-[0.5px] border-dim-grey px-[12px]">
                        <img src={downIcon} alt="" className="h-[24px] w-[24px] object-contain lg:h-[30px] lg:w-[30px]" />
                      </span>
                    </Button>
                    {openField === "reportType" && (
                      <div className="absolute right-0 top-full z-40 mt-9 w-max min-w-[8rem] bg-white">
                        {reportTypes.map((type) => (
                          <button key={type} type="button" onClick={() => { form.setFieldValue(field.name, type); form.setFieldTouched(field.name, true); setOpenField(null); }} className="block w-full cursor-pointer px-[12px] py-[7px] text-left font-lato text-[16px] text-black lg:text-[18px]">{type}</button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </Field>
              <ErrorMessage name="reportType" component="p" className="font-lato text-sm text-red" />
            </div>

            {/* -------------------------------------------------------- Date -------------------------------------------------------- */}
            {/* Open or close the date calendar. */}
            <div className="flex min-w-0 flex-col gap-[20px]">
              <p className={labelClass}>Date</p>

              <div className="relative w-full min-w-0">
                <Button
                  type="button"
                  variant="unstyled"
                  size="unstyled"
                  onClick={() => toggleField("date")}
                  aria-expanded={openField === "date"}
                  className={`${inputClass} flex min-h-[56px] items-center gap-[30px] text-left cursor-pointer lg:min-h-[67px] lg:py-[20px]`}
                >
                  {/* Display the calendar icon using an SVG mask. */}
                  <span
                    aria-hidden="true"
                    style={{
                      WebkitMask: `url("${calendarIcon}") center / contain no-repeat`,
                      mask: `url("${calendarIcon}") center / contain no-repeat`,
                    }}
                    className="inline-block h-[24px] w-[24px] shrink-0 bg-dim-grey"
                  />
                  <span className="min-w-0 border-l border-orochimaru px-[8px] leading-[27px] text-dim-grey"><ReportDateValue /></span>
                </Button>

                {/* Display the calendar and allow date selection. */}
                {openField === "date" && (
                  <div className="absolute top-full -left-[14px] z-50 mt-[8px] w-full max-w-full sm:left-0 sm:w-[clamp(18rem,26vw,31.25rem)]">
                    <ReportDateCalendar today={`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`} />
                  </div>
                )}
              </div>
              <ErrorMessage name="date" component="p" className="font-lato text-sm text-red" />
            </div>

            {/* Display the notes field as  text. */}
            <div className="flex min-w-0 flex-col gap-[20px]">
              <p className={labelClass}>Notes</p>
              <Field as="textarea" id="notes" name="notes" placeholder="Add description..." className={`${inputClass} min-h-[150px] resize-y py-[20px] font-lato! text-[16px]! leading-[19px] text-dim-grey placeholder:text-dim-grey lg:min-h-[197px]`} />
              <ErrorMessage name="notes" component="p" className="font-lato text-sm text-red" />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Actions -------------------------------------------------------- */}
        {/* Display the Cancel and Save Changes buttons. */}
        <div className="mt-[30px] flex justify-end">
          <div className="grid w-full grid-cols-1 gap-[22px] sm:grid-cols-2 xl:w-[min(30vw,28.625rem)]">

            {/* Return to the previous page when Cancel is clicked. */}
            <Button
              type="button"
              variant="unstyled"
              size="unstyled"
              onClick={() => onCancel?.()}
              className={`${buttonClass} border border-biloxi-blue bg-orochimaru/10 text-biloxi-blue cursor-pointer`}
            >
              Cancel
            </Button>

            {/* Submit the Formik form without saving data yet. */}
            <Button
              type="submit"
              variant="unstyled"
              size="unstyled"
              shine
              className={`${buttonClass} bg-biloxi-blue text-white cursor-pointer`}
            >
              Upload Report
            </Button>
          </div>
        </div>

        {isSubmitted && (
          <p role="status" className="mt-4 text-right font-lato text-base text-liberty-green">
            Report submitted successfully.
          </p>
        )}
      </Form>
    </Formik>
  );
};

export default UploadMedicalReport;
