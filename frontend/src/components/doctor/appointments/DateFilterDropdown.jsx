import { useRef, useState } from "react";
import CalendarModal from "../../modal/CalendarModal";
import { FilterOptionList, FilterTrigger, useDismiss } from "./FilterDropdown";
import { formatLabel } from "../../../utils/doctor/dateUtils";

const DateFilterDropdown = ({
    options,
    value,
    customDate,
    onChange,
    today,
    min,
    max,
    icon,
    ariaLabel,
    className = "",
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const wrapperRef = useRef(null);

    const selected = options.find((option) => option.value === value) ?? options[0];

    // With a custom date applied, the button shows that date instead of "Custom date"
    const buttonLabel =
        value === "custom" && customDate ? formatLabel(customDate) : selected.label;

    // Close on outside click or Escape (only while the menu is open)
    useDismiss(wrapperRef, isOpen, () => setIsOpen(false));

    // A quick option was chosen; "Custom date" swaps the menu for the calendar popup
    const handleSelect = (optionValue) => {
        setIsOpen(false);
        if (optionValue === "custom") {
            setIsCalendarOpen(true);
            return;
        }
        onChange(optionValue, "");
    };

    // The calendar popup's button
    const handleApply = (iso) => {
        onChange("custom", iso);
        setIsCalendarOpen(false);
    };

    return (
        <div ref={wrapperRef} className={`relative ${className}`}>
            <FilterTrigger
                ariaLabel={ariaLabel}
                isOpen={isOpen}
                onClick={() => setIsOpen((open) => !open)}
                label={buttonLabel}
                icon={icon}
            />

            {isOpen && (
                <FilterOptionList
                    options={options}
                    selectedValue={selected.value}
                    onSelect={handleSelect}
                    ariaLabel={ariaLabel}
                />
            )}

            {isCalendarOpen && (
                <CalendarModal
                    title="Custom date"
                    confirmLabel="Apply"
                    value={value === "custom" ? customDate : ""}
                    today={today}
                    min={min}
                    max={max}
                    onConfirm={handleApply}
                    onClose={() => setIsCalendarOpen(false)}
                />
            )}
        </div>
    );
};

export default DateFilterDropdown;
