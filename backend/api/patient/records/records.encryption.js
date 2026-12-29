// -------------------------------------------------------- All Imports -------------------------------------------------------- //
const crypto = require("crypto");


// -------------------------------------------------------- Encryption Configuration -------------------------------------------------------- //

// Define the encryption algorithm and payload configuration.
const ALGORITHM = "aes-256-gcm";
const VERSION = 1;
const IV_LENGTH = 12;
const TAG_LENGTH = 16;
const HEADER_LENGTH = 1 + IV_LENGTH + TAG_LENGTH;


// -------------------------------------------------------- Encryption Key -------------------------------------------------------- //

// Get the Records encryption key from environment variables.
const getEncryptionKey = () => {

  const encodedKey = process.env.RECORDS_ENCRYPTION_KEY;

  // Check whether the encryption key is configured.
  if (typeof encodedKey !== "string") {

    const error = new Error(
      "Records encryption is not configured."
    );

    error.status = 503;
    error.statusCode = 503;

    throw error;

  }

  // Decode the Base64 encryption key.
  const key = Buffer.from(encodedKey, "base64");

  // Validate the encryption key length and format.
  if (
    key.length !== 32 ||
    key.toString("base64") !== encodedKey
  ) {

    const error = new Error(
      "Records encryption configuration is invalid."
    );

    error.status = 503;
    error.statusCode = 503;

    throw error;

  }

  return key;

};


// -------------------------------------------------------- Buffer Encryption -------------------------------------------------------- //

// Encrypt medical documents and binary file data.
const encryptBuffer = (value, context) => {

  // Validate the binary data and encryption context.
  if (
    !Buffer.isBuffer(value) ||
    typeof context !== "string" ||
    !context.length
  ) {

    throw new TypeError(
      "A Buffer and encryption context are required."
    );

  }

  // Generate a random initialization vector.
  const iv = crypto.randomBytes(IV_LENGTH);

  // Create the AES-256-GCM encryption cipher.
  const cipher = crypto.createCipheriv(
    ALGORITHM,
    getEncryptionKey(),
    iv
  );

  // Bind the encrypted data to its associated context.
  cipher.setAAD(
    Buffer.from(context, "utf8")
  );

  // Encrypt the original binary data.
  const encrypted = Buffer.concat([
    cipher.update(value),
    cipher.final()
  ]);

  // Combine the version, IV, authentication tag and encrypted data.
  return Buffer.concat([
    Buffer.from([VERSION]),
    iv,
    cipher.getAuthTag(),
    encrypted
  ]);

};


// -------------------------------------------------------- Buffer Decryption -------------------------------------------------------- //

// Decrypt encrypted medical documents and binary files.
const decryptBuffer = (payload, context) => {

  // Validate the encrypted payload and context.
  if (
    !Buffer.isBuffer(payload) ||
    payload.length < HEADER_LENGTH ||
    typeof context !== "string" ||
    !context.length
  ) {

    throw new Error(
      "Encrypted data is invalid."
    );

  }

  // Validate the encryption format version.
  if (payload[0] !== VERSION) {

    throw new Error(
      "Encrypted data version is unsupported."
    );

  }

  // Extract the initialization vector.
  const iv = payload.subarray(
    1,
    1 + IV_LENGTH
  );

  // Extract the authentication tag.
  const tag = payload.subarray(
    1 + IV_LENGTH,
    HEADER_LENGTH
  );

  // Extract the encrypted binary data.
  const encrypted = payload.subarray(
    HEADER_LENGTH
  );

  // Create the AES-256-GCM decryption cipher.
  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    getEncryptionKey(),
    iv
  );

  // Apply the original encryption context.
  decipher.setAAD(
    Buffer.from(context, "utf8")
  );

  // Set the authentication tag.
  decipher.setAuthTag(tag);

  try {

    // Authenticate and decrypt the stored binary data.
    return Buffer.concat([
      decipher.update(encrypted),
      decipher.final()
    ]);

  } catch {

    throw new Error(
      "Encrypted records data could not be authenticated."
    );

  }

};


// -------------------------------------------------------- Text Encryption -------------------------------------------------------- //

// Encrypt sensitive medical text.
const encryptText = (value, context) => {

  // Validate the original text value.
  if (typeof value !== "string") {

    throw new TypeError(
      "Text to encrypt must be a string."
    );

  }

  // Encrypt the text and return its Base64 representation.
  return encryptBuffer(
    Buffer.from(value, "utf8"),
    context
  ).toString("base64");

};


// -------------------------------------------------------- Text Decryption -------------------------------------------------------- //

// Decrypt sensitive medical text.
const decryptText = (value, context) => {

  // Validate the encrypted text value.
  if (typeof value !== "string") {

    throw new TypeError(
      "Encrypted text must be a string."
    );

  }

  // Decode the encrypted Base64 payload.
  const payload = Buffer.from(value, "base64");

  // Validate the encrypted text format.
  if (
    payload.toString("base64") !== value
  ) {

    throw new Error(
      "Encrypted text format is invalid."
    );

  }

  // Decrypt the payload and return the original text.
  return decryptBuffer(
    payload,
    context
  ).toString("utf8");

};


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

// Export encryption functions for the Records module.
module.exports = {
  encryptBuffer,
  decryptBuffer,
  encryptText,
  decryptText
};