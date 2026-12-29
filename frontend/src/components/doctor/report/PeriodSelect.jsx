import FilterDropdown from "../appointments/FilterDropdown";
const PERIOD_OPTIONS = [
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
    { value: "yearly", label: "Yearly" },
];

const PeriodSelect = ({ label, value = "monthly", onChange }) => (
        <FilterDropdown
            ariaLabel={`${label} period`}
            options={PERIOD_OPTIONS}
            value={value}
            onChange={onChange}
            className="shrink-0"
        />
    );

export default PeriodSelect;
