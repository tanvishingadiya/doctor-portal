import { useEffect, useRef, useState } from "react";
import chipRemoveIcon from "../../../assets/icons/doctor/chip_remove.svg?no-inline";
import caretDownIcon from "../../../assets/icons/doctor/caret_down.svg";

export const useDismiss = (ref, isActive, onDismiss) => {
    useEffect(() => {
        if (!isActive) return undefined;

        const handleOutsideClick = (event) => {
            if (ref.current && !ref.current.contains(event.target)) onDismiss();
        };
        const handleEscape = (event) => {
            if (event.key === "Escape") onDismiss();
        };

        document.addEventListener("mousedown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);
        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
        // onDismiss is a fresh closure every render; only the open state decides when to listen
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isActive]);
};

export const FilterTrigger = ({ ariaLabel, isOpen, onClick, label, icon }) => (
    <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={onClick}
        className="flex h-14 w-full cursor-pointer items-center justify-between gap-6 rounded-[14px] border border-bellflower-blue bg-white px-3.5 text-left transition-colors hover:border-biloxi-blue/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue 640:gap-8 1536:h-16"
    >
        <span className="flex w-full items-center gap-3">
            {icon && <img src={icon} alt="" aria-hidden="true" className="h-6 w-6 shrink-0 1536:h-7 1536:w-7" />}
            <span className="truncate font-poppins text-base leading-none text-black">{label}</span>
        </span>
        <img
            src={caretDownIcon}
            alt=""
            aria-hidden="true"
            className={`h-6 w-6 shrink-0 transition-transform 1536:h-7 1536:w-7 ${isOpen ? "rotate-180" : ""}`}
        />
    </button>
);

export const FilterOptionList = ({ options, selectedValue, onSelect, ariaLabel, timeMenu }) => (
    <ul
        role="listbox"
        aria-label={ariaLabel}
        className={`absolute left-0 top-full z-20 mt-2 min-w-full rounded-[14px] border border-bellflower-blue bg-white shadow-lg ${
            timeMenu ? "max-h-[calc(18rem+2px)] overflow-y-auto overscroll-contain [&>li>button]:h-12" : "overflow-hidden py-1"
        }`}
    >
        {options.map((option) => {
            const isSelected = option.value === selectedValue;

            return (
                <li key={option.value} role="option" aria-selected={isSelected}>
                    <button
                        type="button"
                        onClick={() => onSelect(option.value)}
                        className={`flex w-full cursor-pointer items-center gap-3 whitespace-nowrap px-4 py-3 text-left font-poppins text-base transition-colors hover:bg-himalayan-white ${
                            isSelected ? "bg-ghost-blue font-medium text-biloxi-blue" : "text-black"
                        }`}
                    >
                        {option.dotClass && (
                            <span aria-hidden="true" className={`h-3.5 w-3.5 shrink-0 rounded-full ${option.dotClass}`} />
                        )}
                        {option.icon && (
                            <img src={option.icon} alt="" aria-hidden="true" className="h-6 w-6 shrink-0 object-contain" />
                        )}
                        {option.label}
                    </button>
                </li>
            );
        })}
    </ul>
);

const FilterDropdown = ({ options, value, onChange, icon, ariaLabel, timeMenu = false, className = "", multiple = false, selectedValues = [], onRemove }) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);

    // The option that is currently selected (falls back to the first one)
    const selected = options.find((option) => option.value === value) ?? options[0];

    // Close the menu on outside click or on the Escape key (only while open)
    useDismiss(wrapperRef, isOpen, () => setIsOpen(false));

    // Pick an option, tell the parent and close the menu
    const handleSelect = (optionValue) => {
        if (multiple) {
            if (!selectedValues.includes(optionValue)) onChange(optionValue);
            return;
        }
        onChange(optionValue);
        setIsOpen(false);
    };

    const selectedOptions = options.filter((option) => selectedValues.includes(option.value));

    return (
        <div ref={wrapperRef} className={`relative ${className}`}>
            {multiple ? (
                <div className="flex min-h-[56px] w-full items-stretch justify-between rounded-[10px] border border-overcast-concrete bg-white 640:min-h-[65px]">
                    <div className="flex min-h-[40px] w-full flex-1 flex-wrap content-center items-center gap-2 px-3 py-2 640:gap-4 640:px-5">
                        {selectedOptions.map((option) => (
                            <span key={option.value} className="inline-flex h-7 max-w-full shrink-0 items-center gap-1.5 rounded-full bg-alpine-white px-3 font-lato text-sm leading-[19px] text-contemporary-blue 640:h-8 640:gap-4 640:px-[14px] 640:text-base">
                                <span className="whitespace-nowrap">{option.label}</span>
                                <button
                                    type="button"
                                    aria-label={`Remove ${option.label}`}
                                    onClick={() => onRemove?.(option.value)}
                                    className="cursor-pointer text-contemporary-blue hover:text-space-explorer"
                                >
                                    <img src={chipRemoveIcon} alt="" aria-hidden="true" className="h-4 w-4 640:h-5 640:w-5" />
                                </button>
                            </span>
                        ))}
                    </div>
                    <button
                        type="button"
                        aria-label={ariaLabel}
                        aria-haspopup="listbox"
                        aria-expanded={isOpen}
                        onClick={() => setIsOpen((open) => !open)}
                        className="flex h-[56px] w-[56px] shrink-0 cursor-pointer items-center justify-center rounded-r-[10px] border-l border-brushed-metal text-black hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue 640:h-[63px] 640:w-[83px]"
                    >
                        <img src={caretDownIcon} alt="" aria-hidden="true" className={`h-5 w-5 transition-transform 640:h-6 640:w-6 ${isOpen ? "rotate-180" : ""}`} />
                    </button>
                </div>
            ) : (
                <FilterTrigger
                    ariaLabel={ariaLabel}
                    isOpen={isOpen}
                    onClick={() => setIsOpen((open) => !open)}
                    label={selected.label}
                    icon={icon}
                />
            )}

            {isOpen && !multiple && (
                <FilterOptionList
                    options={options}
                    selectedValue={selected.value}
                    timeMenu={timeMenu}
                    onSelect={handleSelect}
                    ariaLabel={ariaLabel}
                />
            )}
            {isOpen && multiple && (
                <ul
                    role="listbox"
                    aria-label={ariaLabel}
                    className="absolute left-0 top-full z-30 mt-1 max-h-52 min-w-full overflow-y-auto rounded-[10px] border border-mischka bg-white p-2 shadow-lg"
                >
                    {options.map((option) => {
                        const isSelected = selectedValues.includes(option.value);

                        return (
                            <li key={option.value} role="option" aria-selected={isSelected}>
                                <button
                                    type="button"
                                    disabled={isSelected}
                                    onClick={() => handleSelect(option.value)}
                                    className={`block w-full whitespace-nowrap rounded-md px-3 py-2 text-left font-lato text-base ${
                                        isSelected ? "cursor-not-allowed text-gray-400" : "cursor-pointer text-black hover:bg-alpine-white"
                                    }`}
                                >
                                    {option.label}
                                    {isSelected ? " (Selected)" : ""}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
};

export default FilterDropdown;
