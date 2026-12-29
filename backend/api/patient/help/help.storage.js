// -------------------------------------------------------- All Imports -------------------------------------------------------- //

const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const {
  encryptBuffer,
  decryptBuffer
} = require("./help.encryption");


// -------------------------------------------------------- Storage Configuration -------------------------------------------------------- //

const STORAGE_ROOT = path.resolve(
  __dirname,
  "../../../private_uploads/patient_help"
);

const ALLOWED_CATEGORIES = [
  "attachments",
  "voice"
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ENCRYPTION_OVERHEAD = 29;


// -------------------------------------------------------- Validate Storage Category -------------------------------------------------------- //

const validateCategory = (category) => {

  if (!ALLOWED_CATEGORIES.includes(category)) {

    throw new Error("Invalid Help storage category");

  }

};


// -------------------------------------------------------- Validate Patient ID -------------------------------------------------------- //

const validatePatientId = (patient_id) => {

  const id = Number(patient_id);

  if (!Number.isSafeInteger(id) || id <= 0) {

    throw new Error("Invalid patient ID");

  }

  return id;

};


// -------------------------------------------------------- Validate File Key -------------------------------------------------------- //

const validateFileKey = (fileKey) => {

  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  if (
    typeof fileKey !== "string" ||
    !uuidPattern.test(fileKey)
  ) {

    throw new Error("Invalid Help file key");

  }

};


// -------------------------------------------------------- Get Storage Directory -------------------------------------------------------- //

const getStorageDirectory = (category) => {

  validateCategory(category);

  return path.join(STORAGE_ROOT, category);

};


// -------------------------------------------------------- Get File Path -------------------------------------------------------- //

const getFilePath = (fileKey, category) => {

  validateFileKey(fileKey);

  return path.join(
    getStorageDirectory(category),
    `${fileKey}.enc`
  );

};


// -------------------------------------------------------- Get Encryption Context -------------------------------------------------------- //

const getEncryptionContext = (
  fileKey,
  category,
  patient_id
) => {

  validateCategory(category);

  validateFileKey(fileKey);

  const id = validatePatientId(patient_id);

  return `help:${category}:${id}:${fileKey}`;

};


// -------------------------------------------------------- Store Encrypted File -------------------------------------------------------- //

// Encrypt and store attachments or voice messages.
const storeEncryptedFile = async (
  buffer,
  category,
  patient_id
) => {

  if (
    !Buffer.isBuffer(buffer) ||
    buffer.length === 0 ||
    buffer.length > MAX_FILE_SIZE
  ) {

    throw new Error("Invalid Help file buffer");

  }

  validateCategory(category);

  validatePatientId(patient_id);

  const fileKey = crypto.randomUUID();

  const directory = getStorageDirectory(category);

  const filePath = getFilePath(fileKey, category);

  const aad = getEncryptionContext(
    fileKey,
    category,
    patient_id
  );

  const encryptedBuffer = encryptBuffer(
    buffer,
    aad
  );

  await fs.mkdir(directory, {
    recursive: true,
    mode: 0o700
  });

  let fileHandle;

  let fileCreated = false;

  try {

    fileHandle = await fs.open(
      filePath,
      "wx",
      0o600
    );

    fileCreated = true;

    await fileHandle.writeFile(encryptedBuffer);

    await fileHandle.sync();

    await fileHandle.close();

    fileHandle = null;

    return fileKey;

  } catch (error) {

    if (fileHandle) {

      await fileHandle.close().catch(() => {});

    }

    if (fileCreated) {

      await fs.unlink(filePath).catch(() => {});

    }

    throw error;

  }

};


// -------------------------------------------------------- Read Encrypted File -------------------------------------------------------- //

// Read and decrypt a stored Help file.
const readEncryptedFile = async (
  fileKey,
  category,
  patient_id
) => {

  const filePath = getFilePath(
    fileKey,
    category
  );

  const aad = getEncryptionContext(
    fileKey,
    category,
    patient_id
  );

  const fileStats = await fs.stat(filePath);

  if (
    !fileStats.isFile() ||
    fileStats.size <= ENCRYPTION_OVERHEAD ||
    fileStats.size >
      MAX_FILE_SIZE + ENCRYPTION_OVERHEAD
  ) {

    throw new Error("Invalid encrypted Help file");

  }

  const encryptedBuffer = await fs.readFile(
    filePath
  );

  const decryptedBuffer = decryptBuffer(
    encryptedBuffer,
    aad
  );

  if (
    decryptedBuffer.length === 0 ||
    decryptedBuffer.length > MAX_FILE_SIZE
  ) {

    throw new Error("Invalid decrypted Help file");

  }

  return decryptedBuffer;

};


// -------------------------------------------------------- Delete Stored File -------------------------------------------------------- //

// Remove a stored file during failed upload cleanup.
const deleteStoredFile = async (
  fileKey,
  category
) => {

  const filePath = getFilePath(
    fileKey,
    category
  );

  try {

    await fs.unlink(filePath);

    return true;

  } catch (error) {

    if (error.code === "ENOENT") {

      return false;

    }

    throw error;

  }

};


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

module.exports = {

  storeEncryptedFile,

  readEncryptedFile,

  deleteStoredFile

};