import useScheduleToday from "../../../hooks/useScheduleToday";
import { useScheduleRuleSubmit } from "../../../utils/doctor/useScheduleRuleSubmit";
import { getBlockTimeInitialValues } from "../../../formik/initialValues/Schedule.initialvalue";
import { validateBlockTime } from "../../../formik/validationSchema/Schedule.validation";
//imports
import { Formik, Form, ErrorMessage } from "formik";
import { Link, useNavigate } from "react-router-dom";

import FilterDropdown from "../../../components/doctor/appointments/FilterDropdown";
import Button from "../../../components/common/Button";

import { TIME_LABELS } from "../../../utils/doctor/scheduleFormat";

// Static options for the Reason dropdown.
const blockTimeReasons = [
    "Lunch Break",
    "Meeting",
    "Conference",
    "Holiday",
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

// Static options for the Buffer Time dropdown.
const blockTimeBufferTimes = [
    "0 min",
    "5 min",
    "10 min",
    "15 min",
    "20 min",
];


//main page view
const BlockTime = () => {
    const today = useScheduleToday();
    const navigate = useNavigate();
    const submitRule = useScheduleRuleSubmit("block");

    // Convert string to FilterDropdown options
    const getDropdownOptions = (options) =>
        options.map((option) => ({
            value: option,
            label: option,
        }));

    return (
        <div className="w-full min-w-0">
            {/* Breadcrumb */}
            <nav
                aria-label="Breadcrumb"
                className="flex min-h-8 flex-wrap items-center gap-px px-1 font-poppins font-medium text-black 2xl:h-9 2xl:px-[9px]"
            >
                <Link to="/doctor/schedule" className="cursor-pointer text-base hover:underline 2xl:text-[20px]"
                >
                    Schedule
                </Link>

                <span aria-hidden="true" className="text-xl 2xl:text-[24px]">
                    &gt;
                </span>

                <span aria-current="page" className="text-base 2xl:text-[20px]">
                    Block Time
                </span>
            </nav>

            {/* Main form section */}
            <section className="mt-4 w-full min-w-0 rounded-2xl bg-himalayan-white px-4 pb-6 pt-5 sm:px-8 2xl:mt-[23px] 2xl:px-[52px] 2xl:pb-[40px] 2xl:pt-[31px]">
                <h1 className="font-poppins text-lg font-medium text-black 2xl:text-[20px]">
                    Block Time
                </h1>

                <Formik
                    initialValues={getBlockTimeInitialValues()}
                    validate={validateBlockTime}
                    onSubmit={submitRule}
                >
                    {({
                        values, status, isSubmitting,
                        setFieldValue,
                        setFieldTouched,
                    }) => (
                        <Form noValidate>
                {status && <p role="alert" className="py-2 text-red-600">{status}</p>}
                            {/* Form fields */}
                            <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2 2xl:mt-[26px]">
                                {/* Date field */}
                                <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                    <label
                                        htmlFor="block-date"
                                        className="font-poppins text-sm text-black sm:text-base 2xl:text-[18px]"
                                    >
                                        Date
                                    </label>

                                    <input
                                        id="block-date"
                                        name="date"
                                        type="date" min={today}
                                        value={values.date}
                                        onChange={(event) =>
                                            setFieldValue(
                                                "date",
                                                event.target.value
                                            )
                                        }
                                        onBlur={() =>
                                            setFieldTouched("date", true)
                                        }
                                        className="h-14 w-full min-w-0 rounded-[14px] border border-shadow-gargoyle bg-white px-3.5 font-poppins text-base font-normal leading-6 text-dove-grey focus:border-biloxi-blue focus:outline-none 1536:h-16"
                                    />

                                    <ErrorMessage name="date" component="p" className="font-lato text-sm text-red-600" />
                                </div>

                                {/* Reason field */}
                                <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                    <label
                                        htmlFor="block-reason"
                                        className="font-poppins text-sm text-black sm:text-base 2xl:text-[18px]"
                                    >
                                        Reason
                                    </label>

                                    <FilterDropdown
                                        ariaLabel="Reason"
                                        options={getDropdownOptions(
                                            blockTimeReasons
                                        )}
                                        value={values.reason}
                                        onChange={(value) => setFieldValue("reason", value)}
                                        className="w-full min-w-0 [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey"
                                    />

                                    <ErrorMessage name="reason" component="p" className="font-lato text-sm text-red-600" />
                                </div>

                                {/* Start Time  field*/}
                                <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                    <label
                                        htmlFor="block-start"
                                        className="font-poppins text-sm text-black sm:text-base 2xl:text-[18px]"
                                    >
                                        Start Time
                                    </label>

                                    <FilterDropdown timeMenu
                                        ariaLabel="Start Time"
                                        options={getDropdownOptions(TIME_LABELS)}
                                        value={values.startTime}
                                        onChange={(value) => setFieldValue("startTime", value)}
                                        className="w-full min-w-0 [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey"
                                    />
                                </div>

                                {/* End Time field */}
                                <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                    <label
                                        htmlFor="block-end"
                                        className="font-poppins text-sm text-black sm:text-base 2xl:text-[18px]"
                                    >
                                        End Time
                                    </label>

                                    <FilterDropdown timeMenu
                                        ariaLabel="End Time"
                                        options={getDropdownOptions(TIME_LABELS)}
                                        value={values.endTime}
                                        onChange={(value) => setFieldValue("endTime", value)}
                                        className="w-full min-w-0 [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey"
                                    />

                                    <ErrorMessage name="endTime" component="p" className="font-lato text-sm text-red-600" />
                                </div>

                                {/* Slot Duration field*/}
                                <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                    <label
                                        htmlFor="block-slot"
                                        className="font-poppins text-sm text-black sm:text-base 2xl:text-[18px]"
                                    >
                                        Slot Duration
                                    </label>

                                    <FilterDropdown timeMenu
                                        ariaLabel="Slot Duration"
                                        options={getDropdownOptions(
                                            blockTimeSlotDurations
                                        )}
                                        value={values.slotDuration}
                                        onChange={(value) => setFieldValue("slotDuration", value)}
                                        className="w-full min-w-0 [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey"
                                    />
                                </div>

                                {/* Buffer Time field*/}
                                <div className="flex min-w-0 flex-col gap-2 2xl:gap-[10px]">
                                    <label
                                        htmlFor="block-buffer"
                                        className="font-poppins text-sm text-black sm:text-base 2xl:text-[18px]"
                                    >
                                        Buffer Time
                                    </label>

                                    <FilterDropdown timeMenu
                                        ariaLabel="Buffer Time"
                                        options={getDropdownOptions(
                                            blockTimeBufferTimes
                                        )}
                                        value={values.bufferTime}
                                        onChange={(value) => setFieldValue("bufferTime", value)}
                                        className="w-full min-w-0 [&>button>span>span]:!font-poppins [&>button>span>span]:!text-base [&>button>span>span]:!font-normal [&>button>span>span]:!leading-6 [&>button>span>span]:!text-dove-grey"
                                    />
                                </div>

                                {/* Note  field*/}
                                <div className="flex min-w-0 flex-col gap-2 md:col-span-2 2xl:gap-[10px]">
                                    <label
                                        htmlFor="block-note"
                                        className="font-poppins text-sm text-black sm:text-base 2xl:text-[18px]"
                                    >
                                        Note (Optional)
                                    </label>

                                    <textarea
                                        id="block-note"
                                        name="note"
                                        value={values.note}
                                        onChange={(event) =>
                                            setFieldValue(
                                                "note",
                                                event.target.value
                                            )
                                        }
                                        placeholder="Add Note"
                                        className="h-[90px] w-full resize-none rounded-[12px] border border-shadow-gargoyle bg-white px-3 py-3 font-poppins text-base font-normal leading-6 text-dove-grey placeholder:text-dove-grey focus:border-biloxi-blue focus:outline-none sm:pl-[26px] sm:pr-6 2xl:h-[108px] 2xl:py-[15px]"
                                    />
                                </div>
                            </div>

                            {/* Save and Cancel button */}
                            <div className="mt-6 flex flex-col items-center gap-[15px] sm:flex-row sm:justify-center sm:gap-[22px] 2xl:mt-[38px]">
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
                                    className="h-[54px] w-full cursor-pointer rounded-[15px] border border-biloxi-blue bg-biloxi-blue/5 font-[Lato] text-base font-normal text-biloxi-blue transition-colors hover:bg-biloxi-blue/10 sm:h-[60px] sm:w-[218px] sm:text-xl"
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

export default BlockTime;
