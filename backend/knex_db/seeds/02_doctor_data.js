
exports.seed = async function (knex) {

  // Replace 1 with your registered test doctor's doc_id
  const TEST_DOCTOR_ID = 1;

  await knex.transaction(async (trx) => {

    // Check whether the doctor exists
    const doctor = await trx("doctor as d")
      .join("users as u", "d.user_id", "u.id")
      .where("d.doc_id", TEST_DOCTOR_ID)
      .where("u.is_deleted", false)
      .select("d.doc_id")
      .first();

    if (!doctor) {
      throw new Error("Test doctor not found");
    }

    const doctorId = doctor.doc_id;

    // Check whether profile already exists
    const existingProfile = await trx("doctor_profiles")
      .where("doctor_id", doctorId)
      .first();

    if (existingProfile) {
      console.log("Doctor profile already exists. Seed skipped.");
      return;
    }

    // 1. Insert doctor profile
    await trx("doctor_profiles").insert({
      doctor_id: doctorId,

      specialty: "Cardiologist",
      experience_years: 8,
      consultation_fee: 500,
      location: "Ahmedabad",

      languages: JSON.stringify([
        "English",
        "Hindi",
        "Gujarati"
      ]),

      consultation_types: JSON.stringify([
        "Chat",
        "Video"
      ]),

      availability_status: "online",

      rating: 4.8,
      review_count: 120,

      education: "MBBS, MD",
      hospital: "City Hospital",

      about:
        "An experienced cardiologist specializing in heart-related conditions, diagnosis and preventive healthcare.",

      expertise: JSON.stringify([
        "Heart disease management",
        "Hypertension",
        "Preventive cardiology",
        "ECG and cardiac diagnostics",
        "Lifestyle and risk assessment"
      ]),

      treatment_focus: JSON.stringify([
        "Early detection of cardiac conditions",
        "Personalized treatment plans",
        "Long-term heart health management",
        "Patient education"
      ]),

      symptoms: JSON.stringify([
        "Chest pain",
        "High blood pressure",
        "Breathlessness",
        "Palpitations"
      ])
    });

    // 2. Insert doctor services
    await trx("doctor_services").insert([
      {
        doctor_id: doctorId,
        title: "General Consultation",
        description:
          "Complete health evaluation and diagnosis of symptoms.",
        items: JSON.stringify([])
      },
      {
        doctor_id: doctorId,
        title: "Follow-up Consultation",
        description:
          "Review of ongoing treatment and recovery progress.",
        items: JSON.stringify([])
      },
      {
        doctor_id: doctorId,
        title: "Specialty Services",
        description: null,
        items: JSON.stringify([
          "Cardiac risk assessment",
          "Blood pressure management",
          "ECG interpretation",
          "Preventive heart care plans"
        ])
      }
    ]);

    // 3. Insert weekly availability
    await trx("doctor_availability").insert([
      {
        doctor_id: doctorId,
        day_of_week: 1,
        start_time: "10:00:00",
        end_time: "14:00:00"
      },
      {
        doctor_id: doctorId,
        day_of_week: 2,
        start_time: "11:30:00",
        end_time: "15:00:00"
      },
      {
        doctor_id: doctorId,
        day_of_week: 3,
        start_time: "14:00:00",
        end_time: "17:00:00"
      },
      {
        doctor_id: doctorId,
        day_of_week: 5,
        start_time: "16:30:00",
        end_time: "20:00:00"
      }
    ]);

    console.log("Doctor dummy data inserted successfully");

  });
};
