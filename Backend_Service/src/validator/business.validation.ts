import { z } from "zod";

export const registerBusinessSchema = z.object({
  name: z.string().min(2).max(150).trim(),
  type: z.enum([
    "HOTEL",
    "RESTAURANT",
    "CAFE",
    "OTHER",
  ]),
});