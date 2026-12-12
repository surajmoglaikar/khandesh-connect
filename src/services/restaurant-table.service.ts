import { randomUUID } from "crypto";
import { FindOptionsWhere } from "typeorm";
import { RestaurantTable, RestaurantTableStatus } from "../models/restaurant-table.model";
import { AppDataSource } from "../database";
import { Business, BusinessStatus } from "../models/business.model";
import { HotelConfiguration } from "../models/hotel-configuration.model";

interface CreateTableInput {
  tableNumber: string;
  tableName?: string | null;
  capacity?: number;
  section?: string | null;
}

interface UpdateTableInput {
  tableNumber?: string;
  tableName?: string | null;
  capacity?: number;
  section?: string | null;
}

interface ListTablesInput {
  page?: number;
  limit?: number;
  status?: RestaurantTableStatus;
  section?: string;
}

export class RestaurantTableService {
  private static async validateBusiness(
    businessId: string,
    manager = AppDataSource.manager
  ) {
    const businessRepo = manager.getRepository(Business);
    const configRepo = manager.getRepository(HotelConfiguration);

    const business = await businessRepo.findOne({
      where: { id: businessId },
    });

    if (!business || business.status !== BusinessStatus.APPROVED) {
      throw new Error("Approved business not found");
    }

    const configuration = await configRepo.findOne({
      where: { businessId, isActive: true },
    });

    if (!configuration) {
      throw new Error("Active hotel configuration not found");
    }
  }

  static async create(
    businessId: string,
    input: CreateTableInput
  ) {
    return AppDataSource.transaction(async (manager) => {
      await this.validateBusiness(businessId, manager);

      const repository = manager.getRepository(RestaurantTable);

      const tableNumber = input.tableNumber.trim();

      const existing = await repository.findOne({
        where: { businessId, tableNumber },
      });

      if (existing) {
        throw new Error("Table number already exists");
      }

      const table = repository.create({
        businessId,
        tableNumber,
        tableName: input.tableName?.trim() || null,
        capacity: input.capacity ?? 4,
        section: input.section?.trim() || null,
        status: RestaurantTableStatus.AVAILABLE,
        qrToken: randomUUID(),
        isActive: true,
      });

      return repository.save(table);
    });
  }

  static async list(
    businessId: string,
    filters: ListTablesInput
  ) {
    await this.validateBusiness(businessId);

    const page = Math.max(1, filters.page ?? 1);
    const limit = Math.min(100, Math.max(1, filters.limit ?? 20));

    const where: FindOptionsWhere<RestaurantTable> = {
      businessId,
      isActive: true,
    };

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.section) {
      where.section = filters.section.trim();
    }

    const repository = AppDataSource.getRepository(RestaurantTable);

    const [items, total] = await repository.findAndCount({
      where,
      order: { tableNumber: "ASC" },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  static async getById(
    businessId: string,
    tableId: string
  ) {
    await this.validateBusiness(businessId);

    const repository = AppDataSource.getRepository(RestaurantTable);

    const table = await repository.findOne({
      where: {
        id: tableId,
        businessId,
        isActive: true,
      },
    });

    if (!table) {
      throw new Error("Table not found");
    }

    return table;
  }

  static async update(
    businessId: string,
    tableId: string,
    input: UpdateTableInput
  ) {
    return AppDataSource.transaction(async (manager) => {
      await this.validateBusiness(businessId, manager);

      const repository = manager.getRepository(RestaurantTable);

      const table = await repository.findOne({
        where: {
          id: tableId,
          businessId,
          isActive: true,
        },
      });

      if (!table) {
        throw new Error("Table not found");
      }

      if (input.tableNumber !== undefined) {
        const tableNumber = input.tableNumber.trim();

        const duplicate = await repository.findOne({
          where: { businessId, tableNumber },
        });

        if (duplicate && duplicate.id !== table.id) {
          throw new Error("Table number already exists");
        }

        table.tableNumber = tableNumber;
      }

      if (input.tableName !== undefined) {
        table.tableName = input.tableName?.trim() || null;
      }

      if (input.capacity !== undefined) {
        table.capacity = input.capacity;
      }

      if (input.section !== undefined) {
        table.section = input.section?.trim() || null;
      }

      return repository.save(table);
    });
  }

  static async changeStatus(
    businessId: string,
    tableId: string,
    status: RestaurantTableStatus.AVAILABLE |
      RestaurantTableStatus.RESERVED
  ) {
    const repository = AppDataSource.getRepository(RestaurantTable);

    const table = await repository.findOne({
      where: {
        id: tableId,
        businessId,
        isActive: true,
      },
    });

    if (!table) {
      throw new Error("Table not found");
    }

    if (table.status === RestaurantTableStatus.OCCUPIED) {
      throw new Error(
        "Occupied table status must be managed through the ordering system"
      );
    }

    table.status = status;

    return repository.save(table);
  }

  static async archive(
    businessId: string,
    tableId: string
  ) {
    const repository = AppDataSource.getRepository(RestaurantTable);

    const table = await repository.findOne({
      where: {
        id: tableId,
        businessId,
        isActive: true,
      },
    });

    if (!table) {
      throw new Error("Table not found");
    }

    if (
      table.status === RestaurantTableStatus.OCCUPIED ||
      table.status === RestaurantTableStatus.RESERVED
    ) {
      throw new Error(
        "Occupied or reserved tables cannot be archived"
      );
    }

    table.isActive = false;
    table.status = RestaurantTableStatus.INACTIVE;

    await repository.save(table);

    return { id: table.id, archived: true };
  }
}
