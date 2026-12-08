import { Request, Response, NextFunction } from "express";
import { BusinessAvailabilityService } from "../services/business-availability.service";
import { updateAvailabilitySchema } from "../validator/business-availability.validator";

export class BusinessAvailabilityController {
  static async getAvailability(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const data =
        await BusinessAvailabilityService.getAvailability(
          String(req.params.businessId)
        );

      res.status(200).json({
        message: "Business availability fetched successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateAvailability(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const validation = updateAvailabilitySchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          message: "Invalid availability details",
          errors: validation.error.flatten(),
        });
        return;
      }

      const data =
        await BusinessAvailabilityService.updateAvailability(
          String(req.params.businessId),
          validation.data
        );

      res.status(200).json({
        message: "Business availability updated successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }
}
