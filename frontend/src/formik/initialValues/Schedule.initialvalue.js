import { WEEK_DAYS } from "../../utils/doctor/scheduleFormat";

const localDate = (now = new Date()) => now.toLocaleDateString("sv-SE");

export const getAddAvailabilityInitialValues = () => ({
    date: localDate(),
    startTime: "9:00 am",
    endTime: "10:00 am",
    slotDuration: "60 min",
    consultationType: "Video Consultation",
    bufferTime: "10 min",
    maxAppointments: "5",
});

export const getBlockTimeInitialValues = () => ({
    date: localDate(),
    reason: "",
    startTime: "9:00 am",
    endTime: "10:00 am",
    slotDuration: "60 min",
    bufferTime: "10 min",
    note: "",
});

export const getAddExceptionInitialValues = () => ({
    date: localDate(),
    overrideType: "",
    startTime: "9:00 am",
    endTime: "10:00 am",
    slotDuration: "60 min",
    reason: "",
    note: "",
    recurring: true,
});

export const getAddNowInitialValues = () => {
    const now = new Date();
    const today = localDate(now);
    return {
        repeatMode: "custom",
        days: [WEEK_DAYS[(now.getDay() + 6) % 7]],
        startTime: "09:00",
        endTime: "10:00",
        startDate: today,
        endDate: today,
        slotDuration: "60 min",
        bufferTime: "10 min",
        note: "",
        indefinite: true,
    };
};
