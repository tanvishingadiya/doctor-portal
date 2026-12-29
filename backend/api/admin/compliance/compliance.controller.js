const service = require("./compliance.service");

const handler = (fn, message, status = 200) => async (req, res, next) => {
  try {
    const data = await fn(req);
    return res.status(status).json({ success: true, message, ...(data?.data ? data : { data }) });
  } catch (error) { return next(error); }
};

module.exports = {
  summary: handler(() => service.getSummary(), "Compliance summary fetched successfully"),
  licenses: handler((req) => service.listLicenses(req.query), "Licenses fetched successfully"),
  license: handler((req) => service.getLicense(req.params.id), "License details fetched successfully"),
  consents: handler((req) => service.listConsents(req.query), "Consent logs fetched successfully"),
  consent: handler((req) => service.getConsent(req.params.id), "Consent details fetched successfully"),
  expiry: handler((req) => service.listExpiry(req.query), "Expiry tracking fetched successfully"),
  expiryDetail: handler((req) => service.getLicense(req.params.id), "Expiry details fetched successfully"),
  suspend: handler(async (req) => ({ provider: await service.suspendExpiredProvider(Number(req.params.id), req.user.id) }), "Expired-license provider suspended"),
  reminder: handler((req) => service.createRenewalReminder(Number(req.params.id), req.user.id), "Renewal reminder recorded", 201),
  audits: handler((req) => service.listAudits(req.query), "Compliance audit logs fetched successfully"),
  audit: handler((req) => service.getAudit(req.params.id), "Compliance audit details fetched successfully"),
};
