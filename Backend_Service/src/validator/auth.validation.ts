import { z } from "zod";
import { message } from "../config/constant/messages";

export const registerSchema = z.object({
  name: z.string().min(2).max(150).trim(),
  email: z
    .email({
      error: message.errors.invalidEmailFormat,
    })
    .trim(),
  password: z
    .string()
    .min(8, { error: message.errors.invalidPasswordLength })
    .max(72, { error: message.errors.passwordTooLong })
    .regex(
      /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?`~]).+$/,
      {
        error: message.errors.invalidPasswordFormat,
      },
    ),
});

export const loginSchema = z.object({
  email: z
    .email({
      error: message.errors.invalidEmailFormat,
    })
    .trim(),
  password: z.string().min(1),
  token: z.string().optional(),
  platform: z.string().optional(),
  deviceId: z.string().optional(),
});

export const verifyOtpSchema = z.object({
  email: z
    .email({
      error: message.errors.invalidEmailFormat,
    })
    .trim(),
  otp: z.string()
    .length(6, "OTP must be exactly 6 digits")
    .regex(/^\d{6}$/, "OTP must contain only numbers"),
    });

export const resendOtpSchema = z.object({
  email: z
    .email({
      error: message.errors.invalidEmailFormat,
    })
    .trim(),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});
