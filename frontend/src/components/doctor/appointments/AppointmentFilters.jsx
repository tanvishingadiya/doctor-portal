import { Field, Form, useFormikContext } from "formik";
import DateFilterDropdown from "./DateFilterDropdown";
import FilterDropdown from "./FilterDropdown";

import calendarCheckIcon from "../../../assets/icons/doctor/calendar_check.svg";
import searchIcon from "../../../assets/icons/general/search.svg";

import { APPOINTMENT_STATUS } from "./StatusBadge";
import { APPOINTMENT_TYPE } from "./RequestDetailsCard";
const dateFilterOptions = [
    { value: "today", label: "Today" },
    { value: "tomorrow", label: "Tomorrow" },
    { value: "all", label: "All Dates" },
    { value: "custom", label: "Custom date" },
];
const statusFilterOptions = [
    { value: "all", label: "All Status" },
    ...Object.entries(APPOINTMENT_STATUS).map(([value, { label, dotClass }]) => ({ value, label, dotClass })),
];
const typeFilterOptions = [
    { value: "all", label: "All Type" },
    ...Object.entries(APPOINTMENT_TYPE).map(([value, { label, icon }]) => ({ value, label, icon })),
];

const AppointmentFilters = ({ today, dateLimits }) => {
    const { values: filters, setFieldValue, setValues } = useFormikContext();

    const handleDateChange = (value, customDate = "") => {
        setValues({ ...filters, date: value, customDate });
    };

    return (
        <Form noValidate className="flex w-full flex-wrap items-center gap-3">
            <div className="flex w-full flex-wrap items-center gap-3 640:w-auto">
                <DateFilterDropdown
                    ariaLabel="Filter by date"
                    icon={calendarCheckIcon}
                    options={dateFilterOptions}
                    value={filters.date}
                    customDate={filters.customDate}
                    onChange={handleDateChange}
                    today={today}
                    min={dateLimits.min}
                    max={dateLimits.max}
                    className="w-full 640:w-auto"
                />

                <FilterDropdown
                    ariaLabel="Filter by status"
                    options={statusFilterOptions}
                    value={filters.status}
                    onChange={(value) => setFieldValue("status", value)}
                    className="w-full 640:w-auto"
                />

                <FilterDropdown
                    ariaLabel="Filter by type"
                    options={typeFilterOptions}
                    value={filters.type}
                    onChange={(value) => setFieldValue("type", value)}
                    className="w-full 640:w-auto"
                />
            </div>

            <label className="ml-auto flex h-12 w-full flex-[1_1_320px] cursor-text 1024:w-[41%] 1024:flex-none items-center gap-2 rounded-[14px] border border-bellflower-blue bg-white px-3 focus-within:border-biloxi-blue 640:h-14 640:px-3.5 1536:h-16">
                <img
                    src={searchIcon}
                    alt=""
                    aria-hidden="true"
                    className="h-6 w-6 shrink-0 object-contain"
                />

                <Field
                    type="search"
                    name="search"
                    placeholder="Patient name & Appointment ID"
                    aria-label="Search by patient name or appointment ID"
                    className="w-full flex-1 bg-transparent caret-black font-lato text-sm text-black outline-none placeholder:text-dim-grey 640:text-base"
                />
            </label>
        </Form>
    );
};

export default AppointmentFilters;
