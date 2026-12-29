import useScheduleToday from "../../../hooks/useScheduleToday";
import RuleManager from "../../../components/doctor/schedule/RuleManager";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

import DayScheduleCard from "../../../components/doctor/schedule/DayScheduleCard";
import MonthCalendar from "../../../components/doctor/schedule/MonthCalendar";
import ScheduleListCard from "../../../components/doctor/schedule/ScheduleListCard";
import ScheduleToolbar from "../../../components/doctor/schedule/ScheduleToolbar";

import { dateKey, rulesForDay, scheduleListRows } from "../../../utils/doctor/scheduleCalendar";
import { useScheduleRules } from "../../../utils/doctor/useScheduleRules";

// Returns the number of days in the given month.
const getDaysInMonth = (date) =>
    new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

const MonthlyView = () => {
    const today = useScheduleToday();
    const navigate = useNavigate();
    const { rules, loading, error, onChange } = useScheduleRules();
    const { exceptions, recurring } = scheduleListRows(rules);

    // Stores the month currently displayed in the calendar.
    const [currentDate, setCurrentDate] = useState(() => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
    });

    // Stores the day highlighted in the calendar.
    const [chosenDay, setSelectedDate] = useState(() => new Date().getDate());
    const month = dateKey(currentDate).slice(0, 7);
    const selectedDate = month < today.slice(0, 7) ? null
        : month === today.slice(0, 7) ? Math.max(chosenDay ?? 1, Number(today.slice(-2)))
        : chosenDay;

    // Changes the displayed month using the navigation arrows.
    const changeMonth = (offset) => {
        const nextDate = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth() + offset,
            1
        );

        setCurrentDate(nextDate);

        // Keeps the highlighted day if it exists in the new month.
        setSelectedDate((selected) =>
            selected !== null && selected <= getDaysInMonth(nextDate)
                ? selected
                : null
        );
    };

    // Formats the selected date for the schedule heading.
    const dateLabel =
        selectedDate !== null
            ? new Date(
                  currentDate.getFullYear(),
                  currentDate.getMonth(),
                  selectedDate
              ).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
              })
            : "";

    return (
        <div className="flex w-full min-w-0 max-w-full flex-col gap-4 2xl:gap-[28px]">

            {/* Month calendar and selected day's schedule. */}
            <section className="flex min-w-0 flex-col gap-4 rounded-2xl bg-himalayan-white p-2.5 sm:p-4 2xl:gap-[21px] 2xl:px-[19px] 2xl:pb-[40px] 2xl:pt-[22px]">

                <ScheduleToolbar view="monthly" />

                <div className="flex min-w-0 flex-col gap-4 xl:flex-row xl:items-start 2xl:gap-[33px]">

                    <MonthCalendar
                        currentDate={currentDate}
                        today={today}
                        selectedDate={selectedDate}
                        onSelect={setSelectedDate}
                        onPrevious={() => changeMonth(-1)}
                        onNext={() => changeMonth(1)}
                    />

                    {selectedDate !== null ? (
                        <DayScheduleCard
                            dateLabel={dateLabel}
                            schedule={rulesForDay(rules, new Date(currentDate.getFullYear(), currentDate.getMonth(), selectedDate))}
                            emptyMessage={loading ? "Loading schedule…" : error || "No schedule items are available for this date."}
                        />
                    ) : (
                        <section className="flex min-h-64 min-w-0 flex-1 items-center justify-center rounded-[10px] border border-bellflower-blue bg-white p-6 text-center">
                            <p className="font-lato text-sm text-dim-grey">
                                Select a date to view the schedule.
                            </p>
                        </section>
                    )}
                </div>
            </section>

            {!loading && !error && <RuleManager rules={rules} onChange={onChange} />}
            <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2 2xl:gap-[15px]">

                <ScheduleListCard
                    title="Exceptions"
                    buttonLabel="Add Exception"
                    rows={exceptions}
                    onAdd={() =>
                        navigate("/doctor/schedule/add-exception")
                    }
                />

                <ScheduleListCard
                    title="Recurring Schedule"
                    buttonLabel="Add New"
                    rows={recurring}
                    onAdd={() =>
                        navigate("/doctor/schedule/recurring-schedule")
                    }
                />
            </div>
        </div>
    );
};

export default MonthlyView;
