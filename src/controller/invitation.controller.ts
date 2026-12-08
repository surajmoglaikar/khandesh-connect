import { Request, Response } from "express";
import { InvitationService } from "../services/business-invitation.service";
import { BusinessRole } from "../models/business-membership.model";
import { STATUS_CODE } from "../utils/error-handling";

export class InvitationController {

  static async invite(req: Request, res: Response) {
    const result = await InvitationService.invite(
      String(req.params.businessId),
      req.user!.userId,
      req.body.email,
      req.body.role as BusinessRole
    );

    return res.status(STATUS_CODE.OK).json(result);
  }

  static async accept(req: Request, res: Response) {
    const result = await InvitationService.accept(
      req.user!.userId,
      req.body.token
    );

    return res.status(STATUS_CODE.OK).json(result);
  }
}