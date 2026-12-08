import {
  Request,
  Response,
  NextFunction,
  ErrorRequestHandler
} from "express";
import { AppError, STATUS_CODE } from "../utils/error-handling";
import { env } from "../config/env";

export const errorMiddleware: ErrorRequestHandler = (
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (res.headersSent) {
    return;
  }

  const isAppError = error instanceof AppError;
  const statusCode = isAppError ? error.statusCode : STATUS_CODE.INTERNAL_SERVER_ERROR;

  const response: Record<string, unknown> = {
    success: false,
    message: isAppError
      ? error.message
      : "Internal server error"
  };

  if (env.NODE_ENV === "development" && !isAppError) {
    console.error(error);
    response.stack = error.stack;
  }

  res.status(statusCode).json(response);
};
