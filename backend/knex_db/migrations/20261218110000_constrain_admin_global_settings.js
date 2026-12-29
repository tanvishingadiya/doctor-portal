exports.up = async function (knex) {
  await knex.raw(`
    ALTER TABLE admin_global_settings
      ADD CONSTRAINT admin_global_settings_default_key_check CHECK (key = 'default'),
      ADD CONSTRAINT admin_global_settings_fee_pair_check CHECK (
        (platform_fee_type IS NULL AND platform_fee_amount IS NULL)
        OR (platform_fee_type IS NOT NULL AND platform_fee_amount IS NOT NULL)
      ),
      ADD CONSTRAINT admin_global_settings_percentage_fee_check CHECK (
        platform_fee_type <> 'percentage' OR platform_fee_amount BETWEEN 0 AND 100
      );
  `);
};

exports.down = async function (knex) {
  await knex.raw(`
    ALTER TABLE admin_global_settings
      DROP CONSTRAINT admin_global_settings_default_key_check,
      DROP CONSTRAINT admin_global_settings_fee_pair_check,
      DROP CONSTRAINT admin_global_settings_percentage_fee_check;
  `);
};
