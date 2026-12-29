const crypto = require("crypto");

const VERSION = 1;
const IV_LENGTH = 12;
const TAG_LENGTH = 16;
const HEADER_LENGTH = 1 + IV_LENGTH + TAG_LENGTH;

const getEncryptionKey = () => {
  const encodedKey = process.env.MESSAGE_ENCRYPTION_KEY;

  if (typeof encodedKey !== "string") {
    const error = new Error("Message encryption is not configured.");
    error.status = 503;
    throw error;
  }

  const key = Buffer.from(encodedKey, "base64");

  if (key.length !== 32 || key.toString("base64") !== encodedKey) {
    const error = new Error("Message encryption configuration is invalid.");
    error.status = 503;
    throw error;
  }

  return key;
};

const encryptBuffer = (value, context) => {
  if (!Buffer.isBuffer(value) || typeof context !== "string") {
    throw new TypeError("A Buffer and encryption context are required.");
  }

  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    iv
  );

  cipher.setAAD(Buffer.from(context, "utf8"));

  const encrypted = Buffer.concat([
    cipher.update(value),
    cipher.final(),
  ]);

  return Buffer.concat([
    Buffer.from([VERSION]),
    iv,
    cipher.getAuthTag(),
    encrypted,
  ]);
};

const decryptBuffer = (payload, context) => {
  if (
    !Buffer.isBuffer(payload) ||
    payload.length < HEADER_LENGTH ||
    typeof context !== "string"
  ) {
    throw new Error("Encrypted data is invalid.");
  }

  if (payload[0] !== VERSION) {
    throw new Error("Encrypted data version is unsupported.");
  }

  const iv = payload.subarray(1, 1 + IV_LENGTH);
  const tag = payload.subarray(1 + IV_LENGTH, HEADER_LENGTH);
  const encrypted = payload.subarray(HEADER_LENGTH);

  const decipher = crypto.createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    iv
  );

  decipher.setAAD(Buffer.from(context, "utf8"));
  decipher.setAuthTag(tag);

  try {
    return Buffer.concat([
      decipher.update(encrypted),
      decipher.final(),
    ]);
  } catch {
    throw new Error("Encrypted data could not be authenticated.");
  }
};

const encryptText = (value, context) => {
  if (typeof value !== "string") {
    throw new TypeError("Text to encrypt must be a string.");
  }

  return encryptBuffer(Buffer.from(value, "utf8"), context).toString("base64");
};

const decryptText = (value, context) => {
  if (typeof value !== "string") {
    throw new TypeError("Encrypted text must be a string.");
  }

  const payload = Buffer.from(value, "base64");

  if (payload.toString("base64") !== value) {
    throw new Error("Encrypted text format is invalid.");
  }

  return decryptBuffer(payload, context).toString("utf8");
};

module.exports = {
  encryptBuffer,
  decryptBuffer,
  encryptText,
  decryptText,
};