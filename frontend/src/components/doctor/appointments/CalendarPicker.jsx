
import { useState } from "react";
import caretIcon from "../../../assets/icons/doctor/caret_down.svg";

import {
  MONTH_NAMES,
  clampDate,
  formatLong,
  getDaysInMonth,
  getWeekday,
  isWithinRange,
  monthIndex,
  parseISO,
  shiftMonth,
  toISO,
} from "../../../utils/doctor/dateUtils";


// Week starts from Monday as shown in the Figma design.
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

// Convert weekday index so Monday becomes 0 and Sunday becomes 6.
const getMondayIndex = (iso) => (getWeekday(iso) + 6) % 7;



const CalendarPicker = ({ selected, onSelect, today, min, max }) => {
  // Show the selected month first, otherwise show today's month.
  // Keep the starting date within the allowed date range.
  const startISO =
    selected && isWithinRange(selected, min, max)
      ? selected
      : clampDate(today, min, max);

  const start = parseISO(startISO);


  // Store the month and year currently displayed.
  const [view, setView] = useState({
    year: start.year,
    month: start.month,
  });

  // Get the minimum and maximum allowed dates.
  const minParts = parseISO(min);
  const maxParts = parseISO(max);

  // Check whether the previous and next month buttons should work.
  const canGoPrev =
    monthIndex(view.year, view.month) >
    monthIndex(minParts.year, minParts.month);

  const canGoNext =
    monthIndex(view.year, view.month) <
    monthIndex(maxParts.year, maxParts.month);


  // Get the number of empty cells before the first day of the month.
  const firstDay = toISO(view.year, view.month, 1);

  const cells = Array.from(
    { length: getMondayIndex(firstDay) },
    () => null
  );

  // Add all dates of the current month.
  for (
    let day = 1;
    day <= getDaysInMonth(view.year, view.month);
    day += 1
  ) {
    cells.push({
      day,
      iso: toISO(view.year, view.month, day),
    });
  }

  // Fill up to six weeks (42 cells) so every month has the same height.
  while (cells.length < 42) {
    cells.push(null);
  }

  // Divide calendar cells into rows of seven days.
  const weeks = Array.from(
    { length: cells.length / 7 },
    (_, row) => cells.slice(row * 7, row * 7 + 7)
  );


  // Move to the previous or next month.
  const changeMonth = (amount) => {
    setView(shiftMonth(view.year, view.month, amount));
  };

  // Common styling for both month navigation buttons.
  const arrowClass =
    "flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors hover:bg-himalayan-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-biloxi-blue disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent";


  return (
    <div className="w-full rounded-xl border border-bellflower-blue bg-white p-3 640:p-5">

      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          disabled={!canGoPrev}
          onClick={() => changeMonth(-1)}
          className={arrowClass}
        >
          <img
            src={caretIcon}
            alt=""
            aria-hidden="true"
            className="h-5 w-5 rotate-90"
          />
        </button>

        <p
          aria-live="polite"
          className="m-0 font-poppins text-base font-medium text-black 640:text-2xl"
        >
          {MONTH_NAMES[view.month - 1]} {view.year}
        </p>

        <button
          type="button"
          aria-label="Next month"
          disabled={!canGoNext}
          onClick={() => changeMonth(1)}
          className={arrowClass}
        >
          <img
            src={caretIcon}
            alt=""
            aria-hidden="true"
            className="h-5 w-5 -rotate-90"
          />
        </button>
      </div>

      <div
        role="grid"
        aria-label={`${MONTH_NAMES[view.month - 1]} ${view.year}`}
      >
        <div role="row" className="grid grid-cols-7">
          {WEEKDAYS.map((label) => (
            <span
              key={label}
              role="columnheader"
              className="py-1 text-center font-poppins text-sm text-black 640:py-3 640:text-xl"
            >
              {label}
            </span>
          ))}
        </div>

        {weeks.map((week, row) => (
          <div key={row} role="row" className="grid grid-cols-7">
            {week.map((cell, column) => {
              // Show an empty cell where there is no date.
              if (!cell) {
                return <div key={column} role="gridcell" className="h-10 640:h-[63px]" />;
              }

              // Check the selected date, today's date and disabled dates.
              const isSelected = cell.iso === selected;
              const isToday = cell.iso === today;
              const isDisabled = !isWithinRange(cell.iso, min, max);

              return (
                <div
                  key={cell.iso}
                  role="gridcell"
                  aria-selected={isSelected}
                  className="flex justify-center"
                >
                  <button
                    type="button"
                    disabled={isDisabled}
                    aria-label={formatLong(cell.iso)}
                    aria-current={isToday ? "date" : undefined}
                    onClick={() => onSelect(cell.iso)}
                    className="group flex h-10 w-full cursor-pointer items-center justify-center font-poppins text-base text-black focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-biloxi-blue disabled:cursor-not-allowed disabled:text-tender-light-blue 640:h-[63px] 640:text-xl"
                  >
                    <span
                      className={`rounded-md px-2 py-0.5 transition-colors group-enabled:group-hover:bg-ghost-blue ${
                        isSelected
                          ? "bg-pale-blue group-enabled:group-hover:bg-pale-blue"
                          : ""
                      } ${
                        isToday && !isSelected
                          ? "border border-biloxi-blue"
                          : ""
                      }`}
                    >
                      {cell.day}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CalendarPicker;