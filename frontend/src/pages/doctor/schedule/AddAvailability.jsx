import useScheduleToday from "../../../hooks/useScheduleToday";
import { TIME_LABELS } from "../../../utils/doctor/scheduleFormat";
import { useScheduleRuleSubmit } from "../../../utils/doctor/useScheduleRuleSubmit";
//imports
import { ErrorMessage, Form, Formik } from "formik";
import { Link, useNavigate } from "react-router-dom";

import FilterDropdown from "../../../components/doctor/appointments/FilterDropdown";
import Button from "../../../components/common/Button";

import { getAddAvailabilityInitialValues } from "../../../formik/initialValues/Schedule.initialvalue";
import { addAvailabilitySchema } from "../../../formik/validationSchema/Schedule.validation";

// Static field labels and dropdown options for Add Availability.
const addAvailabilityFields = [
  {
    name: "startTime",
    label: "Start Time",
    options: TIME_LABELS,
  },
  {
    name: "endTime",
    label: "End Time",
    options: TIME_LABELS,
  },
  {
    name: "slotDuration",
    label: "Slot Duration",
    options: ["60 min", "45 min", "30 min", "15 min"],
  },
  {
    name: "consultationType",
    label: "Consultation Type",
    options: ["Video Consultation", "Audio Consultation", "In-person"],
  },
  {
    name: "bufferTime",
    label: "Buffer Time",
    options: ["10 min", "5 min", "15 min", "20 min"],
  },
  {
    name: "maxAppointments",
    label: "Max Appointments",
    options: ["5", "10", "15", "20"],
  },
];

// ID of field label and toID converts field label to hmtl id
const toId = (label) =>
  `availability-${label.replace(/\s+/g, "-").toLowerCase()}`;

const AddAvailability = () => {
    const today = useScheduleToday();
  // Used to go back to the schedule page when the user cancels
  const navigate = useNavigate();
    const submitRule = useScheduleRuleSubmit("availability");

  return (
    <div className="w-full min-w-0">
      {/* Breadcrumb matching the Block Time page */}
      <nav
        aria-label="Breadcrumb"
        className="flex min-h-8 flex-wrap items-center gap-px px-1 font-poppins font-medium text-black 2xl:h-9 2xl:px-[9px]"
      >
        <Link
          to="/doctor/schedule"
          className="cursor-pointer text-base hover:underline 2xl:text-[20px]"
        >
          Schedule
        </Link>
        <span aria-hidden="true" className="text-xl 2xl:text-[24px]">
          &gt;
        </span>
        <span aria-current="page" className="text-base 2xl:text-[20px]">
          Add Availability
        </span>
      </nav>

      {/* Main form section with the same background and spacing as Block Time */}
      <section className="mt-4 w-full min-w-0 rounded-2xl bg-himalayan-white px-4 pb-6 pt-5 sm:px-8 2xl:mt-[23px] 2xl:px-[52px] 2xl:pb-[40px] 2xl:pt-[31px]">
        <h1 className="font-poppins text-lg font-medium text-black 2xl:text-[20px]">
          Add Availability
        </h1>

        {/* Formik handles the values, validation and form submission */}
        <Formik
          initialValues={getAddAvailabilityInitialValues()}
          validationSchema={addAvailabilitySchema}
          onSubmit={submitRule}
        >
          {({ values, setFieldValue, status, isSubmitting }) => (
            <Form noValidate>
                {status && <p role="alert" className="py-2 text-red-600">{status}</p>}
              {/* Form fields */}
              <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 2xl:mt-[45px] 2xl:gap-x-[80px] 2xl:gap-y-[32px]">
                <label className="flex flex-col gap-2">
                  Date
                  <input type="date" min={today} value={values.date}
                    onChange={(event) => setFieldValue("date", event.target.value)}
                    className="rounded-lg border p-3" />
                  <ErrorMessage name="date" component="span" className="text-sm text-red-600" />
                </label>
                {addAvailabilityFields.map((item) => {
                  const fieldId = toId(item.label);

                  // Convert string options into the format required by FilterDropdown
                  const dropdownOptions = item.options.map((option) => ({
                    value: option,
                    label: option,
                  }));

                  return (
                    <div
                      key={item.name}
                      className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]"
                    >
                      {/* Field label */}
                      <label
                        htmlFor={fieldId}
                        className="font-poppins text-sm text-black sm:text-base 2xl:text-[18px]"
                      >
                        {item.label}
                      </label>

                      {/* Custom dropdown connected directly to Formik */}
                      <FilterDropdown
                        timeMenu={["startTime", "endTime", "slotDuration", "bufferTime"].includes(item.name)}
                        ariaLabel={item.label}
                        options={dropdownOptions}
                        value={values[item.name]}
                        onChange={(value) => setFieldValue(item.name, value)}
                        className="w-full min-w-0 [&>button>span>span]:!font-poppins [&>button>span>span]:!text-[16px] [&>button>span>span]:!font-normal [&>button>span>span]:!leading-[24px] [&>button>span>span]:!text-dove-grey [&>button]:!h-[54px] [&>button]:!rounded-[12px] [&>button]:!border-shadow-gargoyle-alt-1 after:pointer-events-none after:absolute after:right-[56px] after:top-px after:h-[52px] after:border-l after:border-[#696969] after:content-['']"
                      />

                      {/* Validation error */}
                      <ErrorMessage
                        name={item.name}
                        component="p"
                        className="font-lato text-sm text-red"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Save and Cancel buttons */}
              <div className="mt-8 flex flex-col items-center gap-[15px] sm:flex-row sm:justify-center sm:gap-[22px] 2xl:mt-[130px]">
                <Button type="submit" disabled={isSubmitting}
                  variant="unstyled"
                  size="unstyled"
                  shine
                  className="h-[54px] w-full max-w-[335px] cursor-pointer rounded-[15px] bg-biloxi-blue font-[Lato] text-base font-normal text-white transition-colors hover:bg-primaryBlueHover sm:h-[60px] sm:w-[218px] sm:text-xl"
                >
                  Save
                </Button>

                <Button
                  type="button"
                  variant="unstyled"
                  size="unstyled"
                  shine
                  onClick={() => navigate("/doctor/schedule")}
                  className="h-[54px] w-full max-w-[335px] cursor-pointer rounded-[15px] border border-cerulean-blue bg-cerulean-blue/5 font-[Lato] text-base font-normal text-cerulean-blue transition-colors hover:bg-cerulean-blue/10 sm:h-[60px] sm:w-[218px] sm:text-xl"
                >
                  Cancel
                </Button>
              </div>
            </Form>
          )}
        </Formik>
      </section>
    </div>
  );
};

export default AddAvailability;