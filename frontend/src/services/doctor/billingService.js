import { invoiceDateRange } from "../../utils/doctor/invoiceDateRange.js";
import apiClient from "../api/client";

const path = "/api/doctor/billing";
const typeLabels = { video: "Video call", audio: "Audio call", chat: "Chat", in_person: "In-person" };
const paymentLabels = { self_pay: "Self-Pay", insurance: "Insurance", cash_offline: "Cash (Offline)", online_payment: "Online Payment" };
const label = (value) => value ? value[0].toUpperCase() + value.slice(1) : "—";

const formatDateTime = (value) => {
  if (!value) return { date: "—", time: "" };
  const date = new Date(value);
  return {
    date: date.toLocaleDateString("en-IN", { dateStyle: "medium" }),
    time: date.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }),
  };
};

export const toInvoiceFilters = ({ date, status, type, payment, search }) => {
  const filters = invoiceDateRange(date);
  if (status) filters.status = status.toLowerCase();
  if (type) filters.consultation_type = Object.keys(typeLabels).find((key) => typeLabels[key] === type);
  if (payment) filters.payment_source = { selfPay: "self_pay", insurance: "insurance", cashOffline: "cash_offline", onlinePayment: "online_payment" }[payment];
  if (search) filters.search = search;
  return filters;
};

export const formatMoney = (minor, currency) => {
  if (minor == null) return "—";
  const format = new Intl.NumberFormat("en-IN", { style: "currency", currency });
  const digits = format.resolvedOptions().maximumFractionDigits;
  const value = String(minor).padStart(digits + 1, "0");
  return format.format(digits ? `${value.slice(0, -digits)}.${value.slice(-digits)}` : value);
};

const toInvoice = (row) => ({
  id: row.invoice_number,
  number: row.invoice_number.replace(/^DEMO-D\d+-(\d+)$/i, "$1"),
  patientId: row.patient_id,
  name: [row.patient_first_name, row.patient_last_name].filter(Boolean).join(" "),
  age: row.age ?? "—",
  type: typeLabels[row.consultation_type],
  amountLabel: formatMoney(row.total_minor, row.currency),
  status: label(row.status),
});

export const getInvoices = async (filters, signal) => {
  const { data } = await apiClient.get(`${path}/invoices`, { params: filters, signal });
  return { rows: data.data.map(toInvoice), pagination: data.pagination };
};

export const getInvoice = async (invoiceNumber, signal) => {
  const { data: { data: row } } = await apiClient.get(`${path}/invoices/${encodeURIComponent(invoiceNumber)}`, { signal });
  return {
    ...toInvoice(row),
    contactNumber: row.patient_phone || "—",
    email: row.patient_email || "—",
    breakdown: {
      fee: formatMoney(row.fee_minor, row.currency),
      discount: formatMoney(row.discount_minor, row.currency),
      gst: formatMoney(row.tax_minor, row.currency),
      total: formatMoney(row.total_minor, row.currency),
      netEarnings: formatMoney(row.net_earnings_minor, row.currency),
    },
    payout: {
      status: label(row.payout_status),
      date: formatDateTime(row.payout_at).date,
      settlementId: row.settlement_reference || "—",
    },
    consultation: {
      id: row.consultation_reference || "—",
      doctor: [row.doctor_first_name, row.doctor_last_name].filter(Boolean).join(" ") || "—",
      duration: row.consultation_minutes ? `${row.consultation_minutes} minutes` : "—",
      type: typeLabels[row.consultation_type],
      ...formatDateTime(row.consultation_at),
    },
    payment: {
      method: row.payment_method || "—",
      transactionId: row.transaction_reference || "—",
      source: paymentLabels[row.payment_source] || "—",
      ...formatDateTime(row.paid_at),
    },
  };
};

export const getBillingSummary = async (signal) => (await apiClient.get(`${path}/summary`, { signal })).data.data;

export const summaryValue = (rows, key) => {
  if (!rows) return "—";
  if (key === "claims") {
    return rows.reduce((total, row) => total + BigInt(row.claims_in_progress), 0n).toLocaleString("en-IN");
  }
  const fields = { paid: "paid_minor", outstanding: "outstanding_minor", earnings: "gross_earnings_minor" };
  return rows.length ? rows.map((row) => formatMoney(row[fields[key]], row.currency)).join(" · ") : "—";
};

const invoicePath = invoice => path + "/invoices/" + encodeURIComponent(invoice.id);

export const invoiceFile = async (invoice, signal) => {
  const response = await apiClient.get(invoicePath(invoice) + "/pdf", { responseType: "blob", signal });
  return new File([response.data], "Invoice-" + invoice.number + ".pdf", { type: "application/pdf" });
};

export const downloadInvoice = async invoice => {
  const file = await invoiceFile(invoice);
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};

export const invoiceAction = (invoice, action) => apiClient.post(invoicePath(invoice) + "/" + action);
