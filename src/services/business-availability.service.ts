import { AppDataSource } from "../database";
import {
  Business,
  BusinessAvailability,
  BusinessStatus,
} from "../models/business.model";
import { UpdateAvailabilityInput } from "../validator/business-availability.validator";

export class BusinessAvailabilityService {
  static async getAvailability(businessId: string) {
    const repository = AppDataSource.getRepository(Business);

    const business = await repository.findOne({
      where: {
        id: businessId,
        status: BusinessStatus.APPROVED,
      },
      select: {
        id: true,
        name: true,
        availability: true,
        availability_reason: true,
        availability_until: true,
      },
    });

    if (!business) {
      throw new Error("Approved business not found");
    }

    return {
      ...business,
      effective_availability: this.getEffectiveAvailability(business),
    };
  }

  static getEffectiveAvailability(business: Business) {
    if (
      business.availability_until &&
      business.availability_until.getTime() <= Date.now()
    ) {
      return BusinessAvailability.OPEN;
    }

    return business.availability;
  }

  static async updateAvailability(
    businessId: string,
    input: UpdateAvailabilityInput
  ) {
    return AppDataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Business);

      const business = await repository.findOne({
        where: {
          id: businessId,
          status: BusinessStatus.APPROVED,
        },
        lock: { mode: "pessimistic_write" },
      });

      if (!business) {
        throw new Error("Approved business not found");
      }

      business.availability = input.availability;

      business.availability_reason =
        input.availability_reason ?? null;

      business.availability_until = input.availability_until
        ? new Date(input.availability_until)
        : null;

      return repository.save(business);
    });
  }
}
