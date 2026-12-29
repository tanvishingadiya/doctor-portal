
// -------------------------------------------------------- All Imports -------------------------------------------------------- //
import { useState } from "react";

import leftArrow from "../../../assets/icons/patient/left_arrow.svg";
import rightArrow from "../../../assets/icons/patient/right_arrow.svg";

import {
  MONTH_NAMES,
  formatLong,
  getDaysInMonth,
  getWeekday,
  monthIndex,
  parseISO,
  shiftMonth,
  toISO,
} from "../../../utils/doctor/dateUtils";

// -------------------------------------------------------- Calendar Data -------------------------------------------------------- //

// Days displayed in the calendar header.
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

// Default selected date.
const DEFAULT_DATE = "2026-03-18";

// -------------------------------------------------------- Calendar Component -------------------------------------------------------- //
const Calendar = ({
  selected = "",
  onSelect,
  today = DEFAULT_DATE,
  min = "2026-02-01",
  max = "2026-04-30",
}) => {

  // Use the selected date or the default date.
  const activeSelection = selected || DEFAULT_DATE;

  // Get the initial year and month.
  const initial = parseISO(selected || DEFAULT_DATE) ?? parseISO(DEFAULT_DATE);

  // Track the month and year displayed in the calendar.
  const [view, setView] = useState({
    year: initial.year,
    month: initial.month,
  });

  // Convert the minimum and maximum dates into date objects.
  const minimumDate = parseISO(min);
  const maximumDate = parseISO(max);

  // Get the month indexes for navigation limits.
  const minimumIndex = monthIndex(minimumDate.year, minimumDate.month);
  const maximumIndex = monthIndex(maximumDate.year, maximumDate.month);

  // Get the currently displayed month index.
  const viewIndex = monthIndex(view.year, view.month);

  // Get the first date of the displayed month.
  const firstDay = toISO(view.year, view.month, 1);

  // Calculate empty cells before the first day.
  const offset = (getWeekday(firstDay) + 6) % 7;

  // Get the total number of days in the displayed month.
  const days = getDaysInMonth(view.year, view.month);

  // Create calendar cells with empty spaces and dates.
  const cells = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: days }, (_, index) => index + 1),
  ];

  // Complete the last week with empty cells.
  while (cells.length % 7) {
    cells.push(null);
  }

  return (
    <section
      aria-label="Choose a date"
      style={{ "--color-charcoal-tone": "var(--color-graphite)" }}
      className="mx-auto flex aspect-square w-full flex-col items-center rounded-[10px] border border-bellflower-blue bg-white px-[clamp(12px,7.2%,36px)] py-[12px]"
    >
      {/* -------------------------------------------------------- Calendar Header -------------------------------------------------------- */}
      {/* Display month navigation and the current month name. */}
      <div className="mb-[clamp(16px,6%,30px)] flex h-[44px] w-full shrink-0 items-center justify-between gap-3">

        {/* Go to the previous month. */}
        <button
          type="button"
          aria-label="Previous month"
          disabled={viewIndex <= minimumIndex}
          onClick={() =>
            setView((current) => shiftMonth(current.year, current.month, -1))
          }
          className="flex h-11 w-[18px] shrink-0 items-center justify-center disabled:opacity-30"
        >
          <img src={leftArrow} alt="" className="h-auto w-auto" />
        </button>

        {/* Display the selected month and year. */}
        <h2
          aria-live="polite"
          className="m-0 text-center font-poppins text-[clamp(18px,4.4vw,22px)] font-medium leading-[33px] text-black"
        >
          {MONTH_NAMES[view.month - 1]} {view.year}
        </h2>

        {/* Go to the next month. */}
        <button
          type="button"
          aria-label="Next month"
          disabled={viewIndex >= maximumIndex}
          onClick={() =>
            setView((current) => shiftMonth(current.year, current.month, 1))
          }
          className="flex h-11 w-[18px] shrink-0 items-center justify-center disabled:opacity-30"
        >
          <img src={rightArrow} alt="" className="h-auto w-auto" />
        </button>
      </div>

      {/* -------------------------------------------------------- Calendar Dates -------------------------------------------------------- */}
      {/* Display weekdays and dates in a seven-column layout. */}
      <div
        role="grid"
        aria-label={`${MONTH_NAMES[view.month - 1]} ${view.year}`}
        className="flex min-h-0 w-full flex-1 flex-col justify-between"
      >

        {/* Display weekday names. */}
        <div role="row" aria-label="Weekdays" className="grid grid-cols-7">
          {WEEKDAYS.map((weekday) => (
            <span
              key={weekday}
              role="columnheader"
              className="flex h-6 items-center justify-center font-inter text-[clamp(14px,4vw,20px)] text-black"
            >
              {weekday}
            </span>
          ))}
        </div>

        {/* Display all weeks of the selected month. */}
        {Array.from({ length: cells.length / 7 }, (_, row) => (
          <div role="row" key={row} className="grid grid-cols-7">

            {/* Display each date in the current week. */}
            {cells.slice(row * 7, row * 7 + 7).map((day, column) => {

              // Add an empty cell when there is no date.
              if (!day) {
                return (
                  <span
                    role="gridcell"
                    key={`empty-${row}-${column}`}
                    className="h-6 w-6"
                  />
                );
              }

              // Convert the current date into ISO format.
              const iso = toISO(view.year, view.month, day);

              // Check the selected date and today's date.
              const isSelected = activeSelection === iso;
              const isToday = today === iso;

              // Disable dates outside the allowed range and default date.
              const isOutOfRange =
                iso < min || iso > max || iso !== DEFAULT_DATE;

              return (
                <div
                  role="gridcell"
                  aria-selected={isSelected}
                  key={iso}
                  className="flex h-6 items-center justify-center"
                >
                  {/* Select a date from the calendar. */}
                  <button
                    type="button"
                    disabled={isOutOfRange}
                    aria-label={formatLong(iso)}
                    aria-current={isToday ? "date" : undefined}
                    onClick={() => onSelect?.(iso)}
                    className={`flex h-6 w-6 items-center justify-center rounded-[4px] font-inter text-[20px] font-normal leading-[24px] text-black ${
                      isSelected
                        ? "bg-ice-cold-stare"
                        : isToday
                          ? "border border-[var(--color-charcoal-tone)]"
                          : ""
                    }`}
                  >
                    {day}
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </section>
  );
};

export default Calendar;
