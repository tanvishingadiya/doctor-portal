import * as Yup from "yup";

// -------------------------------------------------------- Add Availability ----------------------------------------------------//

// Turns a time like "9:30 am" or "1:00 pm" into minutes after midnight, so two times can be compared
const toMinutes = (time) => {
  const [clock, period] = time.split(" ");
  let [hours, minutes] = clock.split(":").map(Number);

  if (period === "pm" && hours !== 12) hours += 12;
  if (period === "am" && hours === 12) hours = 0;

  return hours * 60 + minutes;
};

export const addAvailabilitySchema = Yup.object({
  date: Yup.string().required("Date is required"),
  startTime: Yup.string().required("Start time is required"),

  // End time is required and must be later than the start time
  endTime: Yup.string()
    .required("End time is required")
    .test(
      "is-after-start",
      "End time must be later than start time",
      function (value) {
        const { startTime } = this.parent;
        if (!value || !startTime) return true;
        return toMinutes(value) > toMinutes(startTime);
      }
    ),

  slotDuration: Yup.string().required("Slot duration is required"),
  consultationType: Yup.string().required("Consultation type is required"),
  bufferTime: Yup.string().required("Buffer time is required"),
  maxAppointments: Yup.string().required("Max appointments is required"),
});

import { minutesOf } from "../../utils/doctor/scheduleFormat";

export const validateBlockTime = (values) => {
                        const errors = {};

                        if (!values.date) {
                            errors.date = "Please select a date.";
                        }

                        if (!values.reason) {
                            errors.reason =
                                "Please select a reason for blocking this time.";
                        }

                        if (
                            values.startTime &&
                            values.endTime &&
                            minutesOf(values.endTime) <=
                                minutesOf(values.startTime)
                        ) {
                            errors.endTime =
                                "End time must be after start time.";
                        }

                        return errors;
                    };
export const validateAddException = (values) => {
                        const errors = {};
                        // Validate fields.
                        if (!values.date) {
                            errors.date = "Select a date.";
                        }

                        if (!values.overrideType) {
                            errors.overrideType = "Select an override type.";
                        }

                        if (
                            values.startTime &&
                            values.endTime &&
                            minutesOf(values.endTime) <=
                                minutesOf(values.startTime)
                        ) {
                            errors.endTime =
                                "End time must be after start time.";
                        }

                        if (!values.reason) {
                            errors.reason = "Select a reason.";
                        }

                        return errors;
                    };
export const validateAddNow = (values) => {
                        // Validate values.
                        const errors = {};

                        if (values.days.length === 0) {
                            errors.days = "Select at least one day.";
                        }

                        if (!values.startTime || !values.endTime) {
                            errors.time = "Select a start and end time.";
                        } else if (values.endTime <= values.startTime) {
                            errors.endTime =
                                "End time must be after start time.";
                        }

                        if (!values.startDate) {
                            errors.startDate = "Select a start date.";
                        }
                        //ennd date required only for desabling indefinite repetition
                        if (!values.indefinite) {
                            if (!values.endDate) {
                                errors.endDate = "Select an end date.";
                            } else if (
                                values.startDate &&
                                values.endDate < values.startDate
                            ) {
                                errors.endDate =
                                    "End time must be on or after the start date.";
                            }
                        }

                        return errors;
                    };
