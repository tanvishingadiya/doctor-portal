const jwt = require("jsonwebtoken");

const JWT_ALGORITHM = "HS256";
const DEFAULT_JWT_EXPIRES_IN = "1h";

const createConfigurationError = () => {
  const error = new Error("JWT configuration is missing or invalid");
  error.code = "JWT_CONFIGURATION_ERROR";
  return error;
};

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  const trimmedSecret = typeof secret === "string" ? secret.trim() : "";

  if (
    !trimmedSecret ||
    /^(replace|change|your|generate)[_-]/i.test(trimmedSecret)
  ) {
    throw createConfigurationError();
  }

  return secret;
};

const signAccessToken = (userId, tokenVersion) => {
  if (!Number.isSafeInteger(tokenVersion) || tokenVersion < 0) {
    throw createConfigurationError();
  }

  try {
    return jwt.sign(
      { sub: String(userId), token_version: tokenVersion },
      getJwtSecret(),
      {
        algorithm: JWT_ALGORITHM,
        expiresIn: process.env.JWT_EXPIRES_IN || DEFAULT_JWT_EXPIRES_IN,
      }
    );
  } catch (_error) {
    throw createConfigurationError();
  }
};

const verifyAccessToken = (token) =>
  jwt.verify(token, getJwtSecret(), { algorithms: [JWT_ALGORITHM] });

module.exports = {
  signAccessToken,
  verifyAccessToken,
};
