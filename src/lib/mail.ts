import nodemailer from "nodemailer";

const FROM_EMAIL = process.env.CONTACT_FROM_EMAIL || "tribal3tech@gmail.com";
const TO_EMAIL = process.env.CONTACT_TO_EMAIL || "tribal3tech@gmail.com";

export function getTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;

  return nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function sendContactEmail({
  name,
  email,
  message,
}: {
  name: string;
  email: string;
  message: string;
}) {
  const transporter = getTransporter();
  if (!transporter) {
    throw new Error(
      "Email is not configured. Add GMAIL_USER and GMAIL_APP_PASSWORD to .env.local"
    );
  }

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #06b6d4; border-bottom: 2px solid #06b6d4; padding-bottom: 8px;">
        New Contact Form Submission
      </h2>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px; border: 1px solid #e2e8f0; width: 140px; background: #f8fafc;"><strong>Name</strong></td>
          <td style="padding: 8px; border: 1px solid #e2e8f0;">${name}</td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #e2e8f0; background: #f8fafc;"><strong>Email</strong></td>
          <td style="padding: 8px; border: 1px solid #e2e8f0;"><a href="mailto:${email}">${email}</a></td>
        </tr>
        <tr>
          <td style="padding: 8px; border: 1px solid #e2e8f0; background: #f8fafc;"><strong>Received</strong></td>
          <td style="padding: 8px; border: 1px solid #e2e8f0;">${new Date().toLocaleString()}</td>
        </tr>
      </table>
      <h3 style="margin-top: 20px;">Message</h3>
      <p style="white-space: pre-wrap; padding: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">${message}</p>
      <p style="color: #94a3b8; font-size: 12px; margin-top: 20px;">Sent from the Tribal 3 contact form</p>
    </div>
  `;

  await transporter.sendMail({
    from: `"Tribal 3 Contact Form" <${FROM_EMAIL}>`,
    to: TO_EMAIL,
    replyTo: email,
    subject: `New Contact Form Submission from ${name}`,
    text: `Name: ${name}\nEmail: ${email}\nReceived: ${new Date().toLocaleString()}\n\nMessage:\n${message}`,
    html,
  });
}

export async function sendGiveawayConfirmationEmail({
  to,
  fullName,
  businessName,
  registrationId,
}: {
  to: string;
  fullName: string;
  businessName: string;
  registrationId: string;
}) {
  const transporter = getTransporter();
  if (!transporter) {
    throw new Error(
      "Email is not configured. Add GMAIL_USER and GMAIL_APP_PASSWORD to .env.local"
    );
  }

  const firstName = fullName.split(/\s+/)[0] || fullName;
  const safeFirstName = escapeHtml(firstName);
  const safeBusiness = escapeHtml(businessName);
  const safeId = escapeHtml(registrationId);

  const html = `
    <div style="font-family: Arial, sans-serif; background: #e9f3ff; padding: 28px 16px;">
      <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #dbe9fc;">
        <div style="background: linear-gradient(135deg, #0b488c, #0f64c6); padding: 28px; text-align: center;">
          <p style="margin: 0; color: #dbe9fc; font-size: 12px; letter-spacing: 2px; text-transform: uppercase;">Tribal 3 New Year Giveaway</p>
          <h1 style="margin: 10px 0 0; color: #ffffff; font-size: 26px;">You&rsquo;re In, ${safeFirstName}!</h1>
        </div>
        <div style="padding: 28px;">
          <p style="margin: 0 0 14px; color: #0d2550; font-size: 15px; line-height: 1.6;">
            Thank you for entering the Tribal 3 New Year Free Website Giveaway. We have successfully received your registration for
            <strong>${safeBusiness}</strong>.
          </p>
          <table style="width: 100%; border-collapse: collapse; margin: 18px 0;">
            <tr>
              <td style="padding: 10px 12px; border: 1px solid #dbe9fc; background: #f4f9ff; width: 150px; color: #335792; font-size: 13px;">Registration ID</td>
              <td style="padding: 10px 12px; border: 1px solid #dbe9fc; color: #0d2550; font-size: 13px; font-weight: bold;">${safeId}</td>
            </tr>
            <tr>
              <td style="padding: 10px 12px; border: 1px solid #dbe9fc; background: #f4f9ff; color: #335792; font-size: 13px;">Business</td>
              <td style="padding: 10px 12px; border: 1px solid #dbe9fc; color: #0d2550; font-size: 13px;">${safeBusiness}</td>
            </tr>
          </table>
          <p style="margin: 0 0 14px; color: #335792; font-size: 14px; line-height: 1.6;">
            Keep this email for your records. The winner will be contacted using the email address or WhatsApp number you provided.
          </p>
          <p style="margin: 0; color: #4f6fa6; font-size: 13px; line-height: 1.6;">
            Questions? Simply reply to this email or contact us at
            <a href="mailto:${TO_EMAIL}" style="color: #0f64c6;">${TO_EMAIL}</a>.
          </p>
        </div>
        <div style="padding: 18px 28px; background: #f4f9ff; text-align: center; border-top: 1px solid #dbe9fc;">
          <p style="margin: 0; color: #738fbe; font-size: 12px;">Tribal 3 &bull; tribal3.bond</p>
        </div>
      </div>
    </div>
  `;

  const text = `Hi ${firstName},

Thank you for entering the Tribal 3 New Year Free Website Giveaway. We have successfully received your registration for ${businessName}.

Registration ID: ${registrationId}

Keep this email for your records. The winner will be contacted using the email address or WhatsApp number you provided.

Questions? Reply to this email or contact us at ${TO_EMAIL}.

Tribal 3
tribal3.bond`;

  const mail = {
    from: `"Tribal 3 Giveaway" <${FROM_EMAIL}>`,
    to,
    replyTo: TO_EMAIL,
    subject: "You're entered - Tribal 3 New Year Free Website Giveaway",
    text,
    html,
  };

  let lastError: unknown = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await transporter.sendMail(mail);
      return;
    } catch (error) {
      lastError = error;
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 1200));
      }
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Confirmation email could not be sent.");
}
