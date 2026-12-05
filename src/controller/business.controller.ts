import { Request, Response } from "express";
import { BusinessService } from "../services/business.service";

export class BusinessController {

  static async register(req: Request, res: Response) {
    const result = await BusinessService.register(
      req.user!.userId,
      req.body
    );

    return res.status(201).json(result);
  }

  static async myBusinesses(req: Request, res: Response) {
    const result = await BusinessService.getMyBusinesses(
      req.user!.userId
    );

    return res.status(200).json(result);
  }

  static async getBusiness(req: Request, res: Response) {
    const result = await BusinessService.getBusiness(
      String(req.params.businessId),
      req.user!.userId
    );

    return res.status(200).json(result);
  }

  static async pending(req: Request, res: Response) {
    const result =
      await BusinessService.getPendingBusinesses();

    return res.status(200).json(result);
  }

  static async approve(req: Request, res: Response) {
    const result = await BusinessService.approve(
      String(req.params.businessId),
      req.user!.userId
    );

    return res.status(200).json(result);
  }

  static async reject(req: Request, res: Response) {
    const result = await BusinessService.reject(
      String(req.params.businessId)
    );

    return res.status(200).json(result);
  }
}