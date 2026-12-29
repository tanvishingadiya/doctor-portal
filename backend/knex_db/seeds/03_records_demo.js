// -------------------------------------------------------- All Imports -------------------------------------------------------- //
const {
  storeEncryptedFile,
  readEncryptedFile,
  deleteStoredFile
} = require("../../api/patient/records/records.storage");


// -------------------------------------------------------- Generate Demo PDF -------------------------------------------------------- //

// Generate a valid synthetic PDF document for testing.
const createPdf = (label) => {

  const content = `BT
/F1 18 Tf
50 750 Td
(DEMO - FOR TESTING ONLY) Tj
0 -35 Td
(${label}) Tj
ET
`;

  const objects = [

    "<< /Type /Catalog /Pages 2 0 R >>",

    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",

    "<< /Type /Page /Parent 2 0 R " +
    "/MediaBox [0 0 595 842] " +
    "/Resources << /Font << /F1 4 0 R >> >> " +
    "/Contents 5 0 R >>",

    "<< /Type /Font /Subtype /Type1 " +
    "/BaseFont /Helvetica >>",

    `<< /Length ${Buffer.byteLength(content)} >>
stream
${content}endstream`

  ];

  let pdf = "%PDF-1.4\n";

  const offsets = [0];

  objects.forEach((object, index) => {

    offsets.push(Buffer.byteLength(pdf));

    pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;

  });

  const xrefOffset = Buffer.byteLength(pdf);

  pdf += `xref\n0 ${offsets.length}\n`;

  pdf += "0000000000 65535 f \n";

  offsets.slice(1).forEach((offset) => {

    pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;

  });

  pdf += `trailer
<< /Size ${offsets.length} /Root 1 0 R >>
startxref
${xrefOffset}
%%EOF
`;

  return Buffer.from(pdf, "utf8");

};


// -------------------------------------------------------- Records Demo Seed -------------------------------------------------------- //

