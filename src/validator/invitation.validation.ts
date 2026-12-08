import z from "zod";
import { message } from "../config/constant/messages";

export const inviteSchema = z.object({
  email: z
      .email({
        error: message.errors.invalidEmailFormat,
      })
      .trim(),
  role: z.enum(["MANAGER", "STAFF"]),
});

export const acceptSchema = z.object({
  token: z.string().min(32).max(256),
});

export const roleSchema = z.object({
  role: z.enum(["MANAGER", "STAFF"]),
});