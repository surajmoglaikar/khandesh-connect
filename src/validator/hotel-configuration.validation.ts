import { z } from "zod";

const optionalText = (max: number) =>
  z.string().trim().max(max).nullable().optional();

export const createHotelConfigurationSchema = z.object({
  displayName: z.string().trim().min(2).max(150),
  phone: optionalText(20),
  email: z.email().max(150).nullable().optional(),
  address: z.string().trim().max(1000).nullable().optional(),
  gstNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
      "Invalid GST number"
    )
    .nullable()
    .optional(),
  currency: z.string().length(3).regex(/^[A-Z]{3}$/).optional(),
  timezone: z.string().min(1).max(50).optional(),
  taxEnabled: z.boolean().optional(),
}).strict();

export const updateHotelConfigurationSchema = z.object({
  displayName: z.string().trim().min(2).max(150).optional(),
  phone: optionalText(20),
  email: z.email().max(150).nullable().optional(),
  address: z.string().trim().max(1000).nullable().optional(),
  gstNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/,
      "Invalid GST number"
    )
    .nullable()
    .optional(),
  currency: z.string().length(3).regex(/^[A-Z]{3}$/).optional(),
  timezone: z.string().min(1).max(50).optional(),
  taxEnabled: z.boolean().optional(),
  isActive: z.boolean().optional(),
})
.strict()
.refine(
  (data) => Object.keys(data).length > 0,
  "At least one field is required"
);
