import { mailTransporter } from "../config/email.config";
import { env } from "../config/env";
import logger from "../utils/logger";
import fs from "fs";
import path from "path";

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

/**
 * Generic email service
 */
export const sendEmail = async ({
  to,
  subject,
  html,
}: SendEmailParams): Promise<void> => {
  try {
    await mailTransporter.sendMail({
      from: env.SMTP_FROM,
      to,
      subject,
      html,
    });

    logger.info(`Email sent successfully to ${to}`);
  } catch (error) {
    logger.error(
      `Failed to send email to ${to}: ${
        error instanceof Error ? error.stack : String(error)
      }`,
    );

    throw error;
  }
};

/**
 * Send email verification OTP
 */
export const sendVerificationEmail = async (
  email: string,
  otp: string,
): Promise<void> => {
  const templatePath = path.resolve(__dirname, "../templates/otp.html");

  let html = fs.readFileSync(templatePath, "utf-8");
  html = html
    .replace(/{{OTP}}/g, otp)
    .replace(/{{OTP_EXPIRY_MINUTES}}/g, String(env.OTP_EXPIRY_MINUTES))
    .replace(/{{YEAR}}/g, String(new Date().getFullYear()));

  await sendEmail({
    to: email,
    subject: "Khandesh Connect - Email Verification",
    html,
  });
};

export const sendBusinessInvitationEmail = async (
  email: string,
  businessName: string,
  invitationUrl: string,
): Promise<void> => {
  await mailTransporter.sendMail({
    from: env.SMTP_FROM,
    to: email,
    subject: `Invitation to join ${businessName} on Khandesh Connect`,
    html: `
      <div style="font-family:Arial,sans-serif">
        <h2>You've been invited!</h2>

        <p>
          You have been invited to join
          <strong>${businessName}</strong> on Khandesh Connect.
        </p>

        <p>
          <a href="${invitationUrl}">
            Accept Invitation
          </a>
        </p>

        <p>This invitation expires in 24 hours.</p>
      </div>
    `,
  });
};
