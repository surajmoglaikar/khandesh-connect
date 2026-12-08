import dotenv from "dotenv";
dotenv.config();

const required = [
  "DB_HOST",
  "DB_USERNAME",
  "DB_PASSWORD",
  "DB_NAME",
  "JWT_ACCESS_SECRET",
  "JWT_REFRESH_SECRET",
  "SMTP_USER",
  "SMTP_PASSWORD",
];

for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing environment variable: ${key}`);
  }
}

export const env = {
  NODE_ENV :  process.env.NODE_ENV,
  PORT: process.env.PORT,
  CORS_ORIGIN: process.env.CORS_ORIGIN,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET!,
  JWT_ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  OTP_EXPIRY_MINUTES : Number(process.env.OTP_EXPIRY_MINUTES || 5),
  SMTP_HOST: process.env.SMTP_HOST || "smtp.gmail.com",
  SMTP_PORT: Number(process.env.SMTP_PORT || 587),
  SMTP_SECURE: process.env.SMTP_SECURE === "true",
  SMTP_USER: process.env.SMTP_USER!,
  SMTP_PASSWORD: process.env.SMTP_PASSWORD!,
  SMTP_FROM: process.env.SMTP_FROM || process.env.SMTP_USER,
  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET!,
  JWT_SECRET: process.env.JWT_SECRET!
}

export const DATABASE = {
    HOST: process.env.DB_HOST,
    PORT: Number(process.env.DB_PORT) || 5432,
    USERNAME: process.env.DB_USERNAME,
    PASSWORD: process.env.DB_PASSWORD,
    NAME: process.env.DB_NAME,
    MAX_CONNECTIONS: Number(process.env.DB_MAX_CONNECTIONS),
    IDLE_TIMEOUT_MS: Number(process.env.DB_IDLE_TIMEOUT_MS),
    CONNECT_TIMEOUT_MS: Number(process.env.DB_CONNECT_TIMEOUT_MS)
};