import { z } from "zod";
import { RestaurantTableStatus } from "../models/restaurant-table.model";

export const createRestaurantTableSchema = z.object({
  tableNumber: z.string().trim().min(1).max(30),
  tableName: z.string().trim().max(100).nullable().optional(),
  capacity: z.number().int().min(1).max(100).optional(),
  section: z.string().trim().max(100).nullable().optional(),
}).strict();

export const updateRestaurantTableSchema = z.object({
  tableNumber: z.string().trim().min(1).max(30).optional(),
  tableName: z.string().trim().max(100).nullable().optional(),
  capacity: z.number().int().min(1).max(100).optional(),
  section: z.string().trim().max(100).nullable().optional(),
})
.strict()
.refine(
  (data) => Object.keys(data).length > 0,
  "At least one field is required"
);

export const changeRestaurantTableStatusSchema = z.object({
  status: z.enum([
    RestaurantTableStatus.AVAILABLE,
    RestaurantTableStatus.RESERVED,
  ]),
}).strict();

export const listRestaurantTablesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.nativeEnum(RestaurantTableStatus).optional(),
  section: z.string().trim().max(100).optional(),
}).strict();
