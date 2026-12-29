/**
 * scheduleFormat.js  (Doctor portal helpers)
 * ---------------------------------------------------------------------------
 * Small helpers shared by the Doctor > Schedule form pages
 * (Add Availability, Block Time, Add Exception, Add Recurring Schedule).
 */

/** Time choices in steps (default 30 min) -> [{ label: "9:30 am", minutes: 570 }, ...] */
export const buildTimeOptions = (stepMinutes = 30) => {
    const options = [];

    for (let minutes = 0; minutes < 24 * 60; minutes += stepMinutes) {
        const hour24 = Math.floor(minutes / 60);
        const minute = minutes % 60;
        const suffix = hour24 >= 12 ? "pm" : "am";
        const hour12 = hour24 % 12 || 12;

        options.push({
            label: `${hour12}:${String(minute).padStart(2, "0")} ${suffix}`,
            minutes,
        });
    }

    return options;
};

export const TIME_OPTIONS = buildTimeOptions(30);
export const TIME_LABELS = TIME_OPTIONS.map((option) => option.label);

/** "9:30 am" -> 570 (returns -1 when the label is unknown) */
export const minutesOf = (label) =>
    TIME_OPTIONS.find((option) => option.label === label)?.minutes ?? -1;

/** "2026-03-20" -> "Mar 20, 2026" */
export const formatDate = (isoDate) => {
    if (!isoDate) return "";

    const [year, month, day] = isoDate.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

/** "14:30" -> "2:30 pm" */
export const formatTime = (value) => {
    if (!value) return "";

    const [hour24, minute] = value.split(":").map(Number);
    const suffix = hour24 >= 12 ? "pm" : "am";
    const hour12 = hour24 % 12 || 12;

    return `${hour12}:${String(minute).padStart(2, "0")} ${suffix}`;
};

export const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
