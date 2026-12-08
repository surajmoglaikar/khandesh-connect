import { z } from "zod";
import { BusinessAvailability } from "../models/business.model";

export const updateAvailabilitySchema = z.object({
  availability: z.nativeEnum(BusinessAvailability),

  availability_reason: z
    .string()
    .trim()
    .max(255)
    .nullable()
    .optional(),

  availability_until: z
    .string()
    .datetime({ offset: true })
    .nullable()
    .optional(),
}).strict().superRefine((data, ctx) => {
  if (
    data.availability_until &&
    new Date(data.availability_until).getTime() <= Date.now()
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["availability_until"],
      message: "Availability end time must be in the future",
    });
  }

  if (
    data.availability === BusinessAvailability.OPEN &&
    data.availability_until
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["availability_until"],
      message: "OPEN availability cannot have an expiry time",
    });
  }
});

export type UpdateAvailabilityInput = z.infer<
  typeof updateAvailabilitySchema
>;
