import { Request, Response, NextFunction } from "express";
import { BusinessOperatingHoursService } from "../services/business-operating-hours.service";
import { weeklyScheduleSchema } from "../validator/business-operating-hours.validator";

export class BusinessOperatingHoursController {
  static async getSchedule(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const schedule =
        await BusinessOperatingHoursService.getSchedule(
          String(req.params.businessId)
        );

      res.status(200).json({
        message: "Operating hours fetched successfully",
        data: schedule,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateSchedule(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const validation = weeklyScheduleSchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          message: "Invalid operating hours",
          errors: validation.error.flatten(),
        });
        return;
      }

      const schedule =
        await BusinessOperatingHoursService.updateSchedule(
          String(req.params.businessId),
          validation.data
        );

      res.status(200).json({
        message: "Operating hours updated successfully",
        data: schedule,
      });
    } catch (error) {
      next(error);
    }
  }
}
