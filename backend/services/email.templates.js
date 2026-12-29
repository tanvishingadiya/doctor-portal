const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const EMAIL_PURPOSES = {
  verification: {
    subject: "Verify your Telemedicine account",
    label: "Email verification",
    introduction: "Use this code to verify your email address and finish setting up your account.",
  },
  password_reset: {
    subject: "Your Telemedicine password reset code",
    label: "Password reset",
    introduction: "Use this code to continue resetting the password for your account.",
  },
};

const buildOtpEmail = ({ purpose, otp, expiresInMinutes }) => {
  const emailPurpose = EMAIL_PURPOSES[purpose];

  if (!emailPurpose) {
    throw new Error("Unsupported email OTP purpose");
  }

  const safeOtp = escapeHtml(otp);
  const expiry = `${Number(expiresInMinutes)} minutes`;
  const text = [
    emailPurpose.label,
    "",
    emailPurpose.introduction,
    `Your one-time code is: ${otp}`,
    `This code expires in ${expiry}.`,
    "If you did not request this code, you can ignore this email.",
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${escapeHtml(emailPurpose.subject)}</title>
  </head>
  <body style="margin:0;background:#f3f6fb;color:#172033;font-family:Arial,Helvetica,sans-serif;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f6fb;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#ffffff;border:1px solid #e5eaf2;border-radius:12px;">
            <tr>
              <td style="padding:28px 32px 8px;font-size:20px;font-weight:700;color:#155eef;">Telemedicine</td>
            </tr>
            <tr>
              <td style="padding:16px 32px 8px;">
                <h1 style="margin:0 0 12px;font-size:24px;line-height:1.3;color:#172033;">${escapeHtml(emailPurpose.label)}</h1>
                <p style="margin:0;font-size:15px;line-height:1.6;color:#475467;">${escapeHtml(emailPurpose.introduction)}</p>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:24px 32px 16px;">
                <div style="display:inline-block;padding:14px 24px;border:1px solid #d0d5dd;border-radius:8px;background:#f9fafb;color:#101828;font-size:32px;font-weight:700;letter-spacing:8px;">${safeOtp}</div>
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:0 32px 24px;font-size:14px;line-height:1.6;color:#475467;">This code expires in <strong>${escapeHtml(expiry)}</strong>.</td>
            </tr>
            <tr>
              <td style="padding:20px 32px;border-top:1px solid #e5eaf2;font-size:13px;line-height:1.6;color:#667085;">If you did not request this code, you can ignore this email. For your security, never share this code with anyone.</td>
            </tr>
          </table>
          <p style="max-width:560px;margin:16px auto 0;font-size:12px;line-height:1.5;color:#98a2b3;">This is an automated message from Telemedicine. Please do not reply.</p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject: emailPurpose.subject, text, html };
};

module.exports = { buildOtpEmail };
