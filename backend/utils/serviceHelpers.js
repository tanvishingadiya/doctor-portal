const createServiceError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.status = statusCode;
  return error;
};

const getDuplicateError = (error) => {
  if (error.code !== "23505") {
    return null;
  }

  const constraint = String(error.constraint || "").toLowerCase();

  if (constraint.includes("email")) {
    return createServiceError("Email is already registered", 409);
  }

  if (constraint.includes("phone")) {
    return createServiceError("Phone number is already registered", 409);
  }

  return createServiceError("A record with these details already exists", 409);
};

const parsePagination = (query = {}) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
};

module.exports = {
  createServiceError,
  getDuplicateError,
  parsePagination,
};
