import { Request, Response, NextFunction } from "express";
import { permissionService } from "../services/permission.service";
import { STATUS_CODE } from "../utils/error-handling";

export const requirePermission = (permissionKey: string) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const userId = req.user?.userId;
      const businessId = req.params.businessId;

      // Authentication validation
      if (!userId) {
        res.status(STATUS_CODE.UNAUTHORIZED).json({
          message: "Authentication required",
        });
        return;
      }

      // Business context validation
      if (!businessId) {
        res.status(STATUS_CODE.BAD_REQUEST).json({
          message: "Business ID is required",
        });
        return;
      }

      // Database-driven permission validation
      const hasAccess = await permissionService.hasPermission(
        userId,
        String(businessId),
        permissionKey,
      );

      if (!hasAccess) {
        res.status(STATUS_CODE.FORBIDDEN).json({
          message: "You do not have permission to perform this action",
        });
        return;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};