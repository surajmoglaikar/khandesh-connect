import { Request, Response, NextFunction } from "express";
import { BusinessSwitchService } from "../services/business-switch.service";

export const switchBusiness = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = res.locals.user.id;
    const { businessId } = req.params;

    const result = await BusinessSwitchService.switchBusiness(
      userId,
      String(businessId)
    );

    res.status(200).json({
      success: true,
      message: "Business switched successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
