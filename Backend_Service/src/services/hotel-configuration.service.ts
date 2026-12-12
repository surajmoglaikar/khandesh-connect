import { AppDataSource } from "../database";
import { Business, BusinessStatus } from "../models/business.model";
import { HotelConfiguration } from "../models/hotel-configuration.model";

interface CreateHotelConfigurationInput {
  displayName: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  gstNumber?: string | null;
  currency?: string;
  timezone?: string;
  taxEnabled?: boolean;
}

interface UpdateHotelConfigurationInput
  extends Partial<CreateHotelConfigurationInput> {
  isActive?: boolean;
}

export class HotelConfigurationService {
  static async create(
    businessId: string,
    input: CreateHotelConfigurationInput
  ) {
    return AppDataSource.transaction(async (manager) => {
      const businessRepo = manager.getRepository(Business);
      const configRepo = manager.getRepository(HotelConfiguration);

      const business = await businessRepo.findOne({
        where: { id: businessId },
      });

      if (!business) {
        throw new Error("Business not found");
      }

      if (business.status !== BusinessStatus.APPROVED) {
        throw new Error("Business is not approved");
      }

      const existing = await configRepo.findOne({
        where: { businessId },
      });

      if (existing) {
        throw new Error("Hotel configuration already exists");
      }

      const configuration = configRepo.create({
        businessId,
        displayName: input.displayName.trim(),
        phone: input.phone?.trim() || null,
        email: input.email?.trim().toLowerCase() || null,
        address: input.address?.trim() || null,
        gstNumber: input.gstNumber?.trim().toUpperCase() || null,
        currency: input.currency || "INR",
        timezone: input.timezone || "Asia/Kolkata",
        taxEnabled: input.taxEnabled ?? false,
      });

      return configRepo.save(configuration);
    });
  }

  static async get(businessId: string) {
    const configRepo = AppDataSource.getRepository(HotelConfiguration);

    const configuration = await configRepo.findOne({
      where: { businessId },
    });

    if (!configuration) {
      throw new Error("Hotel configuration not found");
    }

    return configuration;
  }

  static async update(
    businessId: string,
    input: UpdateHotelConfigurationInput
  ) {
    const configRepo = AppDataSource.getRepository(HotelConfiguration);

    const configuration = await configRepo.findOne({
      where: { businessId },
    });

    if (!configuration) {
      throw new Error("Hotel configuration not found");
    }

    if (input.displayName !== undefined) {
      configuration.displayName = input.displayName.trim();
    }

    if (input.phone !== undefined) {
      configuration.phone = input.phone?.trim() || null;
    }

    if (input.email !== undefined) {
      configuration.email = input.email?.trim().toLowerCase() || null;
    }

    if (input.address !== undefined) {
      configuration.address = input.address?.trim() || null;
    }

    if (input.gstNumber !== undefined) {
      configuration.gstNumber =
        input.gstNumber?.trim().toUpperCase() || null;
    }

    if (input.currency !== undefined) {
      configuration.currency = input.currency;
    }

    if (input.timezone !== undefined) {
      configuration.timezone = input.timezone;
    }

    if (input.taxEnabled !== undefined) {
      configuration.taxEnabled = input.taxEnabled;
    }

    if (input.isActive !== undefined) {
      configuration.isActive = input.isActive;
    }

    return configRepo.save(configuration);
  }
}
