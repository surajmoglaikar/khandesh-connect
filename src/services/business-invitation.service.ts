import crypto from "crypto";
import { BusinessMembership, BusinessRole } from "../models/business-membership.model";
import { AppDataSource } from "../database";
import { Business, BusinessStatus } from "../models/business.model";
import { User } from "../models/user.model";
import { BusinessInvitation } from "../models/business-invitation.model";
import { sendBusinessInvitationEmail } from "./email.service";
import { env } from "process";
import { IsNull } from "typeorm";
import { message } from "../config/constant/messages";

const hashToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export class InvitationService {

  // INVITE MEMBER
  static async invite(
    businessId: string,
    invitedBy: string,
    emailInput: string,
    role: BusinessRole
  ) {
    if (![BusinessRole.MANAGER, BusinessRole.STAFF].includes(role)) {
      throw new Error(message.errors.invalidInvitationRole);
    }

    const email = emailInput.trim().toLowerCase();

    if (!email) {
      throw new Error(message.errors.emailRequired);
    }

    const businessRepo = AppDataSource.getRepository(Business);
    const userRepo = AppDataSource.getRepository(User);
    const membershipRepo =
      AppDataSource.getRepository(BusinessMembership);
    const invitationRepo =
      AppDataSource.getRepository(BusinessInvitation);

    // Check business
    const business = await businessRepo.findOne({
      where: {
        id: businessId,
        status: BusinessStatus.APPROVED,
      },
    });

    if (!business) {
      throw new Error(message.errors.businessUnavailable);
    }

    // Verify inviter's actual membership and role.
    // Never trust inviterRole received from the frontend.
    const inviterMembership = await membershipRepo.findOne({
      where: {
        business_id: businessId,
        user_id: invitedBy,
        is_active: true,
      },
    });

    if (
      !inviterMembership ||
      ![
        BusinessRole.OWNER,
        BusinessRole.MANAGER,
      ].includes(inviterMembership.role)
    ) {
      throw new Error(message.errors.memberNotAllowed);
    }

    // Manager can invite STAFF only
    if (
      inviterMembership.role === BusinessRole.MANAGER &&
      role !== BusinessRole.STAFF
    ) {
      throw new Error(message.errors.managers);
    }

    // Check existing user
    const existingUser = await userRepo.findOne({
      where: {
        email,
      },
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

      // Inactive membership can be reactivated
      // when the invitation is accepted.
    }

    // Check pending invitation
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

    // Generate secure token
    const rawToken = crypto.randomBytes(32).toString("hex");

    const invitation = invitationRepo.create({
      business_id: businessId,
      email,
      role,
      invited_by: invitedBy,
      token_hash: hashToken(rawToken),
      expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    await invitationRepo.save(invitation);

    if (!env.FRONTEND_URL) {
      invitation.revoked_at = new Date();
      await invitationRepo.save(invitation);

      throw new Error("Frontend URL is not configured");
    }

    const invitationUrl =
      `${env.FRONTEND_URL.replace(/\/$/, "")}/accept-invitation?token=${encodeURIComponent(rawToken)}`;

    try {
      await sendBusinessInvitationEmail(
        email,
        business.name,
        invitationUrl
      );
    } catch (error) {
      invitation.revoked_at = new Date();
      await invitationRepo.save(invitation);

      throw new Error("Invitation email could not be sent");
    }

    return {
      message: "Invitation sent successfully",
      email,
      role,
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

      // Find and lock invitation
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

      // Verify user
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

      // Verify invitation email
      if (
        user.email.toLowerCase() !==
        invitation.email.toLowerCase()
      ) {
        throw new Error("Invitation email does not match your account");
      }

      // Verify business
      const business = await businessRepo.findOne({
        where: {
          id: invitation.business_id,
          status: BusinessStatus.APPROVED,
        },
      });

      if (!business) {
        throw new Error("Business is not available");
      }

      // Check existing membership with lock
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
          throw new Error("You are already a member of this business");
        }

        // Reactivate inactive membership
        membership.is_active = true;
        membership.role = invitation.role;

      } else {
        membership = membershipRepo.create({
          business_id: invitation.business_id,
          user_id: userId,
          role: invitation.role,
          is_active: true,
        });
      }

      await membershipRepo.save(membership);

      // Mark invitation accepted
      invitation.accepted_at = new Date();

      await invitationRepo.save(invitation);

      return {
        message: "Invitation accepted successfully",
        business_id: invitation.business_id,
        role: invitation.role,
      };
    });
  }
}
