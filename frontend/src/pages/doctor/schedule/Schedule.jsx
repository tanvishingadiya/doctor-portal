import useScheduleToday from "../../../hooks/useScheduleToday";
import RuleManager from "../../../components/doctor/schedule/RuleManager";
//imports
import { useNavigate } from "react-router-dom";

import ScheduleListCard from "../../../components/doctor/schedule/ScheduleListCard";
import ScheduleToolbar from "../../../components/doctor/schedule/ScheduleToolbar";
import WeeklyGrid from "../../../components/doctor/schedule/WeeklyGrid";

import { useState } from "react";
import { useLocation } from "react-router-dom";
import { dateKey, mondayOf, rulesForDay, scheduleListRows, shiftDays } from "../../../utils/doctor/scheduleCalendar";
import { formatDate, WEEK_DAYS } from "../../../utils/doctor/scheduleFormat";
import { useScheduleRules } from "../../../utils/doctor/useScheduleRules";
// Main page for the weekly schedule.
const Schedule = () => {
    const today = useScheduleToday();
    // Navigation between schedule pages.
    const navigate = useNavigate();
    const { state } = useLocation();
    const [week, setWeek] = useState(() =>
        mondayOf(state?.savedDate ? new Date(state.savedDate + "T00:00:00") : new Date())
    );
    const { rules, loading, error, onChange } = useScheduleRules();
    const { exceptions, recurring } = scheduleListRows(rules);
    const dailyRules = WEEK_DAYS.map((_, index) => rulesForDay(rules, shiftDays(week, index)));
    const labels = new Map(dailyRules.flat().map((rule) => [rule.range, rule.start + " – " + rule.end]));
    const ranges = [...labels.keys()].sort();
    const slots = ranges.map((range) => dailyRules.map((day) => day.filter((rule) => rule.range === range)));

    // Opens the Add Exception page.
    const openAddException = () =>
        navigate("/doctor/schedule/add-exception");

    // Opens the Recurring Schedule page.
    const openRecurringSchedule = () =>
        navigate("/doctor/schedule/recurring-schedule");

    return (
        <div className="flex w-full min-w-0 max-w-full flex-col gap-4 2xl:gap-[28px]">

            {/* Weekly calendar. */}
            <section className="flex min-w-0 flex-col gap-4 rounded-2xl bg-himalayan-white p-2.5 sm:p-4 2xl:gap-[18px] 2xl:px-[19px] 2xl:pb-[54px] 2xl:pt-[22px]">

                <ScheduleToolbar view="weekly" />

                <div className="flex flex-wrap items-center gap-4">
                    <button type="button" disabled={dateKey(week) <= today} className="disabled:cursor-not-allowed disabled:opacity-40" onClick={() => setWeek(shiftDays(week, -7))}>Previous week</button>
                    <h2>{formatDate(dateKey(week))} – {formatDate(dateKey(shiftDays(week, 6)))}</h2>
                    <button type="button" onClick={() => setWeek(shiftDays(week, 7))}>Next week</button>
                </div>
                {state?.savedDate && <p role="status">Schedule rule saved.</p>}
                {loading && <p role="status">Loading schedule…</p>}
                {error && <p role="alert" className="text-red-600">{error}</p>}
                {!loading && !error && !ranges.length && <p>No saved rules for this week.</p>}
                {ranges.length > 0 && (
                    <WeeklyGrid days={WEEK_DAYS} timeSlots={ranges.map((range) => labels.get(range))} slots={slots} />
                )}
            </section>

            {!loading && !error && <RuleManager rules={rules} onChange={onChange} />}
            <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2 2xl:gap-[15px]">

                <ScheduleListCard
                    title="Exceptions"
                    buttonLabel="Add Exception"
                    rows={exceptions}
                    onAdd={openAddException}
                />

                <ScheduleListCard
                    title="Recurring Schedule"
                    buttonLabel="Add New"
                    rows={recurring}
                    onAdd={openRecurringSchedule}
                />
            </div>
        </div>
    );
};

export default Schedule;
