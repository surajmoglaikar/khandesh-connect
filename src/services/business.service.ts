import { AppDataSource } from "../database";
import { randomUUID } from "crypto";
import { User } from "../models/user.model";
import { Business, BusinessStatus } from "../models/business.model";
import {
  BusinessMembership,
  BusinessRole,
} from "../models/business-membership.model";
import { message } from "../config/constant/messages";
import logger from "../utils/logger";

export class BusinessService {
  static async register(
    userId: string,
    data: {
      name: string;
      type: string;
    },
  ) {
    try{
    return AppDataSource.transaction(async (manager) => {
      const user = await manager.findOne(User, {
        where: {
          id: userId,
          is_active: true,
          is_email_verified: true,
        },
      });

      if (!user) {
        throw new Error(message.errors.userNotFound);
      }

      const slug =
        `${data.name.toLowerCase().trim()}-${randomUUID().slice(0, 8)}`.replace(
          /[^a-z0-9-]/g,
          "-",
        );

      const business = manager.create(Business, {
        name: data.name,
        type: data.type,
        slug,
        status: BusinessStatus.PENDING,
      });

      await manager.save(business);

      const membership = manager.create(BusinessMembership, {
        user_id: userId,
        business_id: business.id,
        role: BusinessRole.OWNER,
        is_active: true,
      });

      await manager.save(membership);

      return {
        message: message.success.businessSubmit,
        business,
      };
    });
    } catch (error) {
      logger.error(error);
      throw error
    }
  }

  static async getMyBusinesses(userId: string) {
    return AppDataSource.getRepository(BusinessMembership)
      .createQueryBuilder("membership")
      .innerJoinAndSelect("membership.business", "business")
      .where("membership.user_id = :userId", { userId })
      .andWhere("membership.is_active = true")
      .orderBy("membership.created_at", "DESC")
      .getMany();
  }

  static async getBusiness(businessId: string, userId: string) {
    try{
    const membership = await AppDataSource.getRepository(
      BusinessMembership,
    ).findOne({
      where: {
        business_id: businessId,
        user_id: userId,
        is_active: true,
      },
      relations: {
        business: true,
      },
    });

    if (!membership) {
      throw new Error(message.errors.businessAccess);
    }

    return membership;
    } catch (error) {
      logger.error(error);
      throw error
    }
  }

  static async approve(businessId: string, adminId: string) {
    try{
    const repo = AppDataSource.getRepository(Business);

    const business = await repo.findOne({
      where: { id: businessId },
    });

    if (!business) {
      throw new Error(message.errors.businessNotFound);
    }

    if (business.status !== BusinessStatus.PENDING) {
      throw new Error(message.errors.pendingApproval);
    }

    business.status = BusinessStatus.APPROVED;
    business.approved_by = adminId;
    business.approved_at = new Date();

    await repo.save(business);

    return {
      message: message.success.businessApproval,
      business,
    };
    } catch (error) {
      logger.error(error);
      throw error
    }
  }

  static async reject(businessId: string) {
    try {
      const repo = AppDataSource.getRepository(Business);

      const business = await repo.findOne({
        where: {
          id: businessId,
          status: BusinessStatus.PENDING,
        },
      });

      if (!business) {
        throw new Error(message.errors.businessNotFound);
      }

      business.status = BusinessStatus.REJECTED;

      await repo.save(business);

      return {
        message: message.success.businessRejection,
      };
    } catch (error) {
      logger.error(error);
      throw error;
    }
  }

  static async getPendingBusinesses() {
    try {
      return AppDataSource.getRepository(Business).find({
        where: {
          status: BusinessStatus.PENDING,
        },
        order: {
          created_at: "ASC",
        },
      });
    } catch (error) {
      logger.error(error);
      throw error;
    }
  }

  static async switchBusiness(
  userId: string,
  businessId: string
) {
  const membership = await AppDataSource
    .getRepository(BusinessMembership)
    .createQueryBuilder("membership")
    .innerJoinAndSelect(
      "membership.business",
      "business"
    )
    .where("membership.user_id = :userId", { userId })
    .andWhere("membership.business_id = :businessId", {
      businessId,
    })
    .andWhere("membership.is_active = true")
    .getOne();

  if (!membership) {
    throw new Error("Business access denied");
  }

  if (
    membership.business.status !== BusinessStatus.APPROVED
  ) {
    throw new Error("Business is not approved");
  }

  return {
    message: "Business switched successfully",
    activeBusiness: {
      id: membership.business.id,
      name: membership.business.name,
      type: membership.business.type,
      status: membership.business.status,
      role: membership.role,
    },
  };
}
}