// Insert synthetic records and encrypted demo documents.
exports.seed = async function (knex) {

  // Allow demo seeding only when explicitly enabled.
  if (process.env.RECORDS_TEST_SEED !== "1") {

    console.log("Records demo seed skipped");

    return;

  }

  // Verify that the seed is using the local development database.
  const { rows } = await knex.raw(`
    SELECT
      current_database() AS db,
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

  // Track newly created files for cleanup when seeding fails.
  const createdFiles = [];

  let transactionBodyCompleted = false;

  try {

    await knex.transaction(async (trx) => {

      // Prevent simultaneous execution of the demo seed.
      await trx.raw(
        "SELECT pg_advisory_xact_lock(?)",
        [6121403]
      );


      // -------------------------------------------------------- Find Test Patient And Doctor -------------------------------------------------------- //

      const patient = await trx("patient as p")
        .join("users as u", "p.user_id", "u.id")
        .where("u.email", "records.patient@example.test")
        .select("p.patient_id")
        .first();

      const doctor = await trx("doctor as d")
        .join("users as u", "d.user_id", "u.id")
        .where("u.email", "records.doctor@example.test")
        .select("d.doc_id")
        .first();

      if (!patient || !doctor) {

        throw new Error(
          "Run 02_test_users.js first"
        );

      }

      const patient_id = patient.patient_id;

      const doc_id = doctor.doc_id;


      // -------------------------------------------------------- Common Insert Helper -------------------------------------------------------- //

      // Insert a record only when it does not already exist.
      const ensure = async (
        table,
        key,
        values = {}
      ) => {

        const existing = await trx(table)
          .where(key)
          .first();

        if (existing) {

          return existing;

        }

        const [record] = await trx(table)
          .insert({
            ...key,
            ...values
          })
          .returning("*");

        return record;

      };


      // -------------------------------------------------------- Encrypted File Insert Helper -------------------------------------------------------- //

      // Store an encrypted demo file and its database metadata.
      const ensureFile = async (
        table,
        key,
        values,
        file
      ) => {

        const existing = await trx(table)
          .where(key)
          .first();

        // Preserve existing records without creating duplicate files.
        if (existing) {

          // Verify that active records have a readable encrypted file.
          if (!existing.is_deleted) {

            if (!existing.file_key) {

              throw new Error(
                `Missing file reference in ${table}`
              );

            }

            const storedFile = await readEncryptedFile(
              existing.file_key,
              table,
              patient_id
            );

            if (
              storedFile.length !== Number(existing.file_size)
            ) {

              throw new Error(
                `Stored file size mismatch in ${table}`
              );

            }

          }

          return existing;

        }

        // Encrypt and store the demo document locally.
        const fileKey = await storeEncryptedFile(
          file,
          table,
          patient_id
        );

        // Track the newly created encrypted file.
        createdFiles.push({
          fileKey,
          category: table
        });

        // Insert only file metadata and the encrypted file reference.
        const [record] = await trx(table)
          .insert({
            ...key,
            ...values,
            file_size: file.length,
            file_key: fileKey
          })
          .returning("*");

        return record;

      };


      // -------------------------------------------------------- Common Document Helper -------------------------------------------------------- //

      // Create an encrypted document for the selected parent record.
      const addDocument = async (
        parentColumn,
        parentId,
        filename,
        label
      ) => {

        const file = createPdf(label);

        return ensureFile(
          "records_documents",
          {
            [parentColumn]: parentId
          },
          {
            original_filename: filename,
            mime_type: "application/pdf"
          },
          file
        );

      };


      // -------------------------------------------------------- 1. Consultations -------------------------------------------------------- //

      const consultation1 = await ensure(
        "consultations",
        {
          patient_id,
          doc_id,
          consultation_date:
            "2026-12-10T10:30:00+05:30"
        },
        {
          description: "Demo routine health checkup",
          status: "Completed"
        }
      );

      const consultation2 = await ensure(
        "consultations",
        {
          patient_id,
          doc_id,
          consultation_date:
            "2026-12-12T11:00:00+05:30"
        },
        {
          description: "Demo follow-up consultation",
          status: "Completed"
        }
      );


      // -------------------------------------------------------- 2. Prescriptions -------------------------------------------------------- //

      const prescription = await ensure(
        "prescriptions",
        {
          patient_id,
          doc_id,
          prescription_date:
            "2026-12-12T11:00:00+05:30"
        },
        {
          expiry_date: "2027-01-12",
          notes: "Demo prescription for testing only",
          status: "Active"
        }
      );


      // -------------------------------------------------------- 3. Prescription Items -------------------------------------------------------- //

      const medicines = [
        "Demo Medicine A",
        "Demo Medicine B",
        "Demo Medicine C"
      ];

      for (const medicine_name of medicines) {

        await ensure(
          "prescription_items",
          {
            prescription_id:
              prescription.prescription_id,

            medicine_name
          },
          {
            dosage: null,
            frequency: null,
            duration: null,
            instructions:
              "Dummy record - not for clinical use"
          }
        );

      }


      // -------------------------------------------------------- 4. Lab Orders -------------------------------------------------------- //

      const completedOrder = await ensure(
        "lab_orders",
        {
          patient_id,
          doc_id,
          test_name: "Demo Blood Test Package",
          order_date: "2026-12-10T09:00:00+05:30"
        },
        {
          lab_name: "Demo Diagnostic Lab",

          sample_type: "Home Visit",

          sample_scheduled_at:
            "2026-12-11T08:00:00+05:30",

          instructions:
            "Demo lab instructions for testing only",

          status: "Completed"
        }
      );

      const pendingOrder = await ensure(
        "lab_orders",
        {
          patient_id,
          doc_id,
          test_name: "Demo Health Checkup Package",
          order_date: "2026-12-13T10:00:00+05:30"
        },
        {
          lab_name: "Demo Diagnostic Lab",

          sample_type: "Home Visit",

          sample_scheduled_at:
            "2027-01-15T09:00:00+05:30",

          instructions:
            "Demo instructions for reschedule testing",

          status: "Pending"
        }
      );


      // -------------------------------------------------------- 5. Lab Order Tracking -------------------------------------------------------- //

      const stages = [
        "Ordered",
        "Sample Scheduled",
        "Sample Collected",
        "Processing",
        "Report Ready",
        "Delivered"
      ];

      const completedDates = [
        "2026-12-10T09:00:00+05:30",
        "2026-12-10T10:00:00+05:30",
        "2026-12-11T08:00:00+05:30",
        "2026-12-11T11:00:00+05:30",
        "2026-12-12T09:00:00+05:30",
        "2026-12-12T10:00:00+05:30"
      ];

      // Insert completed lab tracking stages.
      for (let i = 0; i < stages.length; i++) {

        await ensure(
          "lab_order_tracking",
          {
            lab_order_id:
              completedOrder.lab_order_id,

            stage: stages[i]
          },
          {
            stage_order: i + 1,

            status: "Completed",

            event_at: completedDates[i],

            estimated_at: null,

            description: `${stages[i]} completed`
          }
        );

      }

      const estimatedDates = [
        null,
        "2027-01-15T09:00:00+05:30",
        "2027-01-15T09:00:00+05:30",
        "2027-01-15T12:00:00+05:30",
        "2027-01-16T10:00:00+05:30",
        "2027-01-16T12:00:00+05:30"
      ];

      // Insert pending lab tracking stages.
      for (let i = 0; i < stages.length; i++) {

        await ensure(
          "lab_order_tracking",
          {
            lab_order_id:
              pendingOrder.lab_order_id,

            stage: stages[i]
          },
          {
            stage_order: i + 1,

            status:
              i === 0
                ? "Completed"
                : i === 1
                  ? "In Progress"
                  : "Pending",

            event_at:
              i === 0
                ? "2026-12-13T10:00:00+05:30"
                : null,

            estimated_at: estimatedDates[i],

            description: `Demo ${stages[i]} stage`
          }
        );

      }


      // -------------------------------------------------------- 6. Medical Reports -------------------------------------------------------- //

      const report1 = createPdf(
        "Demo Blood Test Report"
      );

      const report2 = createPdf(
        "Demo X-Ray Report"
      );

      // Store the encrypted blood test report.
      await ensureFile(
        "medical_reports",
        {
          patient_id,
          title: "Demo Blood Test Report"
        },
        {
          report_type: "Lab Report",

          report_date: "2026-12-12",

          record_type: "General Record",

          provider: "Demo Diagnostic Lab",

          notes: "Synthetic report for testing",

          original_filename: "demo-blood-test.pdf",

          mime_type: "application/pdf",

          status: "Normal",

          uploaded_at:
            "2026-12-12T12:00:00+05:30"
        },
        report1
      );

      // Store the encrypted X-Ray report.
      await ensureFile(
        "medical_reports",
        {
          patient_id,
          title: "Demo X-Ray Report"
        },
        {
          report_type: "X-Ray",

          report_date: "2026-12-13",

          record_type: "General Record",

          provider: "Demo Diagnostic Lab",

          notes: "Demo imaging report",

          original_filename: "demo-xray.pdf",

          mime_type: "application/pdf",

          status: "Review Required",

          uploaded_at:
            "2026-12-13T12:00:00+05:30"
        },
        report2
      );


      // -------------------------------------------------------- 7. Payments -------------------------------------------------------- //

      const payment = await ensure(
        "payments",
        {
          patient_id,

          invoice_number: "DEMO-INV-001"
        },
        {
          payment_date:
            "2026-12-12T12:30:00+05:30",

          amount: "500.00",

          currency: "INR",

          method: "UPI",

          status: "Paid"
        }
      );

      await ensure(
        "payments",
        {
          patient_id,

          payment_date:
            "2026-12-13T12:30:00+05:30"
        },
        {
          amount: "800.00",

          currency: "INR",

          method: "Card",

          invoice_number: null,

          status: "Pending"
        }
      );


      // -------------------------------------------------------- 8. Medical History -------------------------------------------------------- //

      const historyRecords = [

        {
          category: "conditions",
          description: "Demo condition record"
        },

        {
          category: "medications",
          description: "Demo medication record",
          amount: null,
          method: null,
          additional_amount: null
        },

        {
          category: "allergies",
          description: "Demo allergy record"
        },

        {
          category: "immunizations",
          description: "Demo immunization record"
        },

        {
          category: "procedures",
          description: "Demo procedure record"
        }

      ];

      // Insert medical history records for each category.
      for (const history of historyRecords) {

        const {
          category,
          description,
          ...details
        } = history;

        await ensure(
          "medical_history",
          {
            patient_id,
            category,
            description
          },
          {
            ...details,

            record_date: "2026-12-12",

            notes: "Synthetic record for testing only"
          }
        );

      }


      // -------------------------------------------------------- 9. Medical History Attachments -------------------------------------------------------- //

      const attachment = createPdf(
        "Demo Medical History Attachment"
      );

      // Store the encrypted medical history attachment.
      await ensureFile(
        "medical_history_attachments",
        {
          patient_id,

          title: "Demo Medical History Document"
        },
        {
          description: "Demo attachment for testing",

          original_filename: "demo-history.pdf",

          mime_type: "application/pdf",

          uploaded_at:
            "2026-12-13T13:00:00+05:30"
        },
        attachment
      );


      // -------------------------------------------------------- 10. Records Documents -------------------------------------------------------- //

      // Create the encrypted first consultation document.
      await addDocument(
        "consultation_id",
        consultation1.consultation_id,
        "consultation-1.pdf",
        "Demo Consultation Summary"
      );

      // Create the encrypted second consultation document.
      await addDocument(
        "consultation_id",
        consultation2.consultation_id,
        "consultation-2.pdf",
        "Demo Follow-up Summary"
      );

      // Create the encrypted prescription document.
      await addDocument(
        "prescription_id",
        prescription.prescription_id,
        "prescription.pdf",
        "Demo Prescription"
      );

      // Create the encrypted lab report.
      await addDocument(
        "lab_order_id",
        completedOrder.lab_order_id,
        "lab-report.pdf",
        "Demo Laboratory Report"
      );

      // Create the encrypted payment invoice.
      await addDocument(
        "payment_id",
        payment.payment_id,
        "invoice.pdf",
        "Demo Invoice - No Actual Payment"
      );

      // Mark the transaction body as successfully completed.
      transactionBodyCompleted = true;

    });

  } catch (error) {

    // Clean up new files when the transaction body fails before commit.
    if (!transactionBodyCompleted) {

      for (const file of createdFiles) {

        try {

          await deleteStoredFile(
            file.fileKey,
            file.category
          );

        } catch {

          console.error(
            "Records demo file cleanup failed"
          );

        }

      }

    } else {

      // Preserve files when the transaction commit result is uncertain.
      console.error(
        "Records demo files require reconciliation"
      );

    }

    throw error;

  }


  // -------------------------------------------------------- Seed Completion -------------------------------------------------------- //

  console.log(
    "Records demo seed completed successfully"
  );

  console.log(
    `New encrypted files created: ${createdFiles.length}`
  );

};