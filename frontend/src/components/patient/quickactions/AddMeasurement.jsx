// -------------------------------------------------------- All Imports -------------------------------------------------------- //
import { useState } from "react";
import { ErrorMessage, Field, Formik, Form, useFormikContext } from "formik";

import Button from "../../common/Button";
import Calendar from "./Calendar";

import calendarIcon from "../../../assets/icons/admin/calendar_icon.svg";
import downIcon from "../../../assets/icons/patient/down_icon.svg";

import { addMeasurementInitialValues } from "../../../formik/initialValues/quickActionsInitialValues";
import { addMeasurementValidationSchema } from "../../../formik/validationSchema/quickActionsValidation";

// -------------------------------------------------------- Common Styles -------------------------------------------------------- //
// Common styling for measurement labels.
const labelClass =
  "mb-[10px] font-lato text-[16px] leading-[22px] font-medium text-black lg:mb-[20px] lg:min-h-[36px] lg:text-[18px]";

// Common styling for measurement fields.
const inputClass =
  "min-w-0 rounded-[10px] border border-orochimaru bg-white px-[10px] py-[10px] font-poppins text-[16px] font-normal text-black outline-none lg:text-[18px]";

// Common styling for the Cancel and Save buttons.
const buttonClass =
  "flex min-h-[60px] min-w-0 w-full items-center justify-center rounded-[15px]! px-[16px]! py-0! font-lato text-[20px]! leading-[30px] font-normal whitespace-nowrap";

// Fixed choices shown by the Add Measurement form.
const measurementTypes = ["Weight", "Blood Pressure", "Blood Sugar", "Heart Rate", "Temperature", "Other"];
const measurementUnits = ["kg", "mmHg", "mg/dL", "bpm", "°C", "Other"];

// -------------------------------------------------------- Measurement Date Calendar -------------------------------------------------------- //
// Connect the calendar to the date field in Formik.
const MeasurementDateCalendar = ({ today }) => {
  // Get the selected date and the function to update it.
  const { values, setFieldValue, setFieldTouched } = useFormikContext();

  // Show the calendar and save the selected date in Formik.
  return <Calendar selected={values.date} today={today} onSelect={(date) => { setFieldValue("date", date); setFieldTouched("date", true); }} />;
};

// Display the selected date from Formik or its placeholder.
const MeasurementDateValue = () => {
  const { values } = useFormikContext();
  return values.date || "Select Date";
};

