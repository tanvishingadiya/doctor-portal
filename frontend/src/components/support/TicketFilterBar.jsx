// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useState, useRef, useEffect } from "react";
import calendarIcon from "../../assets/icons/support/calendar_icon.svg";
import searchIcon from "../../assets/icons/support/search_icon.svg";
import { statusOptions, categoryOptions, roleOptions } from "../../data/support/SupportTicketsData.js";
import { dotColors } from "./TicketsStatus.jsx";

// -------------------------------------------------------- Calendar Data -----------------------------------------------//
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const weekDays = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

// -------------------------------------------------------- Common Styles -----------------------------------------------//
// Common styles used by filter buttons, menus and calendar arrows
const buttonStyle =
  "h-12 lg:h-14 px-3.5 bg-white border border-bellflower-blue rounded-xl flex items-center justify-between gap-4 lg:gap-6 text-sm lg:text-base text-black cursor-pointer select-none whitespace-nowrap";
const menuStyle =
  "absolute left-0 top-full mt-2 z-50 bg-white border border-bellflower-blue rounded-xl p-2.5 shadow-lg flex flex-col gap-1";
const itemStyle =
  "flex h-8 cursor-pointer items-center rounded-md px-2 text-sm text-black hover:bg-venerable-white";
const arrowButton =
  "flex h-7 w-7 cursor-pointer items-center justify-center rounded-full hover:bg-venerable-white";

// -------------------------------------------------------- Arrow Component -----------------------------------------------//
// Small arrow that always points down
const Arrow = () => (
  <div className="w-2 h-2 border-r-2 border-b-2 border-black shrink-0 rotate-45 -translate-y-0.5" />
);

// -------------------------------------------------------- Dropdown Component -----------------------------------------------//
// Button with a menu below it
const Dropdown = ({ label, isOpen, onToggle, width, children }) => (
  <div className="relative">
    <button type="button" className={buttonStyle} onClick={onToggle}>
      <span>{label}</span>
      <Arrow />
    </button>
    {isOpen && <div className={`${menuStyle} ${width}`}>{children}</div>}
  </div>
);

