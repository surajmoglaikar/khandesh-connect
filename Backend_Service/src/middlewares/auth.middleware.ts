import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { AppDataSource } from "../database";
import { User } from "../models/user.model";
import { STATUS_CODE } from "../utils/error-handling";
import { message } from "../config/constant/messages";

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        isSuperAdmin: boolean;
      };
    }
  }
}

export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      return res.status(STATUS_CODE.UNAUTHORIZED).json({
        message: message.success.authRequired,
      });
    }

    const token = authorization.split(" ")[1];
    const payload = verifyAccessToken(token);

    if (payload.type !== "access") {
      return res.status(STATUS_CODE.UNAUTHORIZED).json({
        message: message.errors.invalidAccessToken,
      });
    }

    const user = await AppDataSource.getRepository(User).findOne({
      where: {
        id: payload.userId,
        is_active: true,
        is_email_verified: true,
      },
    });

    if (!user) {
      return res.status(STATUS_CODE.UNAUTHORIZED).json({
        message: message.errors.userNotFound,
      });
    }

    req.user = {
      userId: user.id,
      isSuperAdmin: user.is_super_admin,
    };

    next();
  } catch {
    return res.status(STATUS_CODE.UNAUTHORIZED).json({
      message: message.errors.expireAccessToken,
    });
  }
};

export const requireSuperAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (!req.user?.isSuperAdmin) {
    return res.status(STATUS_CODE.FORBIDDEN).json({
      message: message.errors.superAdmin,
    });
  }

  next();
};