import { useScheduleRuleSubmit } from "../../../utils/doctor/useScheduleRuleSubmit";
import { getAddNowInitialValues } from "../../../formik/initialValues/Schedule.initialvalue";
import { validateAddNow } from "../../../formik/validationSchema/Schedule.validation";
//imports
import { useState } from "react";
import { Formik, Form } from "formik";
import { Link, useNavigate } from "react-router-dom";

import FilterDropdown, {
    FilterTrigger,
} from "../../../components/doctor/appointments/FilterDropdown";
import CalendarModal from "../../../components/modal/CalendarModal";
import Button from "../../../components/common/Button";

import { WEEK_DAYS, formatTime, formatDate } from "../../../utils/doctor/scheduleFormat";
import { addDays, pad } from "../../../utils/doctor/dateUtils";

// Static options for the Slot Duration dropdown.
const blockTimeSlotDurations = [
    "15 min",
    "30 min",
    "45 min",
    "60 min",
    "90 min",
];

// Static options for the Buffer Time dropdown.
const blockTimeBufferTimes = [
    "0 min",
    "5 min",
    "10 min",
    "15 min",
    "20 min",
];

//common styling for label
const LABEL_CLASS =
    "font-poppins text-sm text-black sm:text-base 2xl:text-[18px]";

//common styling for vlaue
const VALUE_CLASS =
    "font-poppins text-base font-normal leading-6 text-dove-grey";

//common styling for field boxes
const FIELD_BOX =
    "relative flex h-[46px] w-full items-center rounded-[12px] border border-shadow-gargoyle bg-white sm:h-[54px]";

//common styling for focus rings (when field accessed using keyboard)
const FOCUS_RING =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-biloxi-blue/40";

//responsible for responsive layut of form fields
const FORM_GRID =
    "grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 2xl:gap-x-[80px] 2xl:gap-y-[32px]";

//converts options to the format required
//also adds a placeholder for first option
const getDropdownOptions = (options, placeholder) => [
    { value: "", label: placeholder },
    ...options.map((option) => ({
        value: option,
        label: option,
    })),
];

