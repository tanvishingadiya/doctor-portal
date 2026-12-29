const bcrypt = require("bcrypt"); // Use "bcryptjs" if that is what's in package.json

exports.seed = async function (knex) {
  const adminEmail = process.env.ADMIN_EMAIL || "admin@telemed.com";
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@12345";

  await knex.transaction(async (trx) => {
    // 1. Check if the admin user already exists (makes the seed safe to re-run)
    let user = await trx("users").where({ email: adminEmail }).first();

    if (!user) {
      const hashedPassword = await bcrypt.hash(adminPassword, 12);

      const [insertedUser] = await trx("users")
        .insert({
          first_name: "System",
          last_name: "Admin",
          email: adminEmail,
          phone: "9000000001",
          password: hashedPassword,
          role_id: 1, // Admin role in roles table
          status: "active",
          is_verified: true,
          is_email_verified: true,
          is_2fa_enabled: false,
          is_deleted: false,
          token_version: 0,
        })
        .returning("*");

      user = insertedUser;
    }

    // 2. Ensure the linked row exists in the admin table
    const existingAdmin = await trx("admin").where({ user_id: user.id }).first();

    if (!existingAdmin) {
      await trx("admin").insert({
        user_id: user.id,
        role_id: 1,
      });
    }
  });
};