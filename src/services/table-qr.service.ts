import QRCode from "qrcode";
import { AppDataSource } from "../database";
import { Business, BusinessStatus } from "../models/business.model";
import { HotelConfiguration } from "../models/hotel-configuration.model";
import { RestaurantTable } from "../models/restaurant-table.model";

export class TableQrService {
  static async generate(businessId: string, tableId: string) {
    const businessRepo = AppDataSource.getRepository(Business);
    const configRepo = AppDataSource.getRepository(HotelConfiguration);
    const tableRepo = AppDataSource.getRepository(RestaurantTable);

    const business = await businessRepo.findOne({
      where: { id: businessId, status: BusinessStatus.APPROVED },
    });

    if (!business) {
      throw new Error("Approved business not found");
    }

    const configuration = await configRepo.findOne({
      where: { businessId, isActive: true },
    });

    if (!configuration) {
      throw new Error("Active hotel configuration not found");
    }

    const table = await tableRepo.findOne({
      where: {
        id: tableId,
        businessId,
        isActive: true,
      },
    });

    if (!table) {
      throw new Error("Table not found");
    }

    const customerAppUrl = process.env.CUSTOMER_APP_URL;

    if (!customerAppUrl) {
      throw new Error("CUSTOMER_APP_URL is not configured");
    }

    const baseUrl = new URL(customerAppUrl);

    if (
      process.env.NODE_ENV === "production" &&
      baseUrl.protocol !== "https:"
    ) {
      throw new Error("Customer application URL must use HTTPS");
    }

    const scanUrl = new URL(
      `/restaurant/table/${table.qrToken}`,
      baseUrl
    ).toString();

    const qrCode = await QRCode.toDataURL(scanUrl, {
      errorCorrectionLevel: "M",
      margin: 2,
      width: 400,
    });

    return {
      tableId: table.id,
      tableNumber: table.tableNumber,
      qrCode,
      scanUrl,
    };
  }
}
