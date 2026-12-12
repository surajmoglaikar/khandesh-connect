import { AppDataSource } from "../database";
import { Business } from "../models/business.model";
import { BusinessOperatingHours } from "../models/business-operating-hours.model";
import { WeeklyScheduleInput } from "../validator/business-operating-hours.validator";

export class BusinessOperatingHoursService {
  static async getSchedule(businessId: string) {
    const repository = AppDataSource.getRepository(
      BusinessOperatingHours
    );

    const hours = await repository.find({
      where: { business_id: businessId },
      order: {
        day_of_week: "ASC",
        opening_time: "ASC",
      },
    });

    return hours;
  }

  static async updateSchedule(
    businessId: string,
    input: WeeklyScheduleInput
  ) {
    return AppDataSource.transaction(async (manager) => {
      const businessRepository = manager.getRepository(Business);
      const hoursRepository = manager.getRepository(
        BusinessOperatingHours
      );

      const business = await businessRepository.findOne({
        where: { id: businessId },
      });

      if (!business) {
        throw new Error("Business not found");
      }

      await hoursRepository.delete({
        business_id: businessId,
      });

      const records = input.schedule.flatMap((day) =>
        day.shifts.map((shift) =>
          hoursRepository.create({
            business_id: businessId,
            day_of_week: day.day_of_week,
            shift_name: shift.shift_name ?? null,
            opening_time: shift.opening_time,
            closing_time: shift.closing_time,
            is_closed: shift.is_closed,
          })
        )
      );

      return hoursRepository.save(records);
    });
  }
}
