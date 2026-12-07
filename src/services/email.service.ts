import { mailTransporter } from "../config/email.config";
import { env } from "../config/env";
import logger from "../utils/logger";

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
            }`
        );

        throw error;
    }
};

/**
 * Send email verification OTP
 */
export const sendVerificationEmail = async (
    email: string,
    otp: string
): Promise<void> => {
    const html = `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>Welcome to LocalOne!</h2>

            <p>Your email verification OTP is:</p>

            <h1 style="letter-spacing: 8px;">${otp}</h1>

            <p>This OTP expires in ${env.OTP_EXPIRY_MINUTES} minutes.</p>

            <p>Please do not share this OTP with anyone.</p>

            <p>If you did not request this, please ignore this email.</p>

            <p>Thanks,<br/>LocalOne Team</p>
        </div>
    `;

    await sendEmail({
        to: email,
        subject: "LocalOne - Email Verification",
        html,
    });
};
