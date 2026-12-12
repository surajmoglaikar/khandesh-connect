import { AppDataSource } from "../database";
import { Business, BusinessStatus } from "../models/business.model";
import { HotelConfiguration } from "../models/hotel-configuration.model";
import { RestaurantTable, RestaurantTableStatus } from "../models/restaurant-table.model";

export class TableDashboardService {
  static async getDashboard(businessId: string) {
    const businessRepo = AppDataSource.getRepository(Business);
    const configRepo = AppDataSource.getRepository(HotelConfiguration);
    const tableRepo = AppDataSource.getRepository(RestaurantTable);

    const business = await businessRepo.findOne({
      where: {
        id: businessId,
        status: BusinessStatus.APPROVED,
      },
    });

    if (!business) {
      throw new Error("Approved business not found");
    }

    const configuration = await configRepo.findOne({
      where: {
        businessId,
        isActive: true,
      },
    });

    if (!configuration) {
      throw new Error("Active hotel configuration not found");
    }

    const rows = await tableRepo
      .createQueryBuilder("table")
      .select("table.status", "status")
      .addSelect("COUNT(table.id)", "count")
      .where("table.business_id = :businessId", { businessId })
      .andWhere("table.is_active = :isActive", { isActive: true })
      .groupBy("table.status")
      .getRawMany<{ status: RestaurantTableStatus; count: string }>();

    const counts = {
      available: 0,
      occupied: 0,
      reserved: 0,
      inactive: 0,
    };

    for (const row of rows) {
      const count = Number(row.count);

      switch (row.status) {
        case RestaurantTableStatus.AVAILABLE:
          counts.available = count;
          break;
        case RestaurantTableStatus.OCCUPIED:
          counts.occupied = count;
          break;
        case RestaurantTableStatus.RESERVED:
          counts.reserved = count;
          break;
        case RestaurantTableStatus.INACTIVE:
          counts.inactive = count;
          break;
      }
    }

    const sections = await tableRepo
      .createQueryBuilder("table")
      .select("COALESCE(table.section, 'Unassigned')", "section")
      .addSelect("COUNT(table.id)", "total")
      .where("table.business_id = :businessId", { businessId })
      .andWhere("table.is_active = :isActive", { isActive: true })
      .groupBy("table.section")
      .orderBy("table.section", "ASC")
      .getRawMany<{ section: string; total: string }>();

    const total = Object.values(counts).reduce(
      (sum, count) => sum + count,
      0
    );

    return {
      summary: {
        total,
        ...counts,
      },
      sections: sections.map((section) => ({
        section: section.section,
        total: Number(section.total),
      })),
    };
  }
}
