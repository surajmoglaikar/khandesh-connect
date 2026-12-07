import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2).max(150).trim(),
  email: z.string().email().max(255),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  token: z.string(),
  platform: z.string(),
  deviceId: z.string()
});

export const verifyOtpSchema = z.object({
  email: z.string().email(),
  otp: z.string().regex(/^\d{6}$/),
});

export const resendOtpSchema = z.object({
  email: z.string().email(),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1),
});