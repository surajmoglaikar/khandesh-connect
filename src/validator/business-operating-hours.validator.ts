import { z } from "zod";

const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Time must be in HH:mm format");

const shiftSchema = z
  .object({
    shift_name: z.string().trim().min(1).max(50).nullable().optional(),
    opening_time: timeSchema.nullable(),
    closing_time: timeSchema.nullable(),
    is_closed: z.boolean().default(false),
  })
  .strict()
  .superRefine((shift, ctx) => {
    if (shift.is_closed) {
      if (shift.opening_time || shift.closing_time) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Closed shifts cannot have opening or closing times",
        });
      }
      return;
    }

    if (!shift.opening_time || !shift.closing_time) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Opening and closing times are required",
      });
      return;
    }

    if (shift.opening_time === shift.closing_time) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Opening and closing times cannot be identical",
      });
    }
  });

const daySchema = z
  .object({
    day_of_week: z.number().int().min(0).max(6),
    shifts: z.array(shiftSchema).min(1).max(10),
  })
  .strict();

export const weeklyScheduleSchema = z
  .object({
    schedule: z.array(daySchema).length(7),
  })
  .strict()
  .superRefine((data, ctx) => {
    const days = data.schedule.map((day) => day.day_of_week);

    if (new Set(days).size !== 7) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Each day of the week must appear exactly once",
      });
    }

    data.schedule.forEach((day, dayIndex) => {
      const shifts = day.shifts;
      const closed = shifts.some((shift) => shift.is_closed);

      if (closed && shifts.length > 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["schedule", dayIndex, "shifts"],
          message: "A closed day cannot contain multiple shifts",
        });
      }

      const openShifts = shifts
        .filter((shift) => !shift.is_closed)
        .sort((a, b) =>
          (a.opening_time ?? "").localeCompare(b.opening_time ?? ""),
        );

      for (let i = 1; i < openShifts.length; i++) {
        if (openShifts[i - 1].closing_time! > openShifts[i].opening_time!) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["schedule", dayIndex, "shifts"],
            message: "Operating shifts cannot overlap",
          });
        }
      }
    });
  });

export type WeeklyScheduleInput = z.infer<typeof weeklyScheduleSchema>;
