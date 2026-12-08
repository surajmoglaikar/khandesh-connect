import { Request, Response, NextFunction } from "express";
import { BusinessProfileService } from "../services/business-profile.service";
import { STATUS_CODE } from "../utils/error-handling";
import { updateBusinessProfileSchema } from "../validator/business-profile.validator";

export class BusinessProfileController {
  /**
   * GET business profile
   */
  static async getProfile(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { businessId } = req.params;

      const profile =
        await BusinessProfileService.getOrCreateProfile(String(businessId));

      res.status(STATUS_CODE.OK).json({
        message: "Business profile fetched successfully",
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH business profile
   */
  static async updateProfile(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { businessId } = req.params;

      const validation = updateBusinessProfileSchema.safeParse(req.body);

      if (!validation.success) {
        res.status(STATUS_CODE.BAD_REQUEST).json({
          message: "Invalid business profile data",
          errors: validation.error.flatten(),
        });
        return;
      }

      const profile = await BusinessProfileService.updateProfile(
        String(businessId),
        validation.data
      );

      res.status(STATUS_CODE.OK).json({
        message: "Business profile updated successfully",
        data: profile,
      });
    } catch (error) {
      next(error);
    }
  }
}
