// -------------------------------------------------------- All Imports -------------------------------------------------------- //
const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");

const {
  encryptBuffer,
  decryptBuffer
} = require("./records.encryption");


// -------------------------------------------------------- Storage Configuration -------------------------------------------------------- //

// Define the private storage directory for patient records.
const PRIVATE_DIRECTORY = path.resolve(
  __dirname,
  "../../../private_uploads/patient_records"
);

// Define the supported storage categories.
const storageCategories = [
  "medical_reports",
  "medical_history_attachments",
  "records_documents"
];

// Define the maximum original file size.
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Define the encryption payload overhead.
const ENCRYPTION_OVERHEAD = 29;


// -------------------------------------------------------- Common Error Handler -------------------------------------------------------- //

// Create an error with the required HTTP status code.
const createError = (message, statusCode) => {

  const error = new Error(message);

  error.status = statusCode;
  error.statusCode = statusCode;

  return error;

};


// -------------------------------------------------------- Storage Directory -------------------------------------------------------- //

// Resolve the directory for the selected records category.
const resolveDirectory = (category) => {

  // Validate the storage category.
  if (!storageCategories.includes(category)) {

    throw createError(
      "Invalid records storage category.",
      400
    );

  }

  return path.join(
    PRIVATE_DIRECTORY,
    category
  );

};


// -------------------------------------------------------- File Path Validation -------------------------------------------------------- //

// Resolve the encrypted file path using a valid UUID.
const resolveFilePath = (category, fileKey) => {

  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  // Validate the generated file identifier.
  if (
    typeof fileKey !== "string" ||
    !uuidPattern.test(fileKey) ||
    path.basename(fileKey) !== fileKey
  ) {

    throw createError(
      "Records file not found.",
      404
    );

  }

  return path.join(
    resolveDirectory(category),
    fileKey
  );

};


// -------------------------------------------------------- Encryption Context -------------------------------------------------------- //

// Bind the encrypted file to its patient and storage category.
const createContext = (
  category,
  patient_id,
  fileKey
) => {

  const patientId = Number(patient_id);

  // Validate the patient identifier.
  if (
    !Number.isSafeInteger(patientId) ||
    patientId <= 0
  ) {

    throw createError(
      "Invalid patient identifier.",
      400
    );

  }

  return `records:${category}:${patientId}:${fileKey}`;

};


// -------------------------------------------------------- Store Encrypted File -------------------------------------------------------- //

// Encrypt and store the uploaded medical file.
const storeEncryptedFile = async (
  buffer,
  category,
  patient_id
) => {

  // Validate the original binary data.
  if (!Buffer.isBuffer(buffer) || !buffer.length) {

    throw createError(
      "Records file is required.",
      400
    );

  }

  // Validate the maximum original file size.
  if (buffer.length > MAX_FILE_SIZE) {

    throw createError(
      "File size cannot exceed 10 MB.",
      413
    );

  }

  // Generate a unique file identifier.
  const fileKey = randomUUID();

  const directory = resolveDirectory(category);

  const filePath = resolveFilePath(
    category,
    fileKey
  );

  // Create the encryption context.
  const context = createContext(
    category,
    patient_id,
    fileKey
  );

  // Encrypt the original file before storing it.
  const encrypted = encryptBuffer(
    buffer,
    context
  );

  // Create the private storage directory if required.
  await fs.promises.mkdir(directory, {
    recursive: true,
    mode: 0o700
  });

  let fileHandle;

  let fileCreated = false;

  try {

    // Create a new file without overwriting existing files.
    fileHandle = await fs.promises.open(
      filePath,
      "wx",
      0o600
    );

    fileCreated = true;

    // Write the encrypted binary data.
    await fileHandle.writeFile(encrypted);

    await fileHandle.sync();

    await fileHandle.close();

    fileHandle = null;

    // Return the stored file identifier.
    return fileKey;

  } catch (error) {

    // Close the file handle when writing fails.
    if (fileHandle) {

      await fileHandle.close().catch(() => {});

    }

    // Remove the incomplete file created by this operation.
    if (fileCreated) {

      await fs.promises.unlink(filePath).catch(() => {});

    }

    throw error;

  }

};


// -------------------------------------------------------- Read Encrypted File -------------------------------------------------------- //

// Read and decrypt a stored medical file.
const readEncryptedFile = async (
  fileKey,
  category,
  patient_id
) => {

  const filePath = resolveFilePath(
    category,
    fileKey
  );

  // Recreate the original encryption context.
  const context = createContext(
    category,
    patient_id,
    fileKey
  );

  let fileHandle;

  try {

    // Open the encrypted file for reading.
    fileHandle = await fs.promises.open(
      filePath,
      "r"
    );

    // Check the stored encrypted file size.
    const stats = await fileHandle.stat();

    if (
      !stats.isFile() ||
      stats.size <= ENCRYPTION_OVERHEAD ||
      stats.size > MAX_FILE_SIZE + ENCRYPTION_OVERHEAD
    ) {

      throw createError(
        "Stored records file is invalid.",
        500
      );

    }

    // Read the encrypted binary data.
    const encrypted = await fileHandle.readFile();

    // Verify the encrypted payload size.
    if (
      encrypted.length <= ENCRYPTION_OVERHEAD ||
      encrypted.length > MAX_FILE_SIZE + ENCRYPTION_OVERHEAD
    ) {

      throw createError(
        "Stored records file is invalid.",
        500
      );

    }

    // Authenticate and decrypt the stored file.
    return decryptBuffer(
      encrypted,
      context
    );

  } catch (error) {

    // Handle missing stored files.
    if (error.code === "ENOENT") {

      throw createError(
        "Stored records file not found.",
        404
      );

    }

    throw error;

  } finally {

    // Close the file handle after reading.
    if (fileHandle) {

      await fileHandle.close();

    }

  }

};


// -------------------------------------------------------- Delete Stored File -------------------------------------------------------- //

// Remove an encrypted file when cleanup is required.
const deleteStoredFile = async (
  fileKey,
  category
) => {

  const filePath = resolveFilePath(
    category,
    fileKey
  );

  try {

    await fs.promises.unlink(filePath);

  } catch (error) {

    // Ignore files that have already been removed.
    if (error.code !== "ENOENT") {

      throw error;

    }

  }

};


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

// Export private file storage functions for the Records module.
module.exports = {
  storeEncryptedFile,
  readEncryptedFile,
  deleteStoredFile
};