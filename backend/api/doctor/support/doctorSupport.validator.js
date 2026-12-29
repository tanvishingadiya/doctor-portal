const httpError = (message) => {
  const error = new Error(message);
  error.status = 400;
  return error;
};

const validateTicket = (body = {}) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw httpError("Invalid ticket data.");
  }

  const clean = (value) =>
    typeof value === "string" ? value.trim() : "";

  const category = clean(body.category);
  const priority = clean(body.priority);
  const subject = clean(body.subject);
  const description = clean(body.description);

  if (!category || category.length > 80) {
    throw httpError("Issue Type is required and must be at most 80 characters.");
  }

  if (!["Low", "Medium", "High"].includes(priority)) {
    throw httpError("Choose Low, Medium, or High priority.");
  }

  if (!subject || subject.length > 120) {
    throw httpError("Subject is required and must be at most 120 characters.");
  }

  if (!description || description.length > 1000) {
    throw httpError("Description is required and must be at most 1000 characters.");
  }

  return { category, priority, subject, description };
};

module.exports = { validateTicket };