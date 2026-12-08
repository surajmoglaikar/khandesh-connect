import { getIO } from "../utils/socket";
import { Notification } from "../models/notification.model";
import moments from "moment";
import logger from "../utils/logger";
import { AppDataSource } from "../database";
import { entities } from "../database/entities";
import { message } from "../config/constant/messages";
import { getMessaging } from "firebase-admin/messaging";
import { DeviceToken } from "../models/user.device-token";

const notificationRepo = AppDataSource.getRepository(entities.Notification);
const TICKET_UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type InAppNotificationParams = {
  userId: string;
  title: string;
  message: string;
  createdAt: Date | string;
  isRead: boolean;
  isView: boolean;
  id: string;
};

interface RegisterDeviceInput {
  userId: string;
  token: string;
  platform: "web" | "android" | "ios";
  deviceId?: string;
}

export class NotificationService {
  async sendPushNotification({
    deviceToken,
    title,
    body,
    timeAgo,
    isRead,
    isView,
    id,
  }: any) {
    try {
      const messaging = getMessaging();
      const message = {
        notification: {
          title,
          body,
        },
        data: {
          title,
          body,
          timeAgo: moments(timeAgo).fromNow(true) + " ago",
          isRead: String(isRead),
          isView: String(isView),
          id: String(id),
        },
        token: deviceToken,
      };

      await messaging.send(message);

      return message;
    } catch (error: unknown) {
      const errorCode = (error as any)?.errorInfo?.code;

      if (errorCode === "messaging/mismatched-credential") {
        logger.error(
          "Firebase SenderId mismatch. Verify Firebase client configuration and service account.",
        );

        return null;
      }

      if (
        errorCode === "messaging/invalid-registration-token" ||
        errorCode === "messaging/registration-token-not-registered"
      ) {
        return null;
      }

      logger.error(
        `Error sending push notification: ${
          error instanceof Error ? error.stack : String(error)
        }`,
      );

      return null;
    }
  }

  static async getNotifications(userId: string, skip: number, limit: number) {
    try {
      const [notifications, totalCount] = await notificationRepo.findAndCount({
        where: { userId },
        order: { createdAt: "DESC" },
        skip,
        take: limit,
      });

      const unreadCount = await notificationRepo.count({
        where: {
          userId,
          isRead: false,
        },
      });

      return {
        message: message.success.getNotification,
        notifications,
        unreadCount,
        totalPages: Math.ceil(totalCount / limit),
      };
    } catch (error) {
      logger.error(error);
      throw error
    }
  }

  static async markAllAsRead(userId: string) {
    try {
      const result = await notificationRepo.update(
        {
          userId,
          isRead: false,
        },
        {
          isRead: true,
        },
      );
      return {
        message: message.success.markAllNotification,
        result,
      };
    } catch (error) {
      logger.error(error);
      throw error
    }
  }

  static async markAsRead(userId: string, notificationId: string) {
    try {
      const result = await notificationRepo.update(
        {
          id: notificationId,
          userId,
          isRead: false,
        },
        {
          isRead: true,
        },
      );
      return {
        message: message.success.markNotification,
        result,
      };
    } catch (error) {
      logger.error(error);
      throw error
    }
  }

  async sendInAppNotification(params: InAppNotificationParams) {
    const { userId, title, message, createdAt, isRead, isView, id } = params;

    const io = getIO();

    io.to(userId).emit("notification", {
      id,
      title,
      message,
      createdAt,
      timeAgo: moments(createdAt).fromNow(true) + " ago",
      isRead,
      isView,
    });
  }

  /**
   * Save a notification for a user
   */

  static async saveNotificationForUser(
    userId: string,
    notificationData: Pick<Notification, "title" | "message">,
  ) {
    try {
      const notification = notificationRepo.create({
        userId,
        title: notificationData.title,
        message: notificationData.message,
        isRead: false,
        isView: false,
      });

      await notificationRepo.save(notification);
      return {
        notification,
        message: message.success.notificationCreate,
      };
    } catch (error) {
      logger.error(error);
      throw error
    }
  }

  /**
   * Update isView flag for all notifications of a specific user for a specific ticket
   * Used when a user loses access to a ticket (e.g., reassignment)
   */
  async updateIsViewForUser(
    userId: string,
    isView: boolean,
    message?: string,
  ): Promise<void> {
    await notificationRepo.update(
      { userId },
      {
        isView,
        ...(message !== undefined && { message }),
      },
    );
  }

  static async registerDevice(input: RegisterDeviceInput) {
    const deviceRepository = AppDataSource.getRepository(DeviceToken);

    let device = await deviceRepository.findOne({
      where: {
        token: input.token,
      },
    });

    if (device) {
      // Update existing device registration
      device.userId = input.userId;
      device.platform = input.platform;
      device.deviceId = input.deviceId ?? null;
      device.isActive = true;
      device.lastSeenAt = new Date();
    } else {
      // Create new device registration
      device = deviceRepository.create({
        userId: input.userId,
        token: input.token,
        platform: input.platform,
        deviceId: input.deviceId ?? null,
        isActive: true,
        lastSeenAt: new Date(),
      });
    }

    await deviceRepository.save(device);

    return {
      message: message.success.saveDeviceToken,
    };
  }

  static async unregisterDevice(userId: string, token: string) {
    const deviceRepository = AppDataSource.getRepository(DeviceToken);

    await deviceRepository.delete({
      userId,
      token,
    });

    return {
      message: message.success.deleteDeviceToken,
    };
  }
}
