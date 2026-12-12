import { Request, Response, NextFunction } from "express";
import { TableDashboardService } from "../services/table-dashboard.service";
import { STATUS_CODE } from "../utils/error-handling";

export class TableDashboardController {
  static async getDashboard(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const dashboard = await TableDashboardService.getDashboard(
        String(req.params.businessId)
      );

      return res.status(STATUS_CODE.OK).json({
        success: true,
        message: "Table dashboard fetched successfully",
        data: dashboard,
      });
    } catch (error) {
      next(error);
    }
  }
}
