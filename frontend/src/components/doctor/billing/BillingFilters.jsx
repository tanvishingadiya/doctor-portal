import { useRef, useState } from "react";

import {
    FilterTrigger,
    FilterOptionList,
    useDismiss,
} from "../appointments/FilterDropdown";

import calendarCheckIcon from "../../../assets/icons/doctor/calendar_check.svg";
import searchIcon from "../../../assets/icons/general/search.svg";
import videoCallIcon from "../../../assets/icons/doctor/video_call.svg";
import audioIcon from "../../../assets/icons/doctor/audio.svg";
import chatIcon from "../../../assets/icons/doctor/type_chat.svg";

// Static date filter options.
const billingDateOptions = [
    { value: "today", label: "Today" },
    { value: "tomorrow", label: "Tomorrow" },
    { value: "thisWeek", label: "This Week" },
];

// Static status filter options with their respective colours.
const billingStatusOptions = [
    {
        value: "Pending",
        label: "Pending",
        dotClass: "bg-retro-vibe",
    },
    {
        value: "Paid",
        label: "Paid",
        dotClass: "bg-liberty-green",
    },
    {
        value: "Failed",
        label: "Failed",
        dotClass: "bg-whero-red",
    },
    {
        value: "Refunded",
        label: "Refunded",
        dotClass: "bg-biloxi-blue",
    },
];

// Static consultation type options with their respective icons.
const billingTypeOptions = [
    {
        value: "Video call",
        label: "Video Call",
        icon: videoCallIcon,
    },
    {
        value: "Audio call",
        label: "Audio",
        icon: audioIcon,
    },
    {
        value: "Chat",
        label: "Chat",
        icon: chatIcon,
    },
];

// Static payment filter options.
const billingPaymentOptions = [
    { value: "selfPay", label: "Self-Pay" },
    { value: "insurance", label: "Insurance" },
    { value: "cashOffline", label: "Cash (Offline)" },
    { value: "onlinePayment", label: "Online Payment" },
];

// Displays the current selection and the existing filter options.
const BillingDropdown = ({
    label,
    value,
    onChange,
    options,
    ariaLabel,
    icon,
    className = "",
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);

    // Closes the dropdown when clicking outside.
    useDismiss(wrapperRef, isOpen, () => setIsOpen(false));

    return (
        <div
            ref={wrapperRef}
            className={`relative min-w-0 ${className}`}
        >
            {/* Dropdown trigger styling */}
            <div className="min-w-0 [&>button]:min-w-0 [&>button]:gap-1 [&>button]:px-2 [&>button>span]:min-w-0 [&>button>span]:flex-1 [&>button>span]:gap-1 [&>button>span>span]:min-w-0 [&>button>span>span]:truncate [&>button>span>span]:text-[12px] [&>button>img]:h-4 [&>button>img]:w-4 min-[776px]:[&>button]:gap-2 min-[776px]:[&>button]:px-3 min-[776px]:[&>button>span]:gap-2 min-[776px]:[&>button>span>span]:text-base min-[776px]:[&>button>img]:h-5 min-[776px]:[&>button>img]:w-5">
                <FilterTrigger
                    ariaLabel={ariaLabel}
                    isOpen={isOpen}
                    onClick={() =>
                        setIsOpen((previous) => !previous)
                    }
                    label={options.find((option) => option.value === value)?.label || label}
                    icon={icon}
                />
            </div>

            {/* Filter options. */}
            {isOpen && (
                <FilterOptionList
                    options={options}
                    selectedValue={value}
                    onSelect={(next) => {
                        onChange(next === value ? "" : next);
                        setIsOpen(false);
                    }}
                    ariaLabel={ariaLabel}
                />
            )}
        </div>
    );
};

// Displays Billing filters and search bar.
const BillingFilters = ({ date, status, type, payment, search, onFilterChange, onSearchChange }) => {
    return (
        <div className="flex w-full min-w-0 flex-wrap items-center gap-3 min-[1280px]:flex-nowrap">

            {/* Four billing dropdowns */}
            <div className="grid w-full min-w-0 grid-cols-2 gap-3 min-[776px]:grid-cols-4 min-[1280px]:w-auto min-[1280px]:flex-none">

                <BillingDropdown
                    ariaLabel="Filter invoices by date"
                    label="All Dates"
                    value={date}
                    onChange={(value) => onFilterChange("date", value)}
                    icon={calendarCheckIcon}
                    options={billingDateOptions}
                    className="w-full min-w-0"
                />

                <BillingDropdown
                    ariaLabel="Filter invoices by status"
                    label="All Status"
                    value={status}
                    onChange={(value) => onFilterChange("status", value)}
                    options={billingStatusOptions}
                    className="w-full min-w-0"
                />

                <BillingDropdown
                    ariaLabel="Filter by consultation type"
                    label="All Type"
                    value={type}
                    onChange={(value) => onFilterChange("type", value)}
                    options={billingTypeOptions}
                    className="w-full min-w-0"
                />

                <BillingDropdown
                    ariaLabel="Filter by payment method"
                    label="All Payments"
                    value={payment}
                    onChange={(value) => onFilterChange("payment", value)}
                    options={billingPaymentOptions}
                    className="w-full min-w-0"
                />
            </div>

            {/* Search bar occupies the remaining width on larger screens */}
            <label className="flex h-[64px] w-full min-w-0 cursor-text items-center gap-[10px] rounded-[14px] border border-bellflower-blue bg-white p-[14px] focus-within:border-biloxi-blue min-[1280px]:ml-auto min-[1280px]:w-auto min-[1280px]:flex-1 min-[1280px]:max-w-[619px]">

                {/* Search icon */}
                <img
                    src={searchIcon}
                    alt=""
                    aria-hidden="true"
                    className="h-6 w-6 shrink-0 object-contain"
                />

                {/* Search input */}
                <input
                    type="search"
                    value={search}
                    maxLength={150}
                    onChange={(event) =>
                        onSearchChange(event.target.value)
                    }
                    placeholder="Patient name & Invoice ID"
                    aria-label="Search by patient name or invoice ID"
                    className="min-w-0 flex-1 bg-transparent font-lato text-sm text-black outline-none placeholder:text-dim-grey sm:text-base"
                />
            </label>
        </div>
    );
};

export default BillingFilters;