import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../database";
import { BusinessMembership, BusinessRole } from "../models/business-membership.model";
import { BusinessStatus } from "../models/business.model";
import { STATUS_CODE } from "../utils/error-handling";

export const requireBusinessAccess = (
  allowedRoles?: BusinessRole[]
) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user?.userId;
      const businessId = req.params.businessId;

      if (!userId || !businessId) {
        return res.status(STATUS_CODE.BAD_REQUEST).json({
          message: "Business ID required",
        });
      }

      const membership = await AppDataSource
        .getRepository(BusinessMembership)
        .createQueryBuilder("membership")
        .innerJoinAndSelect(
          "membership.business",
          "business"
        )
        .where("membership.user_id = :userId", { userId })
        .andWhere("membership.business_id = :businessId", {
          businessId,
        })
        .andWhere("membership.is_active = true")
        .getOne();

      if (!membership) {
        return res.status(STATUS_CODE.FORBIDDEN).json({
          message: "You do not have access to this business",
        });
      }

      if (
        membership.business.status !== BusinessStatus.APPROVED
      ) {
        return res.status(STATUS_CODE.FORBIDDEN).json({
          message: "Business is not approved",
        });
      }

      if (
        allowedRoles &&
        !allowedRoles.includes(membership.role)
      ) {
        return res.status(STATUS_CODE.FORBIDDEN).json({
          message: "Insufficient business permissions",
        });
      }

      res.locals.business = membership.business;
      res.locals.membership = membership;

      next();
    } catch {
      return res.status(STATUS_CODE.INTERNAL_SERVER_ERROR).json({
        message: "Business authorization failed",
      });
    }
  };
};