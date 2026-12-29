const categories = [

  // ==========================================
  // 1. APPOINTMENTS & CONSULTATIONS
  // ==========================================

  {
    slug: "appointments",
    name: "Appointments & Consultations",
    description: "Booking, rescheduling, cancellations",

    faqs: [
      {
        question: "How do I book an appointment?",
        answer:
          "Go to the Appointments section, select a doctor, choose a time slot, and confirm your booking."
      },
      {
        question: "How can I cancel or reschedule?",
        answer:
          "Open your appointment details. If cancellation or rescheduling is available, select the relevant option and follow the instructions."
      },
      {
        question: "Why was my payment declined?",
        answer:
          "A payment can fail because of bank authorization, insufficient funds, or a connection issue. Check the payment status before trying again."
      },
      {
        question: "How do I join my online consultation?",
        answer:
          "Open your scheduled appointment and use the Join Consultation option when it becomes available."
      }
    ]
  },

  // ==========================================
  // 2. PAYMENTS & BILLING
  // ==========================================

  {
    slug: "payments",
    name: "Payments & Billing",
    description: "Charges, refunds, invoices",

    faqs: [
      {
        question: "What should I do if my payment fails?",
        answer:
          "Check your payment status and bank notification before attempting another payment. Contact support if money was deducted without confirmation."
      },
      {
        question: "How do I request a refund?",
        answer:
          "Open the relevant payment or appointment and check the available refund options. Refund eligibility depends on the applicable policy."
      },
      {
        question: "Where can I find my payment invoice?",
        answer:
          "Check your Payments or Billing section for transaction details and any available invoices."
      }
    ]
  },

  // ==========================================
  // 3. INSURANCE
  // ==========================================

  {
    slug: "insurance",
    name: "Insurance",
    description: "Claims, coverage, approvals",

    faqs: [
      {
        question: "How can I check my insurance coverage?",
        answer:
          "Review the coverage information shown in your insurance section or contact your insurance provider for confirmation."
      },
      {
        question: "How do I check the status of a claim?",
        answer:
          "Check the claims area if it is available in your account, or contact your insurance provider using your claim reference."
      },
      {
        question: "Why is my insurance approval pending?",
        answer:
          "Approval can depend on the insurer's verification process. Check the claim status for updates or contact the provider."
      }
    ]
  },

  // ==========================================
  // 4. RECORDS & REPORTS
  // ==========================================

  {
    slug: "records",
    name: "Records & Reports",
    description: "Medical records, downloads",

    faqs: [
      {
        question: "Where can I view my medical records?",
        answer:
          "Open the Records section to see any consultation notes, prescriptions, lab orders, and reports available to your account."
      },
      {
        question: "How do I download a medical report?",
        answer:
          "Find the report in Records and select its download option if available."
      },
      {
        question: "What if my report is missing?",
        answer:
          "Confirm that the report has been issued and is associated with the correct account, then contact support if it is still missing."
      }
    ]
  },

  // ==========================================
  // 5. DEVICES & MEASUREMENTS
  // ==========================================

  {
    slug: "devices",
    name: "Devices & Measurements",
    description: "Sync issues, tracking data",

    faqs: [
      {
        question: "How can I connect a health device?",
        answer:
          "Open the Devices section and follow the supported device connection instructions."
      },
      {
        question: "Why are my measurements not syncing?",
        answer:
          "Check your device connection and permissions, then try syncing again."
      },
      {
        question: "Can I correct an incorrect measurement?",
        answer:
          "Review the measurement details for an edit or remove option. Availability depends on the device and application settings."
      }
    ]
  },

  // ==========================================
  // 6. PRIVACY & SECURITY
  // ==========================================

  {
    slug: "privacy",
    name: "Privacy & Security",
    description: "Data safety, permissions",

    faqs: [
      {
        question: "How is my personal information protected?",
        answer:
          "Please review the application's Privacy Policy for details about data handling, access, and protection."
      },
      {
        question: "What should I do if I notice suspicious account activity?",
        answer:
          "Change your password if possible and contact support promptly to report the activity."
      },
      {
        question: "How do I manage access permissions?",
        answer:
          "Check the privacy and account settings for available access and permission controls."
      }
    ]
  },

  // ==========================================
  // 7. ACCOUNT & LOGIN
  // ==========================================

  {
    slug: "account",
    name: "Account & Login",
    description: "Login, password, profile",

    faqs: [
      {
        question: "How can I reset my password?",
        answer:
          "Use the Forgot Password option on the login screen and follow the account verification instructions."
      },
      {
        question: "Why can't I log in?",
        answer:
          "Check your login details and internet connection. Use password recovery if needed."
      },
      {
        question: "How do I update my profile?",
        answer:
          "Open your Profile or Account Settings and edit the fields that are available to change."
      }
    ]
  }

];


// ==========================================
// FAQ SEED
// ==========================================

exports.seed = async function (knex) {

  // Allow only explicitly enabled local seed
  if (process.env.HELP_FAQ_SEED !== "1") {

    console.log("Patient Help FAQ seed skipped");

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
      "FAQ seed requires a local development database"
    );

  }

  // Prepare FAQ records
  const records = categories.flatMap(
    (category, categoryIndex) =>

      category.faqs.map((faq, faqIndex) => ({

        category_slug: category.slug,

        category_name: category.name,

        category_description: category.description,

        question: faq.question,

        answer: faq.answer,

        category_order: categoryIndex + 1,

        display_order: faqIndex + 1,

        is_active: true

      }))

  );

  // Insert records without creating duplicates
  await knex("patient_help_faqs")

    .insert(records)

    .onConflict([
      "category_slug",
      "question"
    ])

    .ignore();

  console.log("Patient Help FAQ seed completed");

  console.log(`Categories prepared: ${categories.length}`);

  console.log(`FAQ records prepared: ${records.length}`);

};