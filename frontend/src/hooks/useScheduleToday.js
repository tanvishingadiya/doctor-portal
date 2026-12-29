import { useEffect, useState } from "react";
import { dateKey, shiftDays } from "../utils/doctor/scheduleCalendar";

export default function useScheduleToday() {
    const [today, setToday] = useState(() => dateKey(new Date()));
    useEffect(() => {
        const refresh = () => setToday(dateKey(new Date()));
        const timer = setTimeout(refresh, shiftDays(new Date(), 1).getTime() - Date.now());
        window.addEventListener("focus", refresh);
        return () => {
            clearTimeout(timer);
            window.removeEventListener("focus", refresh);
        };
    }, [today]);
    return today;
}
