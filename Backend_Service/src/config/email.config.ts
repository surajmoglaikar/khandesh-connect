import nodemailer from "nodemailer";
import logger from "../utils/logger";

export const mailTransporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
    },
});

export const verifySMTPConnection = async (): Promise<void> => {
    try {
        await mailTransporter.verify();
        logger.info("SMTP connection established successfully");
    } catch (error) {
        logger.error("SMTP connection failed:", error);
        throw error;
    }
};
