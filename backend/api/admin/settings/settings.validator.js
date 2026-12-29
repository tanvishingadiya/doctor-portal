const { body, param, validationResult } = require("express-validator");
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg, errors: errors.array().map((e) => ({ field: e.path, message: e.msg })) });
  return next();
};
const only = (allowed) => body().custom((_, { req }) => {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body) || !Object.keys(req.body).length) throw new Error("Body must be a non-empty object");
  const unknown = Object.keys(req.body).find((key) => !allowed.includes(key));
  if (unknown) throw new Error(`Unknown field: ${unknown}`);
  if (Object.values(req.body).some((value) => value === undefined)) throw new Error("Fields cannot have undefined values");
  return true;
});
const feeRules = [
  body("platformFeeType").optional().isIn(["fixed", "percentage"]),
  body("platformFeeAmount").optional().custom((value, { req }) => {
    const decimal = typeof value === "number" ? String(value) : value;
    if (typeof decimal !== "string" || !/^(0|[1-9]\d*)(\.\d{1,2})?$/.test(decimal)) throw new Error("Fee amount supports at most two decimal places");
    const amount = Number(value);
    if (!Number.isFinite(amount) || amount < 0) throw new Error("Fee amount must be non-negative");
    const type = req.body.platformFeeType;
    if (type === "percentage" && amount > 100) throw new Error("Percentage fee must be between 0 and 100");
    return true;
  }).toFloat(),
  body("currency").optional().matches(/^[A-Z]{3}$/),
];
const rules = {
  consultation: [only(["defaultConsultationDurationMinutes", "defaultBufferDurationMinutes"]), body("defaultConsultationDurationMinutes").optional().isInt({ min: 1, max: 1440 }).toInt(), body("defaultBufferDurationMinutes").optional().isInt({ min: 0, max: 1440 }).toInt()],
  fees: [only(["platformFeeType", "platformFeeAmount", "currency"]), ...feeRules],
  otp: [only(["otpExpiryMinutes", "otpMaxAttempts", "otpResendCooldownSeconds"]), body("otpExpiryMinutes").optional().isInt({ min: 1, max: 1440 }).toInt(), body("otpMaxAttempts").optional().isInt({ min: 1, max: 100 }).toInt(), body("otpResendCooldownSeconds").optional().isInt({ min: 0, max: 86400 }).toInt()],
  compliance: [only(["configuration"]), body("configuration").custom((value) => {
    if (!value || typeof value !== "object" || Array.isArray(value) || Object.getPrototypeOf(value) !== Object.prototype) throw new Error("configuration must be a JSON object");
    return true;
  })],
  preferences: [only(["email", "sms", "inApp"]), body().custom((_, { req }) => {
    if (!Object.keys(req.body).length || Object.values(req.body).some((v) => typeof v !== "boolean")) throw new Error("Preferences must contain at least one supported boolean value");
    return true;
  })],
};
const ISO_ALPHA2 = new Set(("AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW").split(" "));
const countryCode = [param("countryCode").custom((value) => ISO_ALPHA2.has(value)).withMessage("countryCode must be an assigned ISO 3166-1 alpha-2 code")];
module.exports = { validate, rules, countryCode };
