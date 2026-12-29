import { dateKey } from "../../../utils/doctor/scheduleCalendar";

import leftArrowIcon from "../../../assets/icons/doctor/leftarrowcalendar.svg";
import rightArrowIcon from "../../../assets/icons/doctor/rightarrowcalendar.svg";

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

// Displays the monthly calendar.
const MonthCalendar = ({
    // Current month being displayed.
    currentDate,
    today,

    // Date that remains highlighted.
    selectedDate,
    onSelect,

    // Moves to the previous month.
    onPrevious,

    // Moves to the next month.
    onNext,
}) => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // Formats the current month and year.
    const monthName = currentDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
    });

    // Monday = 0 ... Sunday = 6.
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Creates calendar cells, including empty spaces before the first day.
    const cells = [
        ...Array(firstWeekday).fill(null),
        ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
    ];

    // Adds empty cells at the end to complete the last week.
    while (cells.length % 7 !== 0) {
        cells.push(null);
    }

    return (
        <section className="min-w-0 rounded-[10px] border border-bellflower-blue bg-white px-4 pb-6 pt-6 sm:px-6 xl:w-[380px] xl:shrink-0 2xl:w-[500px] 2xl:px-9 2xl:pb-[22px] 2xl:pt-8">

            {/* Month title and navigation arrows. */}
            <div className="mb-6 flex items-center justify-between gap-2 2xl:mb-[30px]">

                {/* Previous month button. */}
                <button
                    type="button"
                    aria-label="Previous month"
                    disabled={dateKey(currentDate).slice(0, 7) <= today.slice(0, 7)}
                    onClick={onPrevious}
                    className="disabled:opacity-30 disabled:cursor-not-allowed flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-slate-50"
                >
                    <img
                        src={leftArrowIcon}
                        alt=""
                        aria-hidden="true"
                        className="h-4 w-4 object-contain"
                    />
                </button>

                {/* Current month and year. */}
                <h2 className="text-center font-poppins text-lg font-medium text-black sm:text-xl 2xl:text-[22px]">
                    {monthName}
                </h2>

                {/* Next month button. */}
                <button
                    type="button"
                    aria-label="Next month"
                    onClick={onNext}
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-slate-50"
                >
                    <img
                        src={rightArrowIcon}
                        alt=""
                        aria-hidden="true"
                        className="h-4 w-4 object-contain"
                    />
                </button>
            </div>

            {/* Weekday labels and calendar dates. */}
            <div className="grid grid-cols-7 gap-y-4 font-[Inter] text-base text-black sm:text-lg 2xl:gap-y-[36px] 2xl:text-[20px]">

                {WEEKDAYS.map((weekday) => (
                    <div
                        key={weekday}
                        className="flex h-6 items-center justify-center"
                    >
                        {weekday}
                    </div>
                ))}

                {/* Displays all dates in the current month. */}
                {cells.map((day, index) => {
                    const isSelected =
                        day !== null && day === selectedDate;

                    return (
                        <div
                            key={`${year}-${month}-${index}`}
                            className="flex h-6 items-center justify-center"
                        >
                            {day !== null && (
                                <button type="button" disabled={dateKey(new Date(year, month, day)) < today} onClick={() => onSelect(day)} aria-pressed={isSelected}
                                    aria-label={`${monthName.split(" ")[0]} ${day}, ${year}`}
                                    className={`disabled:opacity-30 disabled:cursor-not-allowed flex h-6 min-w-6 items-center justify-center rounded-[4px] px-0.5 leading-none ${
                                        isSelected
                                            ? "bg-ice-cold-stare"
                                            : ""
                                    }`}
                                >
                                    {day}
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

export default MonthCalendar;
