const bcrypt = require("bcrypt");

exports.seed = async function (knex) {

  // Allow only explicitly enabled test seeding
  if (process.env.RECORDS_TEST_SEED !== "1") {
    return;
  }

  // Verify local development database
  const { rows } = await knex.raw(`
    SELECT current_database() AS db,
           host(inet_server_addr()) AS host
  `);

  if (
    process.env.NODE_ENV === "production" ||
    rows[0].db !== "telemedicine_db" ||
    !["127.0.0.1", "::1", null].includes(rows[0].host)
  ) {
    throw new Error(
      "Test seed requires a local development database"
    );
  }

  // Read test password
  const password = process.env.RECORDS_TEST_PASSWORD;

  if (!password || password.length < 12) {
    throw new Error(
      "Set RECORDS_TEST_PASSWORD with at least 12 characters"
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await knex.transaction(async (trx) => {

    // Find existing roles
    const patientRole = await trx("roles")
      .where("name", "Patient")
      .first();

    const doctorRole = await trx("roles")
      .where("name", "Doctor")
      .first();

    if (!patientRole || !doctorRole) {
      throw new Error("Patient or Doctor role not found");
    }

    // Test accounts
    const testUsers = [

      {
        first_name: "Demo",
        last_name: "Patient",
        email: "records.patient@example.test",
        phone: "9000000101",
        role_id: patientRole.id,
        profileTable: "patient"
      },

      {
        first_name: "Demo",
        last_name: "Doctor",
        email: "records.doctor@example.test",
        phone: "9000000102",
        role_id: doctorRole.id,
        profileTable: "doctor"
      }

    ];

    for (const testUser of testUsers) {

      const {
        profileTable,
        ...userData
      } = testUser;

      // Check whether test account already exists
      let user = await trx("users")
        .where("email", userData.email)
        .first();

      if (user) {

        if (
          user.role_id !== userData.role_id ||
          user.phone !== userData.phone ||
          user.first_name !== userData.first_name ||
          user.last_name !== userData.last_name ||
          user.is_deleted ||
          user.status !== "active" ||
          !user.is_email_verified ||
          !(await bcrypt.compare(password, user.password))
        ) {
          throw new Error(
            "Existing account does not match test fixture"
          );
        }

      } else {

        // Check phone collision
        const existingPhone = await trx("users")
          .where("phone", userData.phone)
          .first();

        if (existingPhone) {
          throw new Error("Test phone already exists");
        }

        // Create verified local test account
        [user] = await trx("users")
          .insert({

            ...userData,

            password: hashedPassword,

            is_verified: true,

            is_email_verified: true,

            is_2fa_enabled: false,

            is_deleted: false,

            status: "active",

            token_version: 0

          })
          .returning("*");

      }

      // Check corresponding master profile
      const profile = await trx(profileTable)
        .where("user_id", user.id)
        .first();

      // Create profile if missing
      if (!profile) {

        await trx(profileTable).insert({
          user_id: user.id
        });

      }

    }

  });

  console.log("Records test users created successfully");

};