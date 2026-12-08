import { Request, Response, NextFunction } from "express";
import { HotelConfigurationService } from "../services/hotel-configuration.service";
import { STATUS_CODE } from "../utils/error-handling";

export class HotelConfigurationController {
  static async create(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { businessId } = req.params;

      const configuration = await HotelConfigurationService.create(
        String(businessId),
        req.body
      );

      return res.status(STATUS_CODE.CREATED).json({
        success: true,
        message: "Hotel configuration created successfully",
        data: configuration,
      });
    } catch (error) {
      next(error);
    }
  }

  static async get(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { businessId } = req.params;

      const configuration = await HotelConfigurationService.get(
        String(businessId)
      );

      return res.status(STATUS_CODE.OK).json({
        success: true,
        message: "Hotel configuration fetched successfully",
        data: configuration,
      });
    } catch (error) {
      next(error);
    }
  }

  static async update(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { businessId } = req.params;

      const configuration = await HotelConfigurationService.update(
        String(businessId),
        req.body
      );

      return res.status(STATUS_CODE.OK).json({
        success: true,
        message: "Hotel configuration updated successfully",
        data: configuration,
      });
    } catch (error) {
      next(error);
    }
  }
}