// -------------------------------------------------------- Add Measurement Component -------------------------------------------------------- //
const AddMeasurement = ({ onCancel }) => {
  // Track which dropdown or calendar is open.
  const [openField, setOpenField] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Get today's date.
  const today = new Date();

  // Format the date as YYYY-MM-DD for the calendar.
  const todayISO = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  return (
    <Formik
      initialValues={addMeasurementInitialValues}
      validationSchema={addMeasurementValidationSchema}
      onSubmit={() => setIsSubmitted(true)}
    >
      <Form noValidate className="min-w-0">

        {/* -------------------------------------------------------- Add Measurement Section -------------------------------------------------------- */}
        {/* Show the measurement form. */}
        <section className="rounded-[16px] bg-cloud-break-3 px-[10px] py-[20px]">
          <h2 className="mb-[17px] min-h-[34px] font-poppins text-[20px] leading-[30px] font-medium text-black">
            Add Measurement
          </h2>

          <div className="flex min-w-0 flex-col gap-[20px] rounded-[16px] bg-white px-[14px] py-[28px]">

            {/* -------------------------------------------------------- Measurement Type -------------------------------------------------------- */}
            {/* Open or close the measurement type dropdown. */}
            <div className="flex min-w-0 flex-col">
              <label htmlFor="measurementType" className={labelClass}>Measurement Type</label>

              <Field name="measurementType">
                {({ field, form }) => (
                  <div className="relative min-w-0">
                    <Button
                      type="button"
                      variant="unstyled"
                      size="unstyled"
                      aria-expanded={openField === "measurementType"}
                      onClick={() => setOpenField(openField === "measurementType" ? null : "measurementType")}
                      className={`${inputClass} relative flex min-h-[60px] w-full cursor-pointer items-center justify-between pr-[64px] text-left text-dim-grey lg:min-h-[85px]`}
                    >
                      <span>{field.value || "Select Measurement Type"}</span>
                      <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center justify-center border-l-[0.5px] border-dim-grey px-[12px]">
                        <img src={downIcon} alt="" className="h-[24px] w-[24px] object-contain lg:h-[30px] lg:w-[30px]" />
                      </span>
                    </Button>
                    {openField === "measurementType" && (
                      <div className="absolute right-0 top-full z-40 mt-9 w-max min-w-[8rem] bg-white">
                        {measurementTypes.map((type) => (
                          <button key={type} type="button" onClick={() => { form.setFieldValue(field.name, type); form.setFieldTouched(field.name, true); setOpenField(null); }} className="block w-full cursor-pointer px-[12px] py-[7px] text-left font-lato text-[16px] text-black lg:text-[18px]">{type}</button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </Field>
              <ErrorMessage name="measurementType" component="p" className="font-lato text-sm text-red" />
            </div>

            {/* -------------------------------------------------------- Measurement Value -------------------------------------------------------- */}
            {/* Show the value field as text. */}
            <div className="flex min-w-0 flex-col">
              <label htmlFor="value" className={labelClass}>Value</label>

              <Field id="value" name="value" type="number" min="0" step="any" placeholder="Enter value" className={`${inputClass} min-h-[56px] w-full text-dim-grey placeholder:text-dim-grey lg:min-h-[67px] lg:py-[20px]`} />
              <ErrorMessage name="value" component="p" className="font-lato text-sm text-red" />
            </div>

            {/* -------------------------------------------------------- Measurement Unit -------------------------------------------------------- */}
            {/* Open or close the measurement unit dropdown. */}
            <div className="flex min-w-0 flex-col">
              <label htmlFor="unit" className={labelClass}>Unit</label>

              <Field name="unit">
                {({ field, form }) => (
                  <div className="relative min-w-0">
                    <Button
                      type="button"
                      variant="unstyled"
                      size="unstyled"
                      aria-expanded={openField === "unit"}
                      onClick={() => setOpenField(openField === "unit" ? null : "unit")}
                      className={`${inputClass} relative flex min-h-[60px] w-full cursor-pointer items-center justify-between pr-[64px] text-left text-dim-grey lg:min-h-[85px]`}
                    >
                      <span>{field.value || "Select Unit"}</span>
                      <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center justify-center border-l-[0.5px] border-dim-grey px-[12px]">
                        <img src={downIcon} alt="" className="h-[24px] w-[24px] object-contain lg:h-[30px] lg:w-[30px]" />
                      </span>
                    </Button>
                    {openField === "unit" && (
                      <div className="absolute right-0 top-full z-40 mt-9 w-max min-w-[8rem] bg-white">
                        {measurementUnits.map((unit) => (
                          <button key={unit} type="button" onClick={() => { form.setFieldValue(field.name, unit); form.setFieldTouched(field.name, true); setOpenField(null); }} className="block w-full cursor-pointer px-[12px] py-[7px] text-left font-lato text-[16px] text-black lg:text-[18px]">{unit}</button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </Field>
              <ErrorMessage name="unit" component="p" className="font-lato text-sm text-red" />
            </div>

            {/* -------------------------------------------------------- Measurement Date -------------------------------------------------------- */}
            {/* Open or close the calendar when the date field is clicked. */}
            <div className="flex min-w-0 flex-col">
              <p className={labelClass}>Date</p>

              <div className="relative flex min-w-0">
                <Button
                  type="button"
                  variant="unstyled"
                  size="unstyled"
                  aria-expanded={openField === "date"}
                  onClick={() => setOpenField(openField === "date" ? null : "date")}
                  className={`${inputClass} flex min-h-[56px] flex-1 items-center gap-[30px] text-left cursor-pointer lg:min-h-[67px] lg:py-[20px]`}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      WebkitMask: `url("${calendarIcon}") center / contain no-repeat`,
                      mask: `url("${calendarIcon}") center / contain no-repeat`,
                    }}
                    className="inline-block h-[24px] shrink-0 aspect-square bg-dim-grey"
                  />

                  <span className="min-w-0 border-l border-orochimaru px-[8px] leading-[27px] text-dim-grey"><MeasurementDateValue /></span>
                </Button>

                {/* Show the calendar and allow a date to be selected. */}
                {openField === "date" && (
                  <div className="absolute top-full -left-[14px] z-50 mt-[8px] w-[calc(100%+28px)] max-w-[500px] sm:left-0 sm:w-full">
                    <MeasurementDateCalendar today={todayISO} />
                  </div>
                )}
              </div>
              <ErrorMessage name="date" component="p" className="font-lato text-sm text-red" />
            </div>

            {/* -------------------------------------------------------- Notes -------------------------------------------------------- */}
            {/* Show the notes field as  text. */}
            <div className="flex min-w-0 flex-col">
              <label htmlFor="notes" className={labelClass}>Notes</label>

              <Field as="textarea" id="notes" name="notes" placeholder="Add any notes.." className={`${inputClass} min-h-[150px] w-full resize-y py-[20px] font-lato! text-[16px]! leading-[19px] text-dim-grey lg:min-h-[197px]`} />
            </div>
          </div>
        </section>

        {/* -------------------------------------------------------- Form Actions -------------------------------------------------------- */}
        {/* Display the form action buttons. */}
        <div className="mt-[30px] flex justify-end">
          <div className="grid w-full grid-cols-1 gap-[22px] sm:max-w-[458px] sm:grid-cols-2">

            {/* Go back when Cancel is clicked. */}
            <Button
              type="button"
              variant="unstyled"
              size="unstyled"
              onClick={() => onCancel?.()}
              className={`${buttonClass} border border-biloxi-blue bg-orochimaru/10 text-biloxi-blue cursor-pointer`}
            >
              Cancel
            </Button>

            {/* Submit the Formik form when Save Measurement is clicked. */}
            <Button
              type="submit"
              variant="unstyled"
              size="unstyled"
              shine
              className={`${buttonClass} bg-biloxi-blue text-white cursor-pointer`}
            >
              Save Measurement
            </Button>
          </div>
        </div>

        {isSubmitted && (
          <p role="status" className="mt-4 text-right font-lato text-base text-liberty-green">
            Measurement submitted successfully.
          </p>
        )}
      </Form>
    </Formik>
  );
};

export default AddMeasurement;
