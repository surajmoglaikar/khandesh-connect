import crypto from "crypto";
import { env } from "../config/env";

export const generateOTP = (): string => {
  return crypto.randomInt(100000, 1000000).toString();
};

export const getOTPExpiry = (): Date => {
  return new Date(
    Date.now() + env.OTP_EXPIRY_MINUTES * 60 * 1000
  );
};