import { AppDataSource } from "../database";
import { entities } from "../database/entities";
import logger from "../utils/logger";
import { message } from "../config/constant/messages";
import {
  hashPassword,
  comparePassword,
  hashValue,
  compareValue,
} from "../utils/password";
import { generateOTP, getOTPExpiry } from "../utils/otp";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";
import { env } from "../config/env";
import { User } from "../models/user.model";
import { RefreshToken } from "../models/refresh-token.model";
import { IsNull } from "typeorm";
import { sendVerificationEmail } from "./email.service";
import { AppError } from "../utils/error-handling";

const userRepo = AppDataSource.getRepository(entities.User);
const otpRepo = AppDataSource.getRepository(entities.OtpVerification);
const refreshRepo = AppDataSource.getRepository(entities.RefreshToken);

interface LoginResponse {
  message: string;
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    name: string;
    email: string;
    is_super_admin: boolean;
  };
}

export class AuthService {
  static async register(data: {
    name: string;
    email: string;
    password: string;
  }) {
    try {
      const email = data.email.trim().toLowerCase();

      const existingUser = await userRepo.findOne({
        where: { email },
      });

      if (existingUser?.is_email_verified) {
        return {
          message: message.errors.emailAlreadyExists,
        };
      }

      const passwordHash = await hashPassword(data.password);
      const otp = generateOTP();
      console.log(otp);

      const user = existingUser
        ? Object.assign(existingUser, {
            name: data.name,
            password_hash: passwordHash,
            is_active: true,
          })
        : userRepo.create({
            name: data.name,
            email,
            password_hash: passwordHash,
            is_email_verified: false,
            is_active: true,
          });

      await userRepo.save(user);

      await otpRepo.update(
        { user_id: user.id, is_used: false },
        { is_used: true },
      );

      await otpRepo.save(
        otpRepo.create({
          user_id: user.id,
          otp_hash: await hashValue(otp),
          expires_at: getOTPExpiry(),
          attempts: 0,
        }),
      );

      await sendVerificationEmail(email, otp);

      return {
        message: message.success.register,
        user: {
          name: user.name,
          email: user.email,
          is_super_admin: user.is_super_admin,
        },
      };
    } catch (error) {
      logger.error(error);
      throw error
    }
  }

  static async verifyOtp(emailInput: string, otp: string) {
    try {
      const email = emailInput.trim().toLowerCase();

      const user = await userRepo.findOne({
        where: { email },
      });

      if (!user) {
        return { message: message.errors.invalidVerification };
      }

      if (user.is_email_verified) {
        return { message: message.errors.alreadyVerified };
      }

      const record = await otpRepo.findOne({
        where: {
          user_id: user.id,
          is_used: false,
        },
        order: { created_at: "DESC" },
      });

      if (!record || record.expires_at.getTime() <= Date.now()) {
        return { message: message.errors.otpExpired };
      }

      if (record.attempts >= 5) {
        return { message: message.errors.otpAttempt };
      }

      const isValid = await compareValue(otp, record.otp_hash);

      if (!isValid) {
        record.attempts += 1;
        await otpRepo.save(record);
        return { message: message.errors.invalidOtp };
      }

      record.is_used = true;
      await otpRepo.save(record);

      user.is_email_verified = true;
      await userRepo.save(user);

      return {
        message: message.success.emailVerified,
      };
    } catch (error) {
      logger.error(error);
      throw error
    }
  }

