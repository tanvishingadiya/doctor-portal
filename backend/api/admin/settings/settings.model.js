const db = require("../../../knex_db/db");
const KEY = "default";
const getGlobal = (trx = db) => trx("admin_global_settings").where({ key: KEY }).first();
const updateGlobal = (patch, validateFinalState) => db.transaction(async (trx) => {
  await trx("admin_global_settings").insert({ key: KEY }).onConflict("key").ignore();
  const current = await trx("admin_global_settings").where({ key: KEY }).forUpdate().first();
  const finalState = { ...current, ...patch };
  if (validateFinalState) validateFinalState(finalState);
  await trx("admin_global_settings").where({ key: KEY }).update({ ...patch, updated_at: trx.fn.now() });
  return getGlobal(trx);
});
const getCompliance = (country_code) => db("admin_country_compliance_settings").where({ country_code }).first();
const putCompliance = (country_code, configuration) => db("admin_country_compliance_settings").insert({ country_code, configuration }).onConflict("country_code").merge({ configuration, updated_at: db.fn.now() }).returning("*");
const getPreferences = (admin_user_id) => db("admin_personal_notification_preferences").where({ admin_user_id }).first();
const updatePreferences = (admin_user_id, patch) => db.transaction(async (trx) => {
  await trx("admin_personal_notification_preferences").insert({ admin_user_id, preferences: patch })
    .onConflict("admin_user_id").merge({
      preferences: trx.raw("admin_personal_notification_preferences.preferences || EXCLUDED.preferences"),
      updated_at: trx.fn.now(),
    });
  return trx("admin_personal_notification_preferences").where({ admin_user_id }).first();
});
module.exports = { getGlobal, updateGlobal, getCompliance, putCompliance, getPreferences, updatePreferences };
