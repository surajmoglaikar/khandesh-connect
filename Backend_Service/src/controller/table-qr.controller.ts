import { Request, Response, NextFunction } from "express";
import { TableQrService } from "../services/table-qr.service";
import { STATUS_CODE } from "../utils/error-handling";

export class TableQrController {
  static async generate(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const result = await TableQrService.generate(
        String(req.params.businessId),
        String(req.params.tableId)
      );

      return res.status(STATUS_CODE.OK).json({
        success: true,
        message: "Table QR code generated successfully",
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}
