const billingModel = require("./billing.model");

const listInvoices = async (doctorUserId, filters) => {
  const { page, limit } = filters;
  const invoices = await billingModel.listInvoices(doctorUserId, {
    ...filters, limit: limit + 1, offset: (page - 1) * limit,
  });
  return {
    data: invoices.slice(0, limit),
    pagination: { page, limit, has_more: invoices.length > limit },
  };
};

const getInvoice = (doctorUserId, invoiceNumber) =>
  billingModel.findInvoice(doctorUserId, invoiceNumber);

const getSummary = (doctorUserId) => billingModel.summarizeInvoices(doctorUserId);

module.exports = { listInvoices, getInvoice, getSummary };

module.exports.changeStatus = require("./billing.model").changeStatus;
