import { useNavigate } from "react-router-dom";
import { saveScheduleRule } from "../../services/doctor/scheduleService";
import { minutesOf, WEEK_DAYS } from "./scheduleFormat";

const consultationTypes = { "Video Consultation": "video", "Audio Consultation": "audio", "In-person": "in_person" };
const toMinutes = (label) => Number.parseInt(label, 10);
const timeStamp = (date, label) => {
  const minutes = minutesOf(label);
  const clock = [Math.floor(minutes / 60), minutes % 60]
    .map((part) => String(part).padStart(2, "0")).join(":");
  return new Date(`${date}T${clock}`).toISOString().replace(".000Z", "Z");
};

export const toScheduleRule = (kind, values) => {
  const slot_duration_minutes = toMinutes(values.slotDuration);
  const buffer_minutes = toMinutes(values.bufferTime);
  if (kind === "recurring_availability") {
    return {
      kind, slot_duration_minutes, buffer_minutes,
      weekdays: values.days.map((day) => WEEK_DAYS.indexOf(day) + 1),
      start_date: values.startDate,
      end_date: values.indefinite ? null : values.endDate,
      start_time: values.startTime,
      end_time: values.endTime,
      time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      note: values.note,
    };
  }
  const window = {
    kind, slot_duration_minutes,
    start_at: timeStamp(values.date, values.startTime),
    end_at: timeStamp(values.date, values.endTime),
  };
  if (kind === "availability") {
    return { ...window, buffer_minutes, max_appointments: Number(values.maxAppointments),
      consultation_type: consultationTypes[values.consultationType] };
  }
  if (kind === "block") return { ...window, buffer_minutes, reason: values.reason, note: values.note };
  return { ...window, reason: values.reason, note: values.note,
    override_type: values.overrideType.toLowerCase().replaceAll(" ", "_"),
    apply_to_recurring: values.recurring };
};

export const useScheduleRuleSubmit = (kind) => {
  const navigate = useNavigate();
  return async (values, { setStatus }) => {
    setStatus(null);
    try {
      await saveScheduleRule(toScheduleRule(kind, values));
      navigate("/doctor/schedule", { state: { savedDate: values.date || values.startDate } });
    } catch (error) {
      const response = error.response?.data;
      const fields = response?.errors?.map(({ field, message }) => `${field}: ${message}`);
      setStatus(fields?.join(". ") || response?.message || error.message);
    }
  };
};
