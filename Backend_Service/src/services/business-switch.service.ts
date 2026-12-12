import { message } from "../config/constant/messages";
import { AppDataSource } from "../database";
import { BusinessMembership } from "../models/business-membership.model";
import { Business, BusinessStatus } from "../models/business.model";

export class BusinessSwitchService {
  static async switchBusiness(userId: string, businessId: string) {
    const membershipRepo = AppDataSource.getRepository(BusinessMembership);
    const businessRepo = AppDataSource.getRepository(Business);

    const membership = await membershipRepo.findOne({
      where: {
        user: { id: userId },
        business: { id: businessId },
        is_active: true,
      },
      relations: ["business"],
    });

    if (!membership) {
      throw new Error("You do not have access to this business");
    }

    const business = await businessRepo.findOne({
      where: {
        id: businessId,
        status: BusinessStatus.APPROVED,
      },
    });

    if (!business) {
      throw new Error("Business is not approved or is unavailable");
    }

    return {
      message: message.success.switchBusiness,
      activeBusiness: {
        id: business.id,
        name: business.name,
        type: business.type,
        role: membership.roleId,
      },
    };
  }
}
