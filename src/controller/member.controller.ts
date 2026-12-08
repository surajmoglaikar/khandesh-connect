import { Request, Response } from "express";
import { MemberService } from "../services/member.service";
import { BusinessRole } from "../models/business-membership.model";

export class MemberController {

  static async list(req: Request, res: Response) {
    const result = await MemberService.list(
      String(req.params.businessId)
    );

    return res.json(result);
  }

  static async updateRole(req: Request, res: Response) {
    const result = await MemberService.updateRole(
      String(req.params.businessId),
      String(req.params.memberId),
      req.user!.userId,
      res.locals.membership.role,
      req.body.role as BusinessRole
    );

    return res.json(result);
  }

  static async deactivate(req: Request, res: Response) {
    const result = await MemberService.setActive(
      String(req.params.businessId),
      String(req.params.memberId),
      req.user!.userId,
      res.locals.membership.role,
      false
    );

    return res.json(result);
  }

  static async activate(req: Request, res: Response) {
    const result = await MemberService.setActive(
      String(req.params.businessId),
      String(req.params.memberId),
      req.user!.userId,
      res.locals.membership.role,
      true
    );

    return res.json(result);
  }
}