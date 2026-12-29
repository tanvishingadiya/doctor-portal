import useScheduleToday from "../../../hooks/useScheduleToday";
import { useState } from "react";
import { deleteScheduleRule, updateScheduleRule } from "../../../services/doctor/scheduleService";
import { WEEK_DAYS } from "../../../utils/doctor/scheduleFormat";
import { dateKey } from "../../../utils/doctor/scheduleCalendar";

const numbers = {
  slot_duration_minutes: "Slot length (minutes)",
  buffer_minutes: "Buffer (minutes)",
  max_appointments: "Maximum appointments",
};
const localTime = (value) => {
  const date = new Date(value);
  return dateKey(date) + "T" + date.toTimeString().slice(0, 8);
};
const title = (rule) => rule.kind === "recurring_availability"
  ? `${rule.weekdays.map(day => WEEK_DAYS[day - 1]).join(", ")} · ${rule.start_time.slice(0, 5)} – ${rule.end_time.slice(0, 5)} (${rule.time_zone}) · ${rule.start_date} – ${rule.end_date || "ongoing"}`
  : [new Date(rule.start_at).toLocaleString(), new Date(rule.end_at).toLocaleString()].join(" – ");

function readRule(form, rule) {
  const fields = new FormData(form);
  const data = { kind: rule.kind, ...Object.fromEntries(fields) };
  for (const key of Object.keys(numbers)) {
    if (key in data) data[key] = Number(data[key]);
  }
  if (rule.kind === "recurring_availability") {
    data.weekdays = fields.getAll("weekdays").map(Number);
    data.end_date ||= null;
    data.time_zone = rule.time_zone;
  } else {
    for (const key of ["start_at", "end_at"]) {
      data[key] = new Date(data[key]).toISOString().replace(".000Z", "Z");
    }
  }
  if (rule.kind === "exception") data.apply_to_recurring = fields.has("apply_to_recurring");
  return data;
}

function RuleFields({ rule }) {
  const today = useScheduleToday();
  const input = (key, label, type, options = {}) => (
    <label key={key} className="grid gap-1">{label}
      <input className="rounded border p-2" name={key} type={type} required
        min={type === "date" ? today : type === "datetime-local" ? today + "T00:00" : undefined}
        defaultValue={rule[key] ?? ""} {...options} />
    </label>
  );
  const select = (key, label, choices) => (
    <label className="grid gap-1">{label}
      <select className="rounded border p-2" name={key} defaultValue={rule[key]}>
        {choices.map(value => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
      </select>
    </label>
  );
  return <div className="grid gap-3 sm:grid-cols-2">
    {rule.kind === "recurring_availability" ? <>
      <fieldset className="sm:col-span-2">
        <legend>Repeat on ({rule.time_zone})</legend>
        {WEEK_DAYS.map((day, i) => <label key={day} className="mr-3 inline-flex gap-1">
          <input type="checkbox" name="weekdays" value={i + 1} defaultChecked={rule.weekdays.includes(i + 1)} />{day}
        </label>)}
      </fieldset>
      {input("start_date", "Start date", "date", { readOnly: rule.start_date < today })}
      {input("end_date", "End date (optional)", "date", { required: false })}
      {input("start_time", "Start time", "time", { defaultValue: rule.start_time.slice(0, 5) })}
      {input("end_time", "End time", "time", { defaultValue: rule.end_time.slice(0, 5) })}
    </> : <>
      {input("start_at", "Start (local time)", "datetime-local", { step: 1, defaultValue: localTime(rule.start_at) })}
      {input("end_at", "End (local time)", "datetime-local", { step: 1, defaultValue: localTime(rule.end_at) })}
    </>}
    {Object.entries(numbers).map(([key, label]) => rule[key] != null &&
      input(key, label, "number", { min: key === "buffer_minutes" ? 0 : 1 }))}
    {rule.consultation_type && select("consultation_type", "Consultation", ["video", "audio", "in_person"])}
    {rule.kind === "exception" && <>
      {select("override_type", "Override", ["unavailable", "limited_slots", "custom_hours", "extra_availability"])}
      <label><input name="apply_to_recurring" type="checkbox" defaultChecked={rule.apply_to_recurring} /> Apply to recurring schedule</label>
    </>}
    {rule.reason != null && input("reason", "Reason", "text", { maxLength: 255 })}
    {rule.kind !== "availability" && <label className="grid gap-1">Note
      <textarea className="rounded border p-2" name="note" defaultValue={rule.note || ""} maxLength={2000} />
    </label>}
  </div>;
}

export default function RuleManager({ rules, onChange }) {
  const [action, setAction] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const choose = (next) => {
    setAction(next);
    setError("");
    setNotice("");
  };
  const submit = async (event, rule) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (action.remove) {
        await deleteScheduleRule(rule.id);
        onChange(rule.id, null);
      } else {
        const updated = await updateScheduleRule(rule.id, readRule(event.currentTarget, rule));
        onChange(rule.id, updated);
      }
      setNotice(action.remove ? "Rule deleted." : "Changes saved.");
      setAction(null);
    } catch (err) {
      const response = err.response?.data;
      setError(response?.errors?.map(item => item.message).join(". ") || response?.message || err.message);
    } finally {
      setBusy(false);
    }
  };
  return <details className="rounded-2xl bg-himalayan-white p-5">
    <summary className="cursor-pointer font-semibold">Manage schedule rules ({rules.length})</summary>
    <p role="status" className="mt-2">{notice}</p>
    {!rules.length && <p>No saved rules.</p>}
    {rules.map(rule => <section key={rule.id} className="border-t py-3 text-sm">
      <div className="flex flex-wrap items-center gap-4">
        <div className="mr-auto">
          <strong className="capitalize">{(rule.override_type || rule.kind).replaceAll("_", " ")}</strong>
          <p>{title(rule)}</p>
          {rule.reason && <p>{rule.reason}</p>}
        </div>
        {!action && <>
          <button type="button" className="underline" onClick={() => choose({ id: rule.id })}>Edit</button>
          <button type="button" className="text-red-700" onClick={() => choose({ id: rule.id, remove: true })}>Delete</button>
        </>}
      </div>
      {action?.id === rule.id && <form className="mt-3" onSubmit={event => submit(event, rule)}>
        {rule.kind === "recurring_availability" && <p className="mb-2 font-semibold">This affects the entire recurring series.</p>}
        {action.remove ? <p>Delete this rule permanently?</p> : <RuleFields rule={rule} />}
        {error && <p role="alert" className="text-red-700">{error}</p>}
        <div className="mt-4 flex gap-4">
          <button disabled={busy} className={action.remove ? "text-red-700" : "font-semibold"} type="submit">
            {busy ? "Working…" : action.remove ? "Confirm delete" : "Save changes"}
          </button>
          <button disabled={busy} type="button" onClick={() => choose(null)}>Cancel</button>
        </div>
      </form>}
    </section>)}
  </details>;
}
