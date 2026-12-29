// -------------------------------------------------------- All Imports -------------------------------------------------------- //

const crypto = require("crypto");


// -------------------------------------------------------- Encryption Configuration -------------------------------------------------------- //

const ALGORITHM = "aes-256-gcm";

const VERSION = 1;

const KEY_LENGTH = 32;

const IV_LENGTH = 12;

const AUTH_TAG_LENGTH = 16;

const HEADER_LENGTH = 1 + IV_LENGTH + AUTH_TAG_LENGTH;


// -------------------------------------------------------- Get Encryption Key -------------------------------------------------------- //

// Read and validate the Help Module encryption key.
const getEncryptionKey = () => {

  const value = process.env.HELP_ENCRYPTION_KEY;

  if (!value) {

    throw new Error("HELP_ENCRYPTION_KEY is missing");

  }

  const key = Buffer.from(value, "base64");

  if (
    key.length !== KEY_LENGTH ||
    key.toString("base64") !== value
  ) {

    throw new Error("Invalid HELP_ENCRYPTION_KEY");

  }

  return key;

};


// -------------------------------------------------------- Get Additional Authenticated Data -------------------------------------------------------- //

// Validate the context used to bind encrypted data.
const getAAD = (aad) => {

  if (typeof aad !== "string" || !aad.trim()) {

    throw new Error("Encryption context is required");

  }

  return Buffer.from(aad, "utf8");

};


// -------------------------------------------------------- Encrypt Buffer -------------------------------------------------------- //

// Encrypt file data using AES-256-GCM.
const encryptBuffer = (buffer, aad) => {

  if (!Buffer.isBuffer(buffer)) {

    throw new Error("Invalid encryption buffer");

  }

  const key = getEncryptionKey();

  const iv = crypto.randomBytes(IV_LENGTH);

  const cipher = crypto.createCipheriv(
    ALGORITHM,
    key,
    iv,
    {
      authTagLength: AUTH_TAG_LENGTH
    }
  );

  cipher.setAAD(getAAD(aad));

  const encryptedData = Buffer.concat([

    cipher.update(buffer),

    cipher.final()

  ]);

  const authTag = cipher.getAuthTag();

  return Buffer.concat([

    Buffer.from([VERSION]),

    iv,

    authTag,

    encryptedData

  ]);

};


// -------------------------------------------------------- Decrypt Buffer -------------------------------------------------------- //

// Decrypt file data and verify its authenticity.
const decryptBuffer = (buffer, aad) => {

  if (
    !Buffer.isBuffer(buffer) ||
    buffer.length < HEADER_LENGTH
  ) {

    throw new Error("Invalid encrypted buffer");

  }

  const version = buffer[0];

  if (version !== VERSION) {

    throw new Error("Unsupported encryption version");

  }

  const key = getEncryptionKey();

  const iv = buffer.subarray(
    1,
    1 + IV_LENGTH
  );

  const authTag = buffer.subarray(
    1 + IV_LENGTH,
    HEADER_LENGTH
  );

  const encryptedData = buffer.subarray(
    HEADER_LENGTH
  );

  const decipher = crypto.createDecipheriv(
    ALGORITHM,
    key,
    iv,
    {
      authTagLength: AUTH_TAG_LENGTH
    }
  );

  decipher.setAAD(getAAD(aad));

  decipher.setAuthTag(authTag);

  return Buffer.concat([

    decipher.update(encryptedData),

    decipher.final()

  ]);

};


// -------------------------------------------------------- Encrypt Text -------------------------------------------------------- //

// Encrypt text and return a Base64 encoded value.
const encryptText = (text, aad) => {

  if (typeof text !== "string") {

    throw new Error("Invalid encryption text");

  }

  const buffer = Buffer.from(text, "utf8");

  return encryptBuffer(
    buffer,
    aad
  ).toString("base64");

};


// -------------------------------------------------------- Decrypt Text -------------------------------------------------------- //

// Decrypt Base64 encoded text.
const decryptText = (encryptedText, aad) => {

  if (typeof encryptedText !== "string") {

    throw new Error("Invalid encrypted text");

  }

  const buffer = Buffer.from(
    encryptedText,
    "base64"
  );

  return decryptBuffer(
    buffer,
    aad
  ).toString("utf8");

};


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

module.exports = {

  encryptBuffer,

  decryptBuffer,

  encryptText,

  decryptText

};