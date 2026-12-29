import calendarIcon from "../../../assets/icons/patient/CalendarCheck.svg";
import downIcon from "../../../assets/icons/patient/down_icon.svg";

import { filterOptions } from "../../../data/patient/Doctor_Data.js";

// Figma pill widths (desktop). Full class names so Tailwind can detect them.
const widthClass = {
  availability: "768:w-[223px]",
  location: "768:w-[156px]",
  specialty: "768:w-[162px]",
  language: "768:w-[169px]",
  consultation: "768:w-[233px]",
  fee: "768:w-[172px]",
  rating: "768:w-[140px]",
};

// Displays one filter dropdown.
const DoctorFilterSelect = ({ filter, value, onChange }) => {
  return (
    <label
      className={`relative block min-w-0 w-full 420:w-auto 768:flex-none ${
        widthClass[filter.key] ?? ""
      }`}
    >

      {/* Calendar icon for Availability (28px, 14px from left) */}
      {filter.key === "availability" && (
        <img
          src={calendarIcon}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute left-[14px] top-1/2 h-7 w-7 -translate-y-1/2"
        />
      )}

      {/* Normal dropdown without Formik */}
      <select
        aria-label={filter.label}
        name={filter.key}
        value={value ?? ""}
        onChange={(event) =>
          onChange(filter.key, event.target.value)
        }
        className={`h-[56px] w-full appearance-none rounded-[14px] border border-bellflower-blue bg-white font-poppins text-[16px] font-normal leading-[24px] text-black outline-none focus:border-royal-blue ${
          filter.key === "availability"
            ? "pl-[54px] pr-[46px]"
            : "pl-[14px] pr-[46px]"
        }`}
      >
        {/* Selecting the empty option clears this filter. */}
        <option value="">{value ? `Clear ${filter.label}` : filter.label}</option>

        {/* Filter options. */}
        {filter.options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
          {optionLabel}
          </option>
        ))}
      </select>

      {/* Dropdown arrow (28px, 14px from right) */}
      <img
        src={downIcon}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-[14px] top-1/2 h-7 w-7 -translate-y-1/2"
      />
    </label>
  );
};

// Displays all doctor filters.
const DoctorFilters = ({ filters, onChange, searchControl }) => {
  return (
    <section
      aria-label="Doctor filters"
      className="flex w-full flex-col gap-[30px]"
    >

      {/* Row 1: gap 32 between pills */}
      <div className="grid w-full grid-cols-1 gap-3 420:grid-cols-2 768:flex 768:flex-wrap 768:gap-4 1280:gap-x-8">
        {filterOptions.slice(0, 5).map((filter) => (
          <DoctorFilterSelect
            key={filter.key}
            filter={filter}
            value={filters[filter.key]}
            onChange={onChange}
          />
        ))}
      </div>

      {/* Row 2: Fee Range + Rating on left, search on right */}
      <div className="flex w-full flex-col gap-3 1280:flex-row 1280:items-center 1280:justify-between 1280:gap-[32px]">

        <div className="grid w-full grid-cols-1 gap-3 420:grid-cols-2 768:flex 768:w-auto 768:flex-wrap 768:gap-4 1280:gap-x-8">
          {filterOptions.slice(5).map((filter) => (
            <DoctorFilterSelect
              key={filter.key}
              filter={filter}
              value={filters[filter.key]}
              onChange={onChange}
            />
          ))}
        </div>

        {/* Search component: 619px wide on desktop like Figma */}
        {searchControl && (
          <div className="w-full min-w-0 1280:ml-auto 1280:flex-1 1280:max-w-[619px]">
            {searchControl}
          </div>
        )}
      </div>
    </section>
  );
};

export default DoctorFilters;
