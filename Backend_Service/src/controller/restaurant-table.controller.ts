import { Request, Response, NextFunction } from "express";
import { RestaurantTableService } from "../services/restaurant-table.service";
import { STATUS_CODE } from "../utils/error-handling";
import { listRestaurantTablesSchema } from "../validator/restaurant-table.validation";

export class RestaurantTableController {
  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const table = await RestaurantTableService.create(
        String(req.params.businessId),
        req.body
      );

      return res.status(STATUS_CODE.CREATED).json({
        success: true,
        message: "Restaurant table created successfully",
        data: table,
      });
    } catch (error) {
      next(error);
    }
  }

  static async list(req: Request, res: Response, next: NextFunction) {
  try {
    const filters = listRestaurantTablesSchema.parse(req.query);

    const result = await RestaurantTableService.list(
      String(req.params.businessId),
      filters
    );

    return res.status(STATUS_CODE.OK).json({
      success: true,
      message: "Restaurant tables fetched successfully",
      data: result.items,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
}

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const table = await RestaurantTableService.getById(
        String(req.params.businessId),
        String(req.params.tableId)
      );

      return res.status(STATUS_CODE.OK).json({
        success: true,
        message: "Restaurant table fetched successfully",
        data: table,
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const table = await RestaurantTableService.update(
        String(req.params.businessId),
        String(req.params.tableId),
        req.body
      );

      return res.status(STATUS_CODE.OK).json({
        success: true,
        message: "Restaurant table updated successfully",
        data: table,
      });
    } catch (error) {
      next(error);
    }
  }

  static async changeStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const table = await RestaurantTableService.changeStatus(
        String(req.params.businessId),
        String(req.params.tableId),
        req.body.status
      );

      return res.status(STATUS_CODE.OK).json({
        success: true,
        message: "Restaurant table status updated successfully",
        data: table,
      });
    } catch (error) {
      next(error);
    }
  }

  static async archive(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await RestaurantTableService.archive(
        String(req.params.businessId),
        String(req.params.tableId)
      );

      return res.status(STATUS_CODE.OK).json({
        success: true,
        message: "Restaurant table archived successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
