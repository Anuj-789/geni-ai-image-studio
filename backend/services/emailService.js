import nodemailer from "nodemailer";

// Brand settings
const BRAND_NAME = "Gen-i";
const BRAND_TAGLINE = "AI Image Studio";
const DEVELOPER_NAME = "Anuj Kumar";
const GITHUB_URL = "https://github.com/Anuj-789";
const ACCENT = "#6366f1";
const ACCENT_2 = "#8b5cf6";

// Logo (default URL, .env mein EMAIL_LOGO_URL se override ho sakta hai)
const LOGO_URL =
  process.env.EMAIL_LOGO_URL || "https://cnxup.com/f/2612/xSsLlxwv.png";

// Email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: process.env.EMAIL_SECURE === "true",

  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },

  connectionTimeout: 20000,
  greetingTimeout: 20000,
  socketTimeout: 30000,
});

// Escape HTML content
const escapeHtml = (value) => {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
};

const getExpiryMinutes = () => Number(process.env.OTP_EXPIRES_MINUTES) || 5;

// Logo block (image; fallback badge if URL is empty)
const logoHtml = () => {
  if (LOGO_URL) {
    return `<img src="${escapeHtml(LOGO_URL)}" width="72" height="72" alt="${BRAND_NAME}" style="display:block;margin:0 auto;width:72px;height:72px;border-radius:16px;border:0;outline:none;text-decoration:none;" />`;
  }
  return `
    <div style="width:64px;height:64px;line-height:64px;margin:0 auto;border-radius:16px;
      background-color:${ACCENT};background-image:linear-gradient(135deg,${ACCENT},${ACCENT_2});
      color:#ffffff;font-size:30px;font-weight:700;text-align:center;font-family:Arial,Helvetica,sans-serif;">
      G
    </div>`;
};

// Shared email template
const buildEmailHtml = ({ preheader, title, name, intro, label, code, note }) => `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#0b0b1a;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
      ${escapeHtml(preheader)}
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
      style="background-color:#0b0b1a;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"
            style="max-width:520px;background-color:#14142b;border:1px solid #2a2a4a;border-radius:20px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;">

            <!-- Header -->
            <tr>
              <td align="center" style="padding:32px 24px 20px;background-color:#14142b;background-image:linear-gradient(180deg,#1c1c3d,#14142b);">
                ${logoHtml()}
                <div style="margin-top:14px;font-size:22px;font-weight:700;color:#ffffff;letter-spacing:0.5px;">
                  ${BRAND_NAME}
                </div>
                <div style="margin-top:4px;font-size:12px;color:#a5a5c8;letter-spacing:2px;text-transform:uppercase;">
                  ${BRAND_TAGLINE}
                </div>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding:8px 32px 8px;color:#e5e7eb;">
                <h2 style="margin:12px 0 16px;font-size:22px;color:#ffffff;text-align:center;">
                  ${escapeHtml(title)}
                </h2>
                <p style="margin:0 0 12px;font-size:15px;line-height:1.6;color:#d1d5db;">
                  Hello <strong style="color:#ffffff;">${name}</strong>,
                </p>
                <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#d1d5db;">
                  ${intro}
                </p>

                <p style="margin:0 0 8px;font-size:12px;color:#a5a5c8;text-align:center;letter-spacing:1.5px;text-transform:uppercase;">
                  ${escapeHtml(label)}
                </p>

                <div style="text-align:center;margin:0 0 20px;">
                  <span style="display:inline-block;padding:16px 28px;border-radius:14px;
                    background-color:#0b0b1a;border:1px dashed ${ACCENT};
                    font-family:'Courier New',Courier,monospace;font-size:32px;font-weight:700;
                    letter-spacing:8px;color:#c4b5fd;">
                    ${code}
                  </span>
                </div>

                <p style="margin:0 0 20px;font-size:13px;line-height:1.6;color:#a5a5c8;text-align:center;">
                  This code expires in <strong style="color:#ffffff;">${getExpiryMinutes()} minutes</strong>.
                  Do not share it with anyone.
                </p>

                <div style="margin:0 0 24px;padding:12px 14px;border-radius:12px;background-color:#1c1c3d;
                  font-size:13px;line-height:1.6;color:#a5a5c8;">
                  ${note}
                </div>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td align="center" style="padding:20px 24px 28px;border-top:1px solid #2a2a4a;background-color:#10102a;">
                <div style="font-size:14px;font-weight:700;color:#ffffff;">${BRAND_NAME} – ${BRAND_TAGLINE}</div>
                <div style="margin-top:8px;font-size:12px;color:#a5a5c8;">Developed by ${DEVELOPER_NAME}</div>
                <div style="margin-top:4px;font-size:12px;color:#a5a5c8;">
                  By: <a href="${GITHUB_URL}" style="color:#c4b5fd;text-decoration:none;">${DEVELOPER_NAME}</a>
                </div>
                <div style="margin-top:12px;font-size:11px;color:#6b6b8f;">
                  This is an automated email. Please do not reply.
                </div>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

// Plain text footer
const textFooter = `
${BRAND_NAME} – ${BRAND_TAGLINE}
Developed by ${DEVELOPER_NAME}
By: ${DEVELOPER_NAME}
`;

const sender = () => ({
  name: `${BRAND_NAME} – ${BRAND_TAGLINE}`,
  address: process.env.EMAIL_FROM,
});

// SEND VERIFICATION EMAIL
export const sendVerificationEmail = async (email, name, code) => {
  const safeName = escapeHtml(name);
  const safeCode = escapeHtml(code);
  const minutes = getExpiryMinutes();

  const mailOptions = {
    from: sender(),
    to: email,
    subject: `Verify your ${BRAND_NAME} account`,

    text: `
