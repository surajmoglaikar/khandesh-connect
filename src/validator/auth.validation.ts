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
  token: z.string(),
  platform: z.string(),
  deviceId: z.string(),
});

export const verifyOtpSchema = z.object({
  email: z
    .email({
      error: message.errors.invalidEmailFormat,
    })
    .trim(),
  otp: z.string().regex(/^\d{6}$/),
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
