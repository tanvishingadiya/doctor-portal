import { useEffect, useState } from "react";
import { getScheduleRules } from "../../services/doctor/scheduleService";

export const useScheduleRules = () => {
  const [result, setResult] = useState({ rules: [], loading: true, error: "" });
  useEffect(() => {
    const controller = new AbortController();
    getScheduleRules(controller.signal).then(
      (rules) => { if (!controller.signal.aborted) setResult({ rules, loading: false, error: "" }); },
      (error) => {
        if (!controller.signal.aborted) {
          setResult({ rules: [], loading: false, error: error.response?.data?.message || error.message });
        }
      },
    );
    return () => controller.abort();
  }, []);
  const onChange = (id, updated) => setResult((current) => ({
    ...current,
    rules: updated ? current.rules.map((rule) => rule.id === id ? updated : rule)
      : current.rules.filter((rule) => rule.id !== id),
  }));
  return { ...result, onChange };
};