Hello ${name},

Welcome to ${BRAND_NAME}! Your verification code is:

${code}

This code is valid for ${minutes} minutes.

If you did not request this verification, you can ignore this email.
${textFooter}`,

    html: buildEmailHtml({
      preheader: `Your ${BRAND_NAME} verification code is ${code}`,
      title: "Verify your email",
      name: safeName,
      intro: `Welcome to <strong style="color:#ffffff;">${BRAND_NAME}</strong>! Use the code below to verify your email and start creating AI images.`,
      label: "Verification code",
      code: safeCode,
      note: "If you did not create this account, you can safely ignore this email.",
    }),
  };

  try {
    const result = await transporter.sendMail(mailOptions);
    console.log("Verification email sent:", result.messageId);
    return result;
  } catch (error) {
    console.error("VERIFICATION EMAIL ERROR:", error.message);
    throw error;
  }
};

// SEND PASSWORD RESET EMAIL
export const sendPasswordResetEmail = async (email, name, code) => {
  const safeName = escapeHtml(name);
  const safeCode = escapeHtml(code);
  const minutes = getExpiryMinutes();

  const mailOptions = {
    from: sender(),
    to: email,
    subject: `Reset your ${BRAND_NAME} password`,

    text: `
Hello ${name},

We received a request to reset your ${BRAND_NAME} password.

Your password reset code is:

${code}

This code is valid for ${minutes} minutes.

If you did not request a password reset, please ignore this email.
${textFooter}`,

    html: buildEmailHtml({
      preheader: `Your ${BRAND_NAME} password reset code is ${code}`,
      title: "Reset your password",
      name: safeName,
      intro: `We received a request to reset your <strong style="color:#ffffff;">${BRAND_NAME}</strong> account password. Enter the code below to continue.`,
      label: "Password reset code",
      code: safeCode,
      note: "If you did not request a password reset, ignore this email. Your password will not change.",
    }),
  };

  try {
    const result = await transporter.sendMail(mailOptions);
    console.log("Password reset email sent:", result.messageId);
    return result;
  } catch (error) {
    console.error("PASSWORD RESET EMAIL ERROR:", error.message);
    throw error;
  }
};