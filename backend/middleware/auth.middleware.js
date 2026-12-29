const authModel = require("../api/auth/auth.model");
const jwtService = require("../services/jwt.service");

const logAuthenticationFailure = (event) => {
  console.error(
    JSON.stringify({
      level: "error",
      event,
      module: "authentication",
    })
  );
};

const sendUnauthorized = (res, message = "Authentication required") =>
  res.status(401).json({ success: false, message });

const ALLOWED_TOKEN_CLAIMS = new Set([
  "sub",
  "token_version",
  "iat",
  "exp",
]);

const validateTokenClaims = (claims) => {
  if (!claims || typeof claims !== "object" || Array.isArray(claims)) {
    return null;
  }

  if (Object.keys(claims).some((claim) => !ALLOWED_TOKEN_CLAIMS.has(claim))) {
    return null;
  }

  if (
    typeof claims.sub !== "string" ||
    !/^[1-9]\d*$/.test(claims.sub) ||
    !Number.isSafeInteger(claims.iat) ||
    claims.iat < 0 ||
    !Number.isSafeInteger(claims.exp) ||
    claims.exp <= claims.iat
  ) {
    return null;
  }

  // Older signed tokens have no version claim; they correspond to the
  // migration's default version 0. A supplied version must be well-formed.
  const hasTokenVersion = Object.prototype.hasOwnProperty.call(
    claims,
    "token_version"
  );
  const tokenVersion = hasTokenVersion ? claims.token_version : 0;

  if (!Number.isSafeInteger(tokenVersion) || tokenVersion < 0) {
    return null;
  }

  const userId = Number(claims.sub);

  if (!Number.isSafeInteger(userId)) {
    return null;
  }

  return { userId, tokenVersion };
};

const authenticate = async (req, res, next) => {
  const authorization = req.get("authorization");
  const match =
    typeof authorization === "string"
      ? authorization.match(/^Bearer\s+(\S+)$/i)
      : null;

  if (!match) {
    return sendUnauthorized(res);
  }

  let claims;

  try {
    claims = jwtService.verifyAccessToken(match[1]);
  } catch (error) {
    if (error.code === "JWT_CONFIGURATION_ERROR") {
      logAuthenticationFailure("jwt.configuration_failure");
      return res.status(500).json({
        success: false,
        message: "Authentication service is unavailable",
      });
    }

    if (error.name === "TokenExpiredError") {
      return sendUnauthorized(res, "Access token has expired");
    }

    return sendUnauthorized(res, "Invalid access token");
  }

  const tokenIdentity = validateTokenClaims(claims);

  if (!tokenIdentity) {
    return sendUnauthorized(res, "Invalid access token");
  }

  let user;

  try {
    user = await authModel.findAuthenticatedUserById(tokenIdentity.userId);
  } catch (_error) {
    logAuthenticationFailure("jwt.user_lookup_failure");
    return res.status(500).json({
      success: false,
      message: "Authentication service is unavailable",
    });
  }

  if (!user) {
    return sendUnauthorized(res, "Invalid access token");
  }

  if (
    !Number.isSafeInteger(user.token_version) ||
    user.token_version < 0
  ) {
    logAuthenticationFailure("jwt.database_token_version_invalid");
    return res.status(500).json({
      success: false,
      message: "Authentication service is unavailable",
    });
  }

  if (tokenIdentity.tokenVersion !== user.token_version) {
    return sendUnauthorized(res, "Invalid access token");
  }

  req.user = {
    id: user.id,
    email: user.email,
    roleId: user.role_id,
    roleName: user.role_name,
  };

  return next();
};

const authenticateOptional = (req, res, next) => {
  if (!req.get("authorization")) return next();
  return authenticate(req, res, next);
};

const authorizeRoles = (...allowedRoleNames) => {
  const roles = allowedRoleNames
    .filter((roleName) => typeof roleName === "string")
    .map((roleName) => roleName.trim().toLowerCase())
    .filter(Boolean);

  if (roles.length === 0) {
    throw new TypeError("authorizeRoles requires at least one role name");
  }

  return (req, res, next) => {
    if (!req.user) {
      return sendUnauthorized(res);
    }

    const authenticatedRole = String(req.user.roleName || "")
      .trim()
      .toLowerCase();

    if (!roles.includes(authenticatedRole)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
    }

    return next();
  };
};

module.exports = {
  authenticate,
  authenticateOptional,
  authorizeRoles,
};
