const fs = require("fs");
const path = require("path");
const { randomUUID } = require("crypto");
const { encryptBuffer, decryptBuffer } = require("./messageEncryption");

const PRIVATE_DIRECTORY = path.resolve(
  __dirname,
  "../../../private_uploads/messages"
);

fs.mkdirSync(PRIVATE_DIRECTORY, { recursive: true });

const resolveFilePath = (fileKey) => {
  if (
    typeof fileKey !== "string" ||
    !/^[0-9a-f-]{36}$/i.test(fileKey) ||
    path.basename(fileKey) !== fileKey
  ) {
    const error = new Error("Attachment not found.");
    error.status = 404;
    throw error;
  }

  return path.join(PRIVATE_DIRECTORY, fileKey);
};

const storeEncryptedFile = async (buffer, conversationId) => {
  const fileKey = randomUUID();
  const encrypted = encryptBuffer(
    buffer,
    "attachment:" + conversationId + ":" + fileKey
  );

  await fs.promises.writeFile(resolveFilePath(fileKey), encrypted, {
    flag: "wx",
  });

  return fileKey;
};

const readEncryptedFile = async (fileKey, conversationId) => {
  const encrypted = await fs.promises.readFile(resolveFilePath(fileKey));

  return decryptBuffer(
    encrypted,
    "attachment:" + conversationId + ":" + fileKey
  );
};

const deleteStoredFile = async (fileKey) => {
  try {
    await fs.promises.unlink(resolveFilePath(fileKey));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
};

module.exports = {
  storeEncryptedFile,
  readEncryptedFile,
  deleteStoredFile,
};
