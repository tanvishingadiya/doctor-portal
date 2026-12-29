import emptyIcon from "../../../assets/icons/patient/empty_icon.svg";
import DoctorFilters from "./DoctorFilters";

import DoctorSearch from "./DoctorSearch";
// DoctorEmpty component receives data and functions through props
const DoctorEmpty = ({
  message = "No matching doctors found. Refine your search criteria.",
  filters,
  onFilterChange,
  searchText = "",
  onSearchChange,
  onClearFilters,

  // Additional Tailwind CSS classes
  className = "",
}) => (

  // Main container for the empty doctor page
  <div
    className={`flex min-h-[calc(100vh-200px)] w-full min-w-0 flex-col bg-white p-3 sm:p-4 ${className}`}
  >
    {/* Display doctor filters only when filters and onFilterChange are available */}
    {filters && onFilterChange && (
      <DoctorFilters
        filters={filters}
        onChange={onFilterChange}
        onClear={onClearFilters}
      />
    )}

    {/* Display search bar only when onSearchChange function is available */}
    {onSearchChange && (
      <div className="mt-2 flex justify-end">
        <div className="w-full max-w-sm">

          {/* Search component receives current search text and change function */}
          <DoctorSearch value={searchText} onChange={onSearchChange} />
        </div>
      </div>
    )}

    {/* Empty state section displayed when no doctors are available */}
    <section className="flex min-h-[480px] flex-1 flex-col items-center justify-center px-5 py-10 text-center xl:min-h-0">

      {/* Display empty state image */}
      <img src={emptyIcon}
        alt="No doctors found"
        className="h-64 w-64 shrink-0 object-contain sm:h-80 sm:w-80 xl:h-96 xl:w-96"
      />
      {/* Display message below the empty state image */}
      <p className="mt-[10px] w-full max-w-[484px] min-h-[24px] font-lato text-[20px] font-medium leading-[100%] tracking-[0%] text-textGrey opacity-100">
        {message}
      </p>
    </section>
  </div>
);
export default DoctorEmpty;