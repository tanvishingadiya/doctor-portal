const nodemailer = require("nodemailer");
const { buildOtpEmail } = require("./email.templates");

let transporter;

const readSmtpConfig = () => {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT);
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS;
  const from = process.env.EMAIL_FROM?.trim();

  if (
    !host ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !user ||
    !pass ||
    !from ||
    /[\r\n]/.test(from)
  ) {
    return null;
  }

  return { host, port, user, pass, from };
};

const getTransporter = (config) => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.port === 465,
      requireTLS: config.port === 587,
      auth: {
        user: config.user,
        pass: config.pass,
      },
    });
  }

  return transporter;
};

const sendOtpEmail = async ({ to, otp, purpose, expiresInMinutes }) => {
  const config = readSmtpConfig();

  if (!config) {
    console.warn(
      JSON.stringify({
        level: "warn",
        event: "email.delivery_skipped_not_configured",
        module: "email",
      })
    );
    return { sent: false, reason: "not_configured" };
  }

  const { subject, text, html } = buildOtpEmail({
    purpose,
    otp,
    expiresInMinutes,
  });

  try {
    await getTransporter(config).sendMail({
      from: config.from,
      to,
      subject,
      text,
      html,
    });

    return { sent: true };
  } catch (_error) {
    // Do not log or propagate the SMTP error object: it can contain server
    // responses or authentication details from the configured account.
    console.error(
      JSON.stringify({
        level: "error",
        event: "email.delivery_failed",
        module: "email",
      })
    );

    const error = new Error("Unable to send email at this time");
    error.statusCode = 503;
    error.status = 503;
    throw error;
  }
};

const sendVerificationOtp = ({ to, otp, expiresInMinutes }) =>
  sendOtpEmail({ to, otp, purpose: "verification", expiresInMinutes });

const sendPasswordResetOtp = ({ to, otp, expiresInMinutes }) =>
  sendOtpEmail({ to, otp, purpose: "password_reset", expiresInMinutes });

const sendSupportNotificationEmail = async ({ to, subject, text, html }) => {
  const config = readSmtpConfig();
  if (!config) {
    return { sent: false, reason: "not_configured" };
  }

  try {
    await getTransporter(config).sendMail({
      from: config.from,
      to,
      subject,
      text,
      html,
    });
    return { sent: true };
  } catch (_error) {
    console.error(
      JSON.stringify({
        level: "error",
        event: "support_email.delivery_failed",
        module: "email",
      })
    );
    return { sent: false, reason: "delivery_failed" };
  }
};

module.exports = {
  sendVerificationOtp,
  sendPasswordResetOtp,
  sendSupportNotificationEmail,
};

async function sendInvoiceEmail(to, number, pdf) {
  const config = readSmtpConfig();
  if (!config) return false;
  try {
    const result = await getTransporter(config).sendMail({
      from: config.from, to: { address: to, name: "" },
      subject: "Your invoice " + number,
      text: "Your invoice is attached as a PDF. Please contact your provider with any questions.",
      attachments: [{ filename: "Invoice-" + number + ".pdf", content: pdf, contentType: "application/pdf" }],
    });
    return result.accepted?.length === 1;
  } catch {
    return false;
  }
}

module.exports.sendInvoiceEmail = sendInvoiceEmail;
