import { z } from "zod";
import { MenuCategoryType } from "../models/menu-category.model";

export const createMenuCategorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(500).nullable().optional(),
  categoryType: z.enum(["VEG", "NON_VEG", "DRINKS", "OTHER"]),
  displayOrder: z.number().int().min(0).optional(),
});

export const updateMenuCategorySchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(500).nullable().optional(),
  categoryType: z.enum(["VEG", "NON_VEG", "DRINKS", "OTHER"]).optional(),
  displayOrder: z.number().int().min(0).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required" }
);

export const updateMenuCategoryStatusSchema = z.object({
  isActive: z.boolean(),
});

export const reorderMenuCategoriesSchema = z.object({
  categories: z.array(
    z.object({
      id: z.string().uuid(),
      displayOrder: z.number().int().min(0),
    })
  ).min(1),
});

export const listMenuCategoriesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  categoryType: z.nativeEnum(MenuCategoryType).optional(),
  isActive: z.enum(["true", "false"]).optional(),
  search: z.string().trim().max(100).optional(),
});
