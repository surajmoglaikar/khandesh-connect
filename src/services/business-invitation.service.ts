import crypto from "crypto";
import { IsNull } from "typeorm";
import { AppDataSource } from "../database";
import { BusinessMembership } from "../models/business-membership.model";
import { Business, BusinessStatus } from "../models/business.model";
import { User } from "../models/user.model";
import { BusinessInvitation } from "../models/business-invitation.model";
import { Role } from "../models/user-role.model";

import { sendBusinessInvitationEmail } from "./email.service";
import { message } from "../config/constant/messages";

const hashToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

const ROLE_CODES = {
  OWNER: "OWNER",
  MANAGER: "MANAGER",
  STAFF: "STAFF",
} as const;

export class InvitationService {

  // INVITE MEMBER
  static async invite(
    businessId: string,
    invitedBy: string,
    emailInput: string,
    roleCode: string
  ) {
    if (
      !roleCode ||
      ![ROLE_CODES.MANAGER, ROLE_CODES.STAFF].includes(
        roleCode as "MANAGER" | "STAFF"
      )
    ) {
      throw new Error(message.errors.invalidInvitationRole);
    }

    const email = emailInput?.trim().toLowerCase();

    if (!email) {
      throw new Error(message.errors.emailRequired);
    }

    const businessRepo = AppDataSource.getRepository(Business);
    const userRepo = AppDataSource.getRepository(User);
    const membershipRepo =
      AppDataSource.getRepository(BusinessMembership);
    const invitationRepo =
      AppDataSource.getRepository(BusinessInvitation);
    const roleRepo = AppDataSource.getRepository(Role);

    // 1. Verify business
    const business = await businessRepo.findOne({
      where: {
        id: businessId,
        status: BusinessStatus.APPROVED,
      },
    });

    if (!business) {
      throw new Error(message.errors.businessUnavailable);
    }

    // 2. Verify inviter membership and assigned role
    const inviterMembership = await membershipRepo.findOne({
      where: {
        business_id: businessId,
        user_id: invitedBy,
        is_active: true,
      },
      relations: {
        assignedRole: true,
      },
    });

    if (!inviterMembership?.assignedRole?.is_active) {
      throw new Error(message.errors.memberNotAllowed);
    }

    const inviterRoleCode = inviterMembership.assignedRole.code;

    if (
      ![
        ROLE_CODES.OWNER,
        ROLE_CODES.MANAGER,
      ].includes(inviterRoleCode as "OWNER" | "MANAGER")
    ) {
      throw new Error(message.errors.memberNotAllowed);
    }

    // 3. Manager can invite STAFF only
    if (
      inviterRoleCode === ROLE_CODES.MANAGER &&
      roleCode !== ROLE_CODES.STAFF
    ) {
      throw new Error(message.errors.managers);
    }

    // 4. Resolve role from database
    const assignedRole = await roleRepo.findOne({
      where: {
        code: roleCode,
        business_id: IsNull(),
        is_system: true,
        is_active: true,
      },
    });

    if (!assignedRole) {
      throw new Error("Requested role is not available");
    }

    // 5. Check existing user
    const existingUser = await userRepo.findOne({
      where: { email },
    });

    if (existingUser) {
      const membership = await membershipRepo.findOne({
        where: {
          business_id: businessId,
          user_id: existingUser.id,
        },
      });

      if (membership?.is_active) {
        throw new Error(message.errors.alreadyMember);
      }
    }

    // 6. Check pending invitation
    const existingInvitation = await invitationRepo.findOne({
      where: {
        business_id: businessId,
        email,
        accepted_at: IsNull(),
        revoked_at: IsNull(),
      },
    });

    if (
      existingInvitation &&
      existingInvitation.expires_at.getTime() > Date.now()
    ) {
      throw new Error("A pending invitation already exists");
    }

    // Revoke expired invitation
    if (existingInvitation) {
      existingInvitation.revoked_at = new Date();
      await invitationRepo.save(existingInvitation);
    }

    // 7. Generate secure token
    const rawToken = crypto.randomBytes(32).toString("hex");

    const invitation = invitationRepo.create({
      business_id: businessId,
      email,
      role_id: assignedRole.id,
      invited_by: invitedBy,
      token_hash: hashToken(rawToken),
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    await invitationRepo.save(invitation);

    // 8. Validate frontend URL
    const frontendUrl = process.env.FRONTEND_URL;

    if (!frontendUrl) {
      invitation.revoked_at = new Date();
      await invitationRepo.save(invitation);

      throw new Error("Frontend URL is not configured");
    }

    const invitationUrl =
      `${frontendUrl.replace(/\/$/, "")}/accept-invitation?token=${encodeURIComponent(rawToken)}`;

    // 9. Send invitation email
    try {
      await sendBusinessInvitationEmail(
        email,
        business.name,
        invitationUrl
      );
    } catch {
      invitation.revoked_at = new Date();
      await invitationRepo.save(invitation);

      throw new Error("Invitation email could not be sent");
    }

    return {
      message: "Invitation sent successfully",
      email,
      role: assignedRole.code,
      role_id: assignedRole.id,
      expires_at: invitation.expires_at,
    };
  }

  // ACCEPT INVITATION
  static async accept(
    userId: string,
    rawToken: string
  ) {
    if (!rawToken || !/^[a-f0-9]{64}$/i.test(rawToken)) {
      throw new Error("Invalid invitation token");
    }

    const tokenHash = hashToken(rawToken);

    return AppDataSource.transaction(async (manager) => {
      const invitationRepo =
        manager.getRepository(BusinessInvitation);

      const userRepo = manager.getRepository(User);

      const membershipRepo =
        manager.getRepository(BusinessMembership);

      const businessRepo =
        manager.getRepository(Business);

      const roleRepo = manager.getRepository(Role);

      // 1. Find and lock invitation
      const invitation = await invitationRepo
        .createQueryBuilder("invitation")
        .where("invitation.token_hash = :tokenHash", {
          tokenHash,
        })
        .setLock("pessimistic_write")
        .getOne();

      if (
        !invitation ||
        invitation.accepted_at ||
        invitation.revoked_at ||
        invitation.expires_at.getTime() <= Date.now()
      ) {
        throw new Error("Invitation is invalid or expired");
      }

      // 2. Verify user
      const user = await userRepo.findOne({
        where: {
          id: userId,
          is_active: true,
          is_email_verified: true,
        },
      });

      if (!user) {
        throw new Error("Active verified user account is required");
      }

      // 3. Verify invitation email
      if (
        user.email.trim().toLowerCase() !==
        invitation.email.trim().toLowerCase()
      ) {
        throw new Error(
          "Invitation email does not match your account"
        );
      }

      // 4. Verify business
      const business = await businessRepo.findOne({
        where: {
          id: invitation.business_id,
          status: BusinessStatus.APPROVED,
        },
      });

      if (!business) {
        throw new Error("Business is not available");
      }

      // 5. Verify assigned role still exists and is active
      const assignedRole = await roleRepo.findOne({
        where: {
          id: invitation.role_id,
          is_active: true,
        },
      });

      if (
        !assignedRole ||
        (
          !assignedRole.is_system &&
          assignedRole.business_id !== invitation.business_id
        )
      ) {
        throw new Error("Invitation role is no longer available");
      }

      if (
        ![ROLE_CODES.MANAGER, ROLE_CODES.STAFF].includes(
          assignedRole.code as "MANAGER" | "STAFF"
        ) &&
        assignedRole.is_system
      ) {
        throw new Error("Invalid invitation role");
      }

      // 6. Find existing membership with lock
      let membership = await membershipRepo
        .createQueryBuilder("membership")
        .where("membership.business_id = :businessId", {
          businessId: invitation.business_id,
        })
        .andWhere("membership.user_id = :userId", {
          userId,
        })
        .setLock("pessimistic_write")
        .getOne();

      if (membership) {
        if (membership.is_active) {
          throw new Error(
            "You are already a member of this business"
          );
        }

        // Reactivate inactive membership
        membership.is_active = true;
        membership.roleId = assignedRole.id;

      } else {
        membership = membershipRepo.create({
          business_id: invitation.business_id,
          user_id: userId,
          roleId: assignedRole.id,
          is_active: true,
        });
      }

      await membershipRepo.save(membership);

      // 7. Mark invitation accepted
      invitation.accepted_at = new Date();

      await invitationRepo.save(invitation);

      return {
        message: "Invitation accepted successfully",
        business_id: invitation.business_id,
        role: assignedRole.code,
        role_id: assignedRole.id,
      };
    });
  }
}
