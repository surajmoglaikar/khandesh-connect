import { Request, Response, NextFunction } from "express";
import { BusinessSwitchService } from "../services/business-switch.service";
import { STATUS_CODE } from "../utils/error-handling";

export const switchBusiness = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = res.locals.user.id;
    const { businessId } = req.params;

    const result = await BusinessSwitchService.switchBusiness(
      userId,
      String(businessId),
    );

    res.status(STATUS_CODE.OK).json(result);
  } catch (error) {
    next(error);
  }
};
