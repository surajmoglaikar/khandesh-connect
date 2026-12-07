import { User } from "../../models/user.model";
import { Business } from "../../models/business.model";
import { BusinessMembership } from "../../models/business-membership.model";
import { OtpVerification } from "../../models/otp-verification.model";
import { RefreshToken } from "../../models/refresh-token.model";
import { Notification } from "../../models/notification.model";
import { DeviceToken } from "../../models/user.device-token";

export const entities = {
  User,
  Business,
  BusinessMembership,
  OtpVerification,
  RefreshToken,
  Notification,
  DeviceToken,
};
