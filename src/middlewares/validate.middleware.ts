import { Request, Response, NextFunction } from "express";
import { z, ZodSchema } from "zod"
import { STATUS_CODE } from "../utils/error-handling";
import { message } from "../config/constant/messages";

type RequestPart = "body" | "query" | "params";

export const validateRequest = (
  schema: ZodSchema,
  part: RequestPart = "body"
) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[part]);

    if (!result.success) {
      res.status(STATUS_CODE.BAD_REQUEST).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
      return;
    }

    if (part === "body") {
      req.body = result.data;
    }

    if (part === "query") {
      Object.assign(req.query, result.data);
    }

    next();
  };
};

export const validateBody = (schema: z.ZodType) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(STATUS_CODE.BAD_REQUEST).json({
        message: message.errors.validationFail,
        errors: z.treeifyError(result.error),
      });
    }

    req.body = result.data;
    next();
  };
};