  static async resendOtp(emailInput: string) {
    try {
      const email = emailInput.trim().toLowerCase();

      const user = await userRepo.findOne({
        where: { email },
      });

      if (!user || user.is_email_verified) {
        return {
          message: message.errors.accountEligible,
        };
      }

      const recent = await otpRepo.findOne({
        where: { user_id: user.id },
        order: { created_at: "DESC" },
      });

      if (recent && Date.now() - recent.created_at.getTime() < 60_000) {
        return { message: message.success.otpRequest };
      }

      const otp = generateOTP();

      await otpRepo.update(
        { user_id: user.id, is_used: false },
        { is_used: true },
      );

      await otpRepo.save(
        otpRepo.create({
          user_id: user.id,
          otp_hash: await hashValue(otp),
          expires_at: getOTPExpiry(),
          attempts: 0,
        }),
      );

      await sendVerificationEmail(email, otp);

      return {
        message: message.errors.accountEligible,
      };
    } catch (error) {
      logger.error(error);
      throw error
    }
  }

  static async login(emailInput: string, password: string):Promise<LoginResponse> {
    try {
      const email = emailInput.trim().toLowerCase();

      const user = await userRepo
        .createQueryBuilder("user")
        .addSelect("user.password_hash")
        .where("LOWER(user.email) = LOWER(:email)", { email })
        .getOne();

      if (!user || !user.is_active) {
        throw new AppError(message.errors.invalidEmail);
      }

      if (!user.is_email_verified) {
        throw new AppError(message.errors.verifyEmail);
      }

      const valid = await comparePassword(password, user.password_hash);

      if (!valid) {
        throw new AppError(message.errors.invalidEmail);
      }

      return await this.createSession(user);
    } catch (error) {
      logger.error(error);
      throw error
    }
  }

  private static async createSession(user: User) {
    try {
      const accessToken = generateAccessToken(user.id);
      const refreshToken = generateRefreshToken(user.id);

      await refreshRepo.save(
        refreshRepo.create({
          user_id: user.id,
          token_hash: await hashValue(refreshToken),
          expires_at: new Date(Date.now() + 7 * 86400000),
        }),
      );

      return {
        message: message.success.login,
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          is_super_admin: user.is_super_admin,
        },
      };
    } catch (error) {
      logger.error(error);
      throw error
    }
  }

  static async refresh(refreshToken: string) {
    try {
      const payload = verifyRefreshToken(refreshToken);

      if (payload.type !== "refresh") {
        throw new Error(message.errors.invalidRefreshToken);
      }

      const records = await refreshRepo.find({
        where: {
          user_id: payload.userId,
          revoked_at: IsNull(),
        },
      });

      let matchingRecord: RefreshToken | undefined;

      for (const record of records) {
        if (
          record.expires_at.getTime() > Date.now() &&
          (await compareValue(refreshToken, record.token_hash))
        ) {
          matchingRecord = record;
          break;
        }
      }

      if (!matchingRecord) {
        throw new Error(message.errors.expireRefreshToken);
      }

      const user = await userRepo.findOne({
        where: {
          id: payload.userId,
          is_active: true,
          is_email_verified: true,
        },
      });

      if (!user) {
        throw new Error(message.errors.userNotFound);
      }

      matchingRecord.revoked_at = new Date();
      await refreshRepo.save(matchingRecord);

      return this.createSession(user);
    } catch (error) {
      logger.error(error);
      throw error
    }
  }

  static async logout(refreshToken: string) {
    try {
      const payload = verifyRefreshToken(refreshToken);

      const records = await refreshRepo.find({
        where: {
          user_id: payload.userId,
          revoked_at: IsNull(),
        },
      });

      for (const record of records) {
        if (await compareValue(refreshToken, record.token_hash)) {
          record.revoked_at = new Date();
          await refreshRepo.save(record);
          break;
        }
      }

      return { message: message.success.logout };
    } catch (error) {
      logger.error(error);
      throw error
    }
  }

  static async getProfile(userId: string) {
    try {
      const user = await userRepo.findOne({
        where: { id: userId, is_active: true },
        select: {
          id: true,
          name: true,
          email: true,
          is_email_verified: true,
          is_super_admin: true,
          created_at: true,
        },
      });

      if (!user) {
        throw new Error(message.errors.userNotFound);
      }

      return user;
    } catch (error) {
      logger.error(error);
      throw error
    }
  }
}
