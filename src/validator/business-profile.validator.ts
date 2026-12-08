import { z } from "zod";
import { message } from "../config/constant/messages";

const optionalText = (max: number) =>
  z.string().trim().max(max).nullable().optional();

export const updateBusinessProfileSchema = z.object({
  description: optionalText(1000),
  contact_email: z
    .email({
          error: message.errors.invalidEmailFormat,
        })
        .trim(),
  contact_phone: z
    .string()
    .trim()
    .regex(/^[0-9+()\-\s]{7,10}$/)
    .nullable()
    .optional(),
  website: z.string().trim().url().max(255).nullable().optional(),
  address_line1: optionalText(255),
  address_line2: optionalText(255),
  landmark: optionalText(150),
  city: optionalText(100),
  district: optionalText(100),
  state: optionalText(100),
  country: z.string().trim().min(2).max(100).optional(),
  postal_code: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9\s-]{3,10}$/)
    .nullable()
    .optional(),
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one profile field is required" }
);

export type UpdateBusinessProfileInput = z.infer<
  typeof updateBusinessProfileSchema
>;