// -------------------------------------------------------- Main Component -----------------------------------------------//
const TicketFilterBar = ({
  selectedStatus, setSelectedStatus,
  selectedCategory, setSelectedCategory,
  selectedRole, setSelectedRole,
  showRoleFilter = false,
  searchQuery, setSearchQuery,
  selectedDate, setSelectedDate,
}) => {
  // -------------------------------------------------------- Component States -----------------------------------------------//
  // Name of the open menu ("" means all closed)
  const [openMenu, setOpenMenu] = useState("");

  // Month shown in the calendar
  const [currentDate, setCurrentDate] = useState(new Date(2026, 3, 1));
  const filterRef = useRef(null);

  // -------------------------------------------------------- Outside Click Handler -----------------------------------------------//
  // Close the open menu when user clicks outside
  useEffect(() => {
    const handleClick = (e) => {
      if (!filterRef.current.contains(e.target)) setOpenMenu("");
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  // -------------------------------------------------------- Menu Functions -----------------------------------------------//
  // Open the menu, or close it if it is already open
  const toggleMenu = (name) => setOpenMenu(openMenu === name ? "" : name);

  // Save the selected value and close the menu
  const pick = (setter, value) => {
    setter(value);
    setOpenMenu("");
  };

  // -------------------------------------------------------- Calendar Calculations -----------------------------------------------//
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Day 0 of next month is the last day of this month
  const totalDays = new Date(year, month + 1, 0).getDate();
  const emptyBoxes = (new Date(year, month, 1).getDay() + 6) % 7; // week starts on Monday

  // Empty boxes first, then 1 to totalDays
  const calendarDays = [...Array(emptyBoxes).fill(null), ...Array.from({ length: totalDays }, (_, i) => i + 1)];

  // -------------------------------------------------------- Calendar Functions -----------------------------------------------//
  // step is -1 for previous month and 1 for next month
  const changeMonth = (step) => setCurrentDate(new Date(year, month + step, 1));

  // Format: "09 Apr 2026"
  const selectDate = (day) => {
    const dd = String(day).padStart(2, "0");
    pick(setSelectedDate, `${dd} ${months[month].slice(0, 3)} ${year}`);
  };

  return (
    <div className="relative z-40 flex w-full flex-wrap items-center justify-between gap-3 sm:gap-4 lg:gap-6 font-poppins">
      {/* ----------------------------------------------- Left Side: All Filters ----------------------------------------------- */}
      {/* filterRef is used to detect clicks outside the menus */}
      <div ref={filterRef} className="flex flex-wrap items-center gap-2.5 sm:gap-3 lg:gap-4">

        {/* ----------------------------------------------- Date Filter ----------------------------------------------- */}
        <div className="relative">
          <button type="button" className={buttonStyle} onClick={() => toggleMenu("date")}>
            <div className="flex items-center gap-2 sm:gap-3">
              <img src={calendarIcon} alt="calendar" className="h-5 w-5 lg:h-6 lg:w-6" />
              <span>{selectedDate || "Date"}</span>
            </div>
            <Arrow />
          </button>

          {openMenu === "date" && (
            <div className="absolute left-0 top-full z-50 mt-2 w-72 sm:w-80 rounded-2xl border border-bellflower-blue bg-white p-4 shadow-xl">
              {/* Month name with previous and next buttons */}
              <div className="flex h-8 items-center justify-between">
                <button type="button" onClick={() => changeMonth(-1)} className={arrowButton}>
                  <div className="h-2 w-2 translate-x-0.5 rotate-45 border-b-2 border-l-2 border-black" />
                </button>
                <p className="text-sm font-medium text-liberty-blue">
                  {months[month]} {year}
                </p>
                <button type="button" onClick={() => changeMonth(1)} className={arrowButton}>
                  <div className="h-2 w-2 -translate-x-0.5 rotate-45 border-r-2 border-t-2 border-black" />
                </button>
              </div>

              {/* Week day names */}
              <div className="mt-3 mb-1.5 grid grid-cols-7 text-center text-xs text-dim-grey">
                {weekDays.map((name) => (
                  <div key={name} className="flex h-5 items-center justify-center">{name}</div>
                ))}
              </div>

              {/* Dates (empty boxes have no button) */}
              <div className="grid grid-cols-7 text-center text-xs text-liberty-blue">
                {calendarDays.map((day, index) => (
                  <div key={index} className="flex h-7 items-center justify-center">
                    {day && (
                      <button
                        type="button"
                        onClick={() => selectDate(day)}
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded"
                      >
                        {day}
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* Show only when a date is selected */}
              {selectedDate && (
                <div className="mt-2 text-center">
                  <button
                    type="button"
                    onClick={() => pick(setSelectedDate, "")}
                    className="cursor-pointer text-xs text-biloxi-blue hover:underline"
                  >
                    Clear Date Filter
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ----------------------------------------------- Status Filter ----------------------------------------------- */}
        {/* Status filter (dot color comes from TicketsStatus) */}
        <Dropdown
          label={selectedStatus}
          isOpen={openMenu === "status"}
          onToggle={() => toggleMenu("status")}
          width="w-44"
        >
          {statusOptions.map((option) => (
            <div key={option.label} className={`${itemStyle} gap-2`} onClick={() => pick(setSelectedStatus, option.label)}>
              <div
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                  dotColors[option.label.toLowerCase()] || "border border-bellflower-blue"
                }`}
              />
              <span>{option.label}</span>
            </div>
          ))}
        </Dropdown>

        {/* ----------------------------------------------- Category Filter ----------------------------------------------- */}
        <Dropdown
          label={selectedCategory}
          isOpen={openMenu === "category"}
          onToggle={() => toggleMenu("category")}
          width="w-52"
        >
          {categoryOptions.map((option) => (
            <div key={option} className={itemStyle} onClick={() => pick(setSelectedCategory, option)}>
              {option}
            </div>
          ))}
        </Dropdown>

        {/* ----------------------------------------------- Role Filter ----------------------------------------------- */}
        {/* Role filter (only on pages that need it) */}
        {showRoleFilter && (
          <Dropdown
            label={selectedRole}
            isOpen={openMenu === "role"}
            onToggle={() => toggleMenu("role")}
            width="w-40"
          >
            {roleOptions.map((option) => (
              <div key={option} className={itemStyle} onClick={() => pick(setSelectedRole, option)}>
                {option}
              </div>
            ))}
          </Dropdown>
        )}
      </div>

      {/* ----------------------------------------------- Right Side: Search ----------------------------------------------- */}
      <div className="flex h-12 lg:h-14 w-full lg:w-auto lg:flex-1 lg:min-w-104 lg:max-w-xl items-center gap-2.5 sm:gap-3 rounded-xl border border-bellflower-blue bg-white px-3.5">
        <img src={searchIcon} alt="search" className="h-5 w-5 shrink-0 lg:h-6 lg:w-6" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search tickets by ID, subject, or category"
          className="w-full bg-transparent font-lato text-sm text-liberty-blue outline-none placeholder:text-dim-grey lg:text-base"
        />
      </div>
    </div>
  );
};

export default TicketFilterBar;