import { IsNull } from "typeorm";
import { AppDataSource } from "../database";
import { BusinessMembership } from "../models/business-membership.model";
import { Role } from "../models/user-role.model";

const ROLE_CODE = {
  OWNER: "OWNER",
  MANAGER: "MANAGER",
  STAFF: "STAFF",
} as const;

export class MemberService {
  // List business members
  static async list(businessId: string) {
    return AppDataSource.getRepository(BusinessMembership)
      .createQueryBuilder("membership")
      .innerJoinAndSelect("membership.user", "user")
      .innerJoinAndSelect("membership.assignedRole", "role")
      .where("membership.business_id = :businessId", {
        businessId,
      })
      .select([
        "membership.id",
        "membership.roleId",
        "membership.is_active",
        "membership.created_at",
        "user.id",
        "user.name",
        "user.email",
        "role.id",
        "role.name",
        "role.code",
      ])
      .orderBy("membership.created_at", "ASC")
      .getMany();
  }

  // Update member role
  static async updateRole(
    businessId: string,
    memberId: string,
    requesterId: string,
    requesterRoleCode: string,
    newRoleCode: string,
  ) {
    const normalizedNewRole = newRoleCode.trim().toUpperCase();

    if (
      ![ROLE_CODE.MANAGER, ROLE_CODE.STAFF].includes(
        normalizedNewRole as "MANAGER" | "STAFF",
      )
    ) {
      throw new Error("Invalid role");
    }

    return AppDataSource.transaction(async (manager) => {
      const membershipRepo = manager.getRepository(BusinessMembership);

      const roleRepo = manager.getRepository(Role);

      const membership = await membershipRepo
        .createQueryBuilder("membership")
        .innerJoinAndSelect("membership.assignedRole", "role")
        .setLock("pessimistic_write")
        .where("membership.id = :memberId", { memberId })
        .andWhere("membership.business_id = :businessId", {
          businessId,
        })
        .getOne();

      if (!membership) {
        throw new Error("Member not found");
      }

      if (membership.assignedRole.code === ROLE_CODE.OWNER) {
        throw new Error("Owner role cannot be changed here");
      }

      if (
        requesterRoleCode === ROLE_CODE.MANAGER &&
        membership.assignedRole.code !== ROLE_CODE.STAFF
      ) {
        throw new Error("Managers can only manage staff");
      }

      if (
        requesterRoleCode === ROLE_CODE.MANAGER &&
        normalizedNewRole !== ROLE_CODE.STAFF
      ) {
        throw new Error("Managers cannot assign manager roles");
      }

      if (membership.user_id === requesterId) {
        throw new Error("You cannot change your own role");
      }

      const newRole = await roleRepo.findOne({
        where: {
          code: normalizedNewRole,
          business_id: IsNull(),
          is_active: true,
        },
      });

      if (!newRole) {
        throw new Error("Role not found or inactive");
      }

      membership.roleId = newRole.id;

      await membershipRepo.save(membership);

      return {
        message: "Member role updated successfully",
        memberId,
        role: newRole.code,
      };
    });
  }

  // Activate / Deactivate member
  static async setActive(
    businessId: string,
    memberId: string,
    requesterId: string,
    requesterRoleCode: string,
    active: boolean,
  ) {
    return AppDataSource.transaction(async (manager) => {
      const membershipRepo = manager.getRepository(BusinessMembership);

      const membership = await membershipRepo
        .createQueryBuilder("membership")
        .innerJoinAndSelect("membership.assignedRole", "role")
        .setLock("pessimistic_write")
        .where("membership.id = :memberId", { memberId })
        .andWhere("membership.business_id = :businessId", {
          businessId,
        })
        .getOne();

      if (!membership) {
        throw new Error("Member not found");
      }

      if (membership.assignedRole.code === ROLE_CODE.OWNER) {
        throw new Error("Owner membership cannot be deactivated here");
      }

      if (
        requesterRoleCode === ROLE_CODE.MANAGER &&
        membership.assignedRole.code !== ROLE_CODE.STAFF
      ) {
        throw new Error("Managers can only manage staff");
      }

      if (membership.user_id === requesterId) {
        throw new Error("You cannot change your own membership status");
      }

      if (membership.is_active === active) {
        throw new Error(
          active ? "Member is already active" : "Member is already inactive",
        );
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