//main page view of  addrecurringschedule
const AddRecurringSchedule = () => {
    //navigation
    const navigate = useNavigate();
    const submitRule = useScheduleRuleSubmit("recurring_availability");

    //controls if start and end date calendars are visible or not
    const [isStartCalendarOpen, setIsStartCalendarOpen] = useState(false);
    const [isEndCalendarOpen, setIsEndCalendarOpen] = useState(false);
    //current date
    const now = new Date();
    //date as YYYY-MM-DD
    const today = `${now.getFullYear()}-${pad(
        now.getMonth() + 1
    )}-${pad(now.getDate())}`;

    //to display dates within 2 years before and after
    const minDate = addDays(today, -730);
    const maxDate = addDays(today, 730);

    return (
        <div className="w-full min-w-0">
            {/* Breadcrumb */}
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
                    Add Recurring Schedule
                </span>
            </nav>

            {/* Main form section */}
            <section className="mt-4 w-full min-w-0 rounded-2xl bg-himalayan-white px-4 pb-6 pt-5 sm:px-8 2xl:mt-[23px] 2xl:px-[52px] 2xl:pb-[40px] 2xl:pt-[31px]">
                <h1 className="font-poppins text-lg font-medium text-black 2xl:text-[20px]">
                    Add Recurring Schedule
                </h1>

                <Formik
                    initialValues={getAddNowInitialValues()}
                    validate={validateAddNow}
                    onSubmit={submitRule}
                >
                    {({
                        values, status, isSubmitting,
                        setFieldValue,
                        setValues,
                        setFieldTouched,
                    }) => {
                        //update formik field and mark it as used
                        const update = (field) => (value) => {
                            setFieldValue(field, value);
                            setFieldTouched(field, true, false);
                        };

                        //Select all weekdays
                        const chooseEveryday = () => {
                            setValues((previous) => ({
                                ...previous,
                                repeatMode: "everyday",
                                days: [...WEEK_DAYS],
                            }));
                        };

                        //Select custom weekdays
                        const chooseCustom = () => {
                            setFieldValue("repeatMode", "custom");
                        };

                        // Add or remove an individual weekday
                        const toggleDay = (day) => {
                            setValues((previous) => ({
                                ...previous,
                                repeatMode: "custom",
                                days: previous.days.includes(day)
                                    ? previous.days.filter(
                                        (item) => item !== day
                                    )
                                    : [...previous.days, day],
                            }));
                        };



                        return (
                            <Form noValidate>
                {status && <p role="alert" className="py-2 text-red-600">{status}</p>}
                                <div className={`mt-5 2xl:mt-[26px] ${FORM_GRID}`}>
                                    {/* Repeat options */}
                                    <div
                                        role="group"
                                        aria-labelledby="repeat-label"
                                        className="flex flex-col gap-3 md:col-span-2"
                                    >
                                        <span
                                            id="repeat-label"
                                            className={LABEL_CLASS}
                                        >
                                            Repeat
                                        </span>

                                        <div className="flex flex-col gap-4 2xl:flex-row 2xl:items-center">
                                            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 2xl:w-[clamp(380px,38%,586px)] 2xl:shrink-0 2xl:flex-nowrap 2xl:gap-0">
                                                {/* Everyday radio option */}
                                                <div className="2xl:w-[clamp(180px,50%,286px)] 2xl:shrink-0">
                                                    <label
                                                        htmlFor="repeat-everyday"
                                                        className="flex cursor-pointer items-center gap-2.5 2xl:gap-[15px]"
                                                    >
                                                        <input
                                                            id="repeat-everyday"
                                                            type="radio"
                                                            name="repeat-mode"
                                                            checked={
                                                                values.repeatMode ===
                                                                "everyday"
                                                            }
                                                            onChange={
                                                                chooseEveryday
                                                            }
                                                            className="peer sr-only"
                                                        />

                                                        {/*displays selected indicator*/}
                                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-shadow-gargoyle bg-white peer-focus-visible:ring-2 peer-focus-visible:ring-biloxi-blue/40 2xl:h-[25px] 2xl:w-[25px]">
                                                            {values.repeatMode ===
                                                                "everyday" && (
                                                                    <span className="block h-2.5 w-2.5 rounded-full bg-biloxi-blue 2xl:h-[13px] 2xl:w-[13px]" />
                                                                )}
                                                        </span>

                                                        <span className={VALUE_CLASS}>
                                                            Everyday
                                                        </span>
                                                    </label>
                                                </div>

                                                {/* radio option to select specific day */}
                                                <label
                                                    htmlFor="repeat-custom"
                                                    className="flex cursor-pointer items-center gap-2.5 2xl:gap-[15px]"
                                                >
                                                    <input
                                                        id="repeat-custom"
                                                        type="radio"
                                                        name="repeat-mode"
                                                        checked={
                                                            values.repeatMode ===
                                                            "custom"
                                                        }
                                                        onChange={chooseCustom}
                                                        className="peer sr-only"
                                                    />

                                                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-shadow-gargoyle bg-white peer-focus-visible:ring-2 peer-focus-visible:ring-biloxi-blue/40 2xl:h-[25px] 2xl:w-[25px]">
                                                        {values.repeatMode ===
                                                            "custom" && (
                                                                <span className="block h-2.5 w-2.5 rounded-full bg-biloxi-blue 2xl:h-[13px] 2xl:w-[13px]" />
                                                            )}
                                                    </span>

                                                    <span className={VALUE_CLASS}>
                                                        Custom Days
                                                    </span>
                                                </label>
                                            </div>

                                            {/* Weekday buttons for individual selection */}
                                            <div className="grid grid-cols-4 gap-2 sm:flex sm:flex-wrap sm:items-center 2xl:min-w-0 2xl:flex-1 2xl:flex-nowrap 2xl:gap-[clamp(8px,1.6vw,40px)]">
                                                {WEEK_DAYS.map((day) => {
                                                    const selected =
                                                        values.days.includes(day);

                                                    return (
                                                        <button
                                                            key={day}
                                                            type="button"
                                                            aria-pressed={selected}
                                                            onClick={() =>
                                                                toggleDay(day)
                                                            }
                                                            className={`flex h-8 w-[65px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-shadow-gargoyle font-poppins text-[13px] text-shadow-gargoyle transition-colors 2xl:h-10 2xl:w-auto 2xl:max-w-[88px] 2xl:min-w-0 2xl:flex-1 2xl:text-[20px] ${selected
                                                                    ? "bg-ice-cold-stare"
                                                                    : "bg-white hover:bg-slate-50"
                                                                }`}
                                                        >
                                                            {day}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Start Time field*/}
                                    <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                        <label
                                            htmlFor="recurring-start-time"
                                            className={LABEL_CLASS}
                                        >
                                            Start Time
                                        </label>

                                        <div className={`${FIELD_BOX} pl-3 sm:pl-[26px]`}>
                                            <span className={VALUE_CLASS}>
                                                {formatTime(values.startTime) ||
                                                    "Select time"}
                                            </span>

                                            <input
                                                id="recurring-start-time"
                                                type="time"
                                                value={values.startTime}
                                                onChange={(event) =>
                                                    update("startTime")(
                                                        event.target.value
                                                    )
                                                }
                                                onClick={(event) =>
                                                    event.currentTarget.showPicker?.()
                                                }
                                                className="absolute inset-0 h-full w-full cursor-pointer rounded-[12px] opacity-0"
                                            />
                                        </div>
                                    </div>

                                    {/* End Time field*/}
                                    <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                        <label
                                            htmlFor="recurring-end-time"
                                            className={LABEL_CLASS}
                                        >
                                            End Time
                                        </label>

                                        <div className={`${FIELD_BOX} pl-3 sm:pl-[26px]`}>
                                            <span className={VALUE_CLASS}>
                                                {formatTime(values.endTime) ||
                                                    "Select time"}
                                            </span>

                                            <input
                                                id="recurring-end-time"
                                                type="time"
                                                value={values.endTime}
                                                onChange={(event) =>
                                                    update("endTime")(
                                                        event.target.value
                                                    )
                                                }
                                                onClick={(event) =>
                                                    event.currentTarget.showPicker?.()
                                                }
                                                className="absolute inset-0 h-full w-full cursor-pointer rounded-[12px] opacity-0"
                                            />
                                        </div>
                                    </div>

                                    {/* Start Date field */}
                                    <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                        <label className={LABEL_CLASS}>
                                            Start Date
                                        </label>

                                        <div className="relative w-full min-w-0 [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey">
                                            <FilterTrigger
                                                ariaLabel="Start Date"
                                                isOpen={isStartCalendarOpen}
                                                onClick={() =>
                                                    setIsStartCalendarOpen(true)
                                                }
                                                label={
                                                    formatDate(values.startDate) ||
                                                    "Select date"
                                                }
                                            />

                                            {isStartCalendarOpen && (
                                                <CalendarModal
                                                    title="Start Date"
                                                    confirmLabel="Apply"
                                                    value={values.startDate}
                                                    today={today}
                                                    min={minDate}
                                                    max={maxDate}
                                                    onConfirm={(date) => {
                                                        update("startDate")(date);
                                                        setIsStartCalendarOpen(
                                                            false
                                                        );
                                                    }}
                                                    onClose={() =>
                                                        setIsStartCalendarOpen(
                                                            false
                                                        )
                                                    }
                                                />
                                            )}
                                        </div>
                                    </div>

                                    {/* End Date  field*/}
                                    <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                        <label className={LABEL_CLASS}>
                                            End Date
                                        </label>

                                        <div className="relative w-full min-w-0 [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey">
                                            <FilterTrigger
                                                ariaLabel="End Date"
                                                isOpen={isEndCalendarOpen}
                                                onClick={() =>
                                                    setIsEndCalendarOpen(true)
                                                }
                                                label={
                                                    formatDate(values.endDate) ||
                                                    "Select date"
                                                }
                                            />

                                            {isEndCalendarOpen && (
                                                <CalendarModal
                                                    title="End Date"
                                                    confirmLabel="Apply"
                                                    value={values.endDate}
                                                    today={today}
                                                    min={minDate}
                                                    max={maxDate}
                                                    onConfirm={(date) => {
                                                        update("endDate")(date);
                                                        setIsEndCalendarOpen(
                                                            false
                                                        );
                                                    }}
                                                    onClose={() =>
                                                        setIsEndCalendarOpen(
                                                            false
                                                        )
                                                    }
                                                />
                                            )}
                                        </div>
                                    </div>

                                    {/* Slot Duration field */}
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
                                            className="w-full min-w-0 [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey"
                                        />
                                    </div>

                                    {/* Buffer Time field */}
                                    <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                        <label className={LABEL_CLASS}>
                                            Buffer Time
                                        </label>

                                        <FilterDropdown
                                            ariaLabel="Buffer Time"
                                            options={getDropdownOptions(
                                                blockTimeBufferTimes,
                                                "Select Buffer Time"
                                            )}
                                            value={values.bufferTime}
                                            onChange={update("bufferTime")}
                                            className="w-full min-w-0 [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey"
                                        />
                                    </div>

                                    {/* Note field for additonal text */}
                                    <div className="flex min-w-0 flex-col gap-2 md:col-span-2 2xl:gap-[10px]">
                                        <label
                                            htmlFor="recurring-note"
                                            className={LABEL_CLASS}
                                        >
                                            Note (Optional)
                                        </label>

                                        <textarea
                                            id="recurring-note"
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

                                {/* Repeat Indefinitely switch */}
                                <div className="mt-5 2xl:mt-[30px]">
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={values.indefinite}
                                        onClick={() =>
                                            update("indefinite")(
                                                !values.indefinite
                                            )
                                        }
                                        className="flex cursor-pointer items-center gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-biloxi-blue/40"
                                    >
                                        <span
                                            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${values.indefinite
                                                    ? "bg-biloxi-blue"
                                                    : "bg-gray-300"
                                                }`}
                                        >
                                            <span
                                                className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${values.indefinite
                                                        ? "translate-x-[22px]"
                                                        : "translate-x-0.5"
                                                    }`}
                                            />
                                        </span>

                                        <span className={LABEL_CLASS}>
                                            Repeat Indefinitely
                                        </span>
                                    </button>
                                </div>

                                {/* Save and Cancel */}
                                <div className="mt-6 flex flex-col items-center gap-[15px] sm:flex-row sm:justify-center sm:gap-[22px] 2xl:mt-[30px]">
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
                                        onClick={() => navigate(-1)}
                                        className="h-[54px] w-full max-w-[335px] cursor-pointer rounded-[15px] border border-biloxi-blue bg-biloxi-blue/5 font-[Lato] text-base font-normal text-biloxi-blue transition-colors hover:bg-biloxi-blue/10 sm:h-[60px] sm:w-[218px] sm:text-xl"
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

export default AddRecurringSchedule;
