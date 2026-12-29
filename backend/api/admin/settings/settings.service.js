const model = require("./settings.model");
const fields = {
  consultation: ["default_consultation_duration_minutes", "default_buffer_duration_minutes"],
  fees: ["platform_fee_type", "platform_fee_amount", "currency"],
  otp: ["otp_expiry_minutes", "otp_max_attempts", "otp_resend_cooldown_seconds"],
};
const camel = (key) => key.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const snake = (key) => key.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`);
const format = (row) => Object.fromEntries(Object.entries(fields).map(([section, names]) => [section, Object.fromEntries(names.map((name) => [camel(name), row?.[name] ?? null]))]));
const getSettings = async () => {
  const row = await model.getGlobal();
  return format(row || { otp_expiry_minutes: 10, otp_max_attempts: 5, otp_resend_cooldown_seconds: 60 });
};
const patchSection = async (section, patch) => {
  const databasePatch = Object.fromEntries(Object.entries(patch).map(([key, value]) => [snake(key), value]));
  const validateFinalState = section === "fees" ? (state) => {
    const typeConfigured = state.platform_fee_type !== null && state.platform_fee_type !== undefined;
    const amountConfigured = state.platform_fee_amount !== null && state.platform_fee_amount !== undefined;
    if (typeConfigured !== amountConfigured) {
      const error = new Error("Platform fee type and amount must both be configured");
      error.status = 400;
      throw error;
    }
    if (typeConfigured && state.platform_fee_type === "percentage" && Number(state.platform_fee_amount) > 100) {
      const error = new Error("Percentage fee must be between 0 and 100");
      error.status = 400;
      throw error;
    }
  } : undefined;
  const row = await model.updateGlobal(databasePatch, validateFinalState);
  return format(row)[section];
};
const getCompliance = async (code) => { const row = await model.getCompliance(code); return row ? { countryCode: row.country_code, configuration: row.configuration } : null; };
const putCompliance = async (code, configuration) => { const [row] = await model.putCompliance(code, configuration); return { countryCode: row.country_code, configuration: row.configuration }; };
const getPreferences = async (id) => (await model.getPreferences(id))?.preferences || {};
const updatePreferences = async (id, patch) => (await model.updatePreferences(id, patch)).preferences;
module.exports = { getSettings, patchSection, getCompliance, putCompliance, getPreferences, updatePreferences };
