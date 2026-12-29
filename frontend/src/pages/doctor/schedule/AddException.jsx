import { useScheduleRuleSubmit } from "../../../utils/doctor/useScheduleRuleSubmit";
import { getAddExceptionInitialValues } from "../../../formik/initialValues/Schedule.initialvalue";
import { validateAddException } from "../../../formik/validationSchema/Schedule.validation";

//imports
import { useState } from "react";
import { Formik, Form, ErrorMessage } from "formik";
import { Link, useNavigate } from "react-router-dom";

import FilterDropdown, {
    FilterTrigger,
} from "../../../components/doctor/appointments/FilterDropdown";
import CalendarModal from "../../../components/modal/CalendarModal";
import Button from "../../../components/common/Button";

import { addDays, pad } from "../../../utils/doctor/dateUtils";
import {
    TIME_LABELS,
    formatDate,
} from "../../../utils/doctor/scheduleFormat";

// Static options for the Override Type dropdown.
const exceptionOverrideTypes = [
    "Unavailable",
    "Limited Slots",
    "Custom Hours",
    "Extra Availability",
];

// Static options for the Reason dropdown.
const exceptionReasons = [
    "Conference Day",
    "Holiday",
    "Meeting",
    "Personal",
    "Other",
];

// Static options for the Slot Duration dropdown.
const blockTimeSlotDurations = [
    "15 min",
    "30 min",
    "45 min",
    "60 min",
    "90 min",
];

//common styling of label
const LABEL_CLASS =
    "font-poppins text-sm text-black sm:text-base 2xl:text-[18px]";

//common styling of value
const VALUE_CLASS =
    "font-poppins text-base font-normal leading-6 text-dove-grey";

//common styling of field
const FOCUS_RING =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cerulean-blue/40";

//common styling of how the fields will be arranged
const GRID_CLASS =
    "grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 2xl:gap-x-[80px] 2xl:gap-y-[32px]";

//converts array of strings into dropdown options
const getDropdownOptions = (options, placeholder) => [
    { value: "", label: placeholder },
    ...options.map((option) => ({
        value: option,
        label: option,
    })),
];

