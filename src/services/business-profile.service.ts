import { AppDataSource } from "../database";
import { Business } from "../models/business.model";
import { BusinessProfile } from "../models/business-profile.model";
import { UpdateBusinessProfileInput } from "../validator/business-profile.validator";

export class BusinessProfileService {
  private static businessRepository =
    AppDataSource.getRepository(Business);

  private static profileRepository =
    AppDataSource.getRepository(BusinessProfile);

  /**
   * Get existing profile or create an empty profile.
   */
  static async getOrCreateProfile(businessId: string) {
    const business = await this.businessRepository.findOne({
      where: { id: businessId },
      relations: { profile: true },
    });

    if (!business) {
      throw new Error("Business not found");
    }

    if (business.profile) {
      return business.profile;
    }

    const profile = this.profileRepository.create({
      business,
      country: "India",
    });

    return this.profileRepository.save(profile);
  }

  /**
   * Update business profile.
   */
  static async updateProfile(
    businessId: string,
    input: UpdateBusinessProfileInput
  ) {
    const profile = await this.getOrCreateProfile(businessId);

    Object.assign(profile, input);

    return this.profileRepository.save(profile);
  }
}
