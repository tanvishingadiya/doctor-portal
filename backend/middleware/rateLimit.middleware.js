const { rateLimit } = require("express-rate-limit");

const createUserLimiter = (windowMs, limit, message) =>
  rateLimit({
    windowMs,
    limit,
    keyGenerator: (req) => `user:${req.user.id}`,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) =>
      res.status(429).json({
        success: false,
        message,
      }),
  });

const profileWriteLimiter = createUserLimiter(
  15 * 60 * 1000,
  20,
  "Too many profile changes. Please try again later."
);

const profileUploadLimiter = createUserLimiter(
  60 * 60 * 1000,
  10,
  "Too many profile uploads. Please try again later."
);

const supportTicketLimiter = createUserLimiter(
  60 * 60 * 1000,
  5,
  "Too many support tickets. Please try again later."
);

const supportAttachmentLimiter = createUserLimiter(
  10 * 60 * 1000,
  5,
  "Too many support attachments. Please try again later."
);


module.exports = {
  profileWriteLimiter,
  profileUploadLimiter,
  supportTicketLimiter,
  supportAttachmentLimiter,
};