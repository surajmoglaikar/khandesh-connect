import { AppDataSource } from "../database";
import { BusinessMembership, BusinessRole } from "../models/business-membership.model";

export class MemberService {

  static async list(businessId: string) {
    return AppDataSource.getRepository(BusinessMembership)
      .createQueryBuilder("membership")
      .innerJoinAndSelect("membership.user", "user")
      .where("membership.business_id = :businessId", {
        businessId,
      })
      .select([
        "membership.id",
        "membership.role",
        "membership.is_active",
        "membership.created_at",
        "user.id",
        "user.name",
        "user.email",
      ])
      .orderBy("membership.created_at", "ASC")
      .getMany();
  }

  static async updateRole(
    businessId: string,
    memberId: string,
    requesterId: string,
    requesterRole: BusinessRole,
    newRole: BusinessRole
  ) {
    if (
      ![BusinessRole.MANAGER, BusinessRole.STAFF].includes(newRole)
    ) {
      throw new Error("Invalid role");
    }

    const repo = AppDataSource.getRepository(BusinessMembership);

    return AppDataSource.transaction(async (manager) => {
      const membership = await manager
        .getRepository(BusinessMembership)
        .createQueryBuilder("membership")
        .setLock("pessimistic_write")
        .where("membership.id = :memberId", { memberId })
        .andWhere("membership.business_id = :businessId", {
          businessId,
        })
        .getOne();

      if (!membership) {
        throw new Error("Member not found");
      }

      if (membership.role === BusinessRole.OWNER) {
        throw new Error("Owner role cannot be changed here");
      }

      if (
        requesterRole === BusinessRole.MANAGER &&
        membership.role !== BusinessRole.STAFF
      ) {
        throw new Error("Managers can only manage staff");
      }

      if (
        requesterRole === BusinessRole.MANAGER &&
        newRole !== BusinessRole.STAFF
      ) {
        throw new Error("Managers cannot assign manager roles");
      }

      if (membership.user_id === requesterId) {
        throw new Error("You cannot change your own role");
      }

      membership.role = newRole;

      await manager.save(membership);

      return {
        message: "Member role updated successfully",
        memberId,
        role: newRole,
      };
    });
  }

  static async setActive(
    businessId: string,
    memberId: string,
    requesterId: string,
    requesterRole: BusinessRole,
    active: boolean
  ) {
    return AppDataSource.transaction(async (manager) => {
      const membershipRepo = manager.getRepository(BusinessMembership);

      const membership = await membershipRepo
        .createQueryBuilder("membership")
        .setLock("pessimistic_write")
        .where("membership.id = :memberId", { memberId })
        .andWhere("membership.business_id = :businessId", {
          businessId,
        })
        .getOne();

      if (!membership) {
        throw new Error("Member not found");
      }

      if (membership.role === BusinessRole.OWNER) {
        throw new Error("Owner membership cannot be deactivated here");
      }

      if (
        requesterRole === BusinessRole.MANAGER &&
        membership.role !== BusinessRole.STAFF
      ) {
        throw new Error("Managers can only manage staff");
      }

      if (membership.user_id === requesterId) {
        throw new Error("You cannot deactivate yourself");
      }

      membership.is_active = active;
      await membershipRepo.save(membership);

      return {
        message: active
          ? "Member activated successfully"
          : "Member deactivated successfully",
      };
    });
  }
}