//main page view of addexception
const AddException = () => {
    const navigate = useNavigate();
    const submitRule = useScheduleRuleSubmit("exception");
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);

    const now = new Date();

    const today = `${now.getFullYear()}-${pad(
        now.getMonth() + 1
    )}-${pad(now.getDate())}`;

    const minDate = addDays(today, -730);
    const maxDate = addDays(today, 730);

    return (
        <div className="w-full min-w-0">
            {/* Breadcrumb */}
            <nav
                aria-label="Breadcrumb"
                className="flex min-h-8 flex-wrap items-center gap-px px-1 font-poppins font-medium text-black 2xl:h-9 2xl:px-[9px]"
            >
                {/*navigation back to schedule*/}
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
                    Add Exception
                </span>
            </nav>

            <section className="mt-4 w-full min-w-0 rounded-2xl bg-himalayan-white px-4 pb-6 pt-5 sm:px-8 2xl:mt-[23px] 2xl:px-[52px] 2xl:pb-[40px] 2xl:pt-[31px]">
                <h1 className="font-poppins text-xl font-medium text-black 2xl:text-[24px]">
                    Add Exception
                </h1>

                <Formik
                    initialValues={getAddExceptionInitialValues()}
                    validate={validateAddException}
                    onSubmit={submitRule}
                >
                    {({
                        values, status, isSubmitting,
                        setFieldValue,
                        setFieldTouched,
                    }) => {
                        const update = (field) => (value) => {
                            setFieldValue(field, value);
                            setFieldTouched(field, true, false);
                        };

                        const handleDateConfirm = (date) => {
                            update("date")(date);
                            setIsCalendarOpen(false);
                        };
                        

                        return (
                            <Form noValidate>
                {status && <p role="alert" className="py-2 text-red-600">{status}</p>}
                                <div
                                    className={`mt-5 2xl:mt-[20px] ${GRID_CLASS}`}
                                >
                                    {/* Date */}
                                    <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                        <label className={LABEL_CLASS}>
                                            Date
                                        </label>

                                        <div className="relative w-full min-w-0 [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey">
                                            <FilterTrigger
                                                ariaLabel="Date"
                                                isOpen={isCalendarOpen}
                                                onClick={() =>
                                                    setIsCalendarOpen(true)
                                                }
                                                label={
                                                    formatDate(values.date) ||
                                                    "Select date"
                                                }
                                            />

                                            {isCalendarOpen && (
                                                <CalendarModal
                                                    title="Date"
                                                    confirmLabel="Apply"
                                                    value={values.date}
                                                    today={today}
                                                    min={minDate}
                                                    max={maxDate}
                                                    onConfirm={handleDateConfirm}
                                                    onClose={() =>
                                                        setIsCalendarOpen(false)
                                                    }
                                                />
                                            )}
                                        </div>
                                    </div>

                                    <ErrorMessage
                                        name="date"
                                        component="p"
                                        className="font-lato text-sm text-red-600"
                                    />

                                    {/* Override Type */}
                                    <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                        <label className={LABEL_CLASS}>
                                            Override Type
                                        </label>

                                        <FilterDropdown
                                            ariaLabel="Override Type"
                                            options={getDropdownOptions(
                                                exceptionOverrideTypes,
                                                "Select Override Type"
                                            )}
                                            value={values.overrideType}
                                            onChange={update("overrideType")}
                                            className="w-full [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey"
                                        />
                                    </div>

                                    <ErrorMessage
                                        name="overrideType"
                                        component="p"
                                        className="font-lato text-sm text-red-600"
                                    />

                                    {/* Start Time */}
                                    <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                        <label className={LABEL_CLASS}>
                                            Start Time
                                        </label>

                                        <FilterDropdown
                                            ariaLabel="Start Time"
                                            options={getDropdownOptions(
                                                TIME_LABELS,
                                                "Select Start Time"
                                            )}
                                            value={values.startTime}
                                            onChange={update("startTime")}
                                            className="w-full [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey"
                                        />
                                    </div>

                                    {/* End Time */}
                                    <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                        <label className={LABEL_CLASS}>
                                            End Time
                                        </label>

                                        <FilterDropdown
                                            ariaLabel="End Time"
                                            options={getDropdownOptions(
                                                TIME_LABELS,
                                                "Select End Time"
                                            )}
                                            value={values.endTime}
                                            onChange={update("endTime")}
                                            className="w-full [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey"
                                        />
                                    </div>

                                    {/* Slot Duration */}
                                    <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                        <label className={LABEL_CLASS}>
                                            Slot Duration
                                        </label>

                                        <FilterDropdown
                                            ariaLabel="Slot Duration"
                                            options={getDropdownOptions(
                                                blockTimeSlotDurations,
                                                "Select Slot Duration"
                                            )}
                                            value={values.slotDuration}
                                            onChange={update("slotDuration")}
                                            className="w-full [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey"
                                        />
                                    </div>

                                    {/* Reason */}
                                    <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                        <label className={LABEL_CLASS}>
                                            Reason
                                        </label>

                                        <FilterDropdown
                                            ariaLabel="Reason"
                                            options={getDropdownOptions(
                                                exceptionReasons,
                                                "Select Reason"
                                            )}
                                            value={values.reason}
                                            onChange={update("reason")}
                                            className="w-full [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey"
                                        />
                                    </div>

                                    <ErrorMessage
                                        name="endTime"
                                        component="p"
                                        className="font-lato text-sm text-red-600"
                                    />

                                    <ErrorMessage
                                        name="reason"
                                        component="p"
                                        className="font-lato text-sm text-red-600"
                                    />

                                    {/* Note */}
                                    <div className="flex min-w-0 flex-col gap-2 md:col-span-2 2xl:gap-[10px]">
                                        <label
                                            htmlFor="exception-note"
                                            className={LABEL_CLASS}
                                        >
                                            Note (Optional)
                                        </label>

                                        <textarea
                                            id="exception-note"
                                            value={values.note}
                                            onChange={(event) =>
                                                update("note")(
                                                    event.target.value
                                                )
                                            }
                                            placeholder="Add Note"
                                            className={`h-[90px] w-full resize-none rounded-[12px] border border-shadow-gargoyle bg-white px-3 py-3 placeholder:text-dove-grey sm:pl-[26px] sm:pr-6 2xl:h-[108px] 2xl:py-[15px] ${VALUE_CLASS} ${FOCUS_RING}`}
                                        />
                                    </div>
                                </div>

                                {/* Apply to Recurring Schedule */}
                                <div className="mt-5 2xl:mt-[31px]">
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={values.recurring}
                                        onClick={() =>
                                            update("recurring")(
                                                !values.recurring
                                            )
                                        }
                                        className="flex cursor-pointer items-center gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cerulean-blue/40"
                                    >
                                        <span
                                            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${
                                                values.recurring
                                                    ? "bg-cerulean-blue"
                                                    : "bg-gray-300"
                                            }`}
                                        >
                                            <span
                                                className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${
                                                    values.recurring
                                                        ? "translate-x-[22px]"
                                                        : "translate-x-0.5"
                                                }`}
                                            />
                                        </span>

                                        <span className={LABEL_CLASS}>
                                            Apply to Recurring Schedule
                                        </span>
                                    </button>
                                </div>

                                {/* Save / Cancel */}
                                <div className="mt-6 flex flex-col items-center gap-[15px] sm:flex-row sm:justify-center sm:gap-[22px] 2xl:mt-[14px]">
                                    <Button type="submit" disabled={isSubmitting}
                                        variant="unstyled"
                                        size="unstyled"
                                        shine
                                        className="h-[54px] w-full cursor-pointer rounded-[15px] bg-biloxi-blue font-[Lato] text-base font-normal text-white transition-colors hover:bg-primaryBlueHover sm:h-[60px] sm:w-[218px] sm:text-xl"
                                    >
                                        Save
                                    </Button>

                                    <Button
                                        type="button"
                                        variant="unstyled"
                                        size="unstyled"
                                        shine
                                        onClick={() => navigate(-1)}
                                        className="h-[54px] w-full cursor-pointer rounded-[15px] border border-cerulean-blue bg-cerulean-blue/5 font-[Lato] text-base font-normal text-cerulean-blue transition-colors hover:bg-cerulean-blue/10 sm:h-[60px] sm:w-[218px] sm:text-xl"
                                    >
                                        Cancel
                                    </Button>
                                </div>
                            </Form>
                        );
                    }}
                </Formik>
            </section>
        </div>
    );
};

export default AddException;
