
import { Request, Response, NextFunction } from "express";
import { AppError, STATUS_CODE } from "../utils/error-handling";

export function notFoundMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  next(
    new AppError(
      `Route not found: ${req.method} ${req.originalUrl}`,
      STATUS_CODE.NOT_FOUND
    )
  );
}
