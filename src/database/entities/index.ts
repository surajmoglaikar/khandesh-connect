import { User } from "../../models/user.model";
import { Business } from "../../models/business.model";
import { BusinessMembership } from "../../models/business-membership.model";
import { OtpVerification } from "../../models/otp-verification.model";
import { RefreshToken } from "../../models/refresh-token.model";
import { Notification } from "../../models/notification.model";
import { DeviceToken } from "../../models/user.device-token";
import { BusinessInvitation } from "../../models/business-invitation.model";
import { Permission } from "../../models/permission.model";
import { RolePermission } from "../../models/role-permission.model";
import { Role } from "../../models/user-role.model";
import { BusinessProfile } from "../../models/business-profile.model";
import { BusinessOperatingHours } from "../../models/business-operating-hours.model";
import { HotelConfiguration } from "../../models/hotel-configuration.model";
import { RestaurantTable } from "../../models/restaurant-table.model";
import { MenuCategory } from "../../models/menu-category.model";

export const entities = {
  User,
  Business,
  BusinessMembership,
  OtpVerification,
  RefreshToken,
  Notification,
  DeviceToken,
  BusinessInvitation,
  Permission,
  RolePermission,
  Role,
  BusinessProfile,
  BusinessOperatingHours,
  HotelConfiguration,
  RestaurantTable,
  MenuCategory
};
