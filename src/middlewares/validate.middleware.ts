import { Request, Response, NextFunction } from "express";
import { z } from "zod"
import { STATUS_CODE } from "../utils/error-handling";

export const validateBody = (schema: z.ZodType) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(STATUS_CODE.BAD_REQUEST).json({
        message: "Validation failed",
        errors: z.treeifyError(result.error),
      });
    }

    req.body = result.data;
    next();
  };
};