import { Request, Response, NextFunction } from "express";
import { MenuCategoryService } from "../services/menu-category.service";
import { listMenuCategoriesQuerySchema } from "../validator/menu-category.validator";


export class MenuCategoryController {
  // Create category
  static async create(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { businessId } = req.params;

      const category = await MenuCategoryService.create(
        String(businessId),
        req.body
      );

      res.status(201).json({
        success: true,
        message: "Menu category created successfully",
        data: category,
      });
    } catch (error) {
      next(error);
    }
  }

  // List categories
  static async list(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { businessId } = req.params;

      const filters = listMenuCategoriesQuerySchema.parse(req.query);

      const result = await MenuCategoryService.list(
        String(businessId),
        {
          ...filters,
          isActive:
            filters.isActive === undefined
              ? undefined
              : filters.isActive === "true",
        }
      );

      res.status(200).json({
        success: true,
        message: "Menu categories fetched successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  // Get category by ID
  static async getById(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const category = await MenuCategoryService.getById(
        String(req.params.businessId),
        String(req.params.categoryId)
      );

      res.status(200).json({
        success: true,
        message: "Menu category fetched successfully",
        data: category,
      });
    } catch (error) {
      next(error);
    }
  }

  // Update category
  static async update(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const category = await MenuCategoryService.update(
        String(req.params.businessId),
        String(req.params.categoryId),
        req.body
      );

      res.status(200).json({
        success: true,
        message: "Menu category updated successfully",
        data: category,
      });
    } catch (error) {
      next(error);
    }
  }

  // Activate / deactivate category
  static async updateStatus(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const category = await MenuCategoryService.updateStatus(
        String(req.params.businessId),
        String(req.params.categoryId),
        req.body.isActive
      );

      res.status(200).json({
        success: true,
        message: "Menu category status updated successfully",
        data: category,
      });
    } catch (error) {
      next(error);
    }
  }

  // Reorder categories
  static async reorder(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = await MenuCategoryService.reorder(
        String(req.params.businessId),
        req.body.categories
      );

      res.status(200).json({
        success: true,
        message: "Menu categories reordered successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
