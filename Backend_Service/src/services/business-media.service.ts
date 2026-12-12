import sharp from "sharp";
import { AppDataSource } from "../database";
import { Business } from "../models/business.model";
import {
  BusinessMedia,
  BusinessMediaType,
} from "../models/business-media.model";
import cloudinary from "../config/cloudinary";

export class BusinessMediaService {
  static async uploadImage(
    businessId: string,
    file: Express.Multer.File,
    type: BusinessMediaType
  ) {
    const businessRepository = AppDataSource.getRepository(Business);
    const mediaRepository = AppDataSource.getRepository(BusinessMedia);

    const business = await businessRepository.findOne({
      where: { id: businessId },
    });

    if (!business) {
      throw new Error("Business not found");
    }

    const metadata = await sharp(file.buffer).metadata();

    if (!["jpeg", "png", "webp"].includes(metadata.format ?? "")) {
      throw new Error("Invalid image format");
    }

    if (!metadata.width || !metadata.height) {
      throw new Error("Invalid image dimensions");
    }

    if (metadata.width > 6000 || metadata.height > 6000) {
      throw new Error("Image dimensions exceed the allowed limit");
    }

    const optimizedBuffer = await sharp(file.buffer)
      .rotate()
      .resize({
        width: 2000,
        height: 2000,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82 })
      .toBuffer();

    const uploadResult = await new Promise<any>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: `localone/businesses/${businessId}`,
            resource_type: "image",
            format: "webp",
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );

        stream.end(optimizedBuffer);
      }
    );

    try {
      return await AppDataSource.transaction(async (manager) => {
        const repository = manager.getRepository(BusinessMedia);

        if (type === BusinessMediaType.LOGO) {
          const existingLogo = await repository.findOne({
            where: {
              business_id: businessId,
              type: BusinessMediaType.LOGO,
            },
          });

          if (existingLogo) {
            await repository.delete(existingLogo.id);
          }
        }

        const media = repository.create({
          business_id: businessId,
          type,
          url: uploadResult.secure_url,
          public_id: uploadResult.public_id,
          format: "webp",
          size: uploadResult.bytes,
          width: uploadResult.width,
          height: uploadResult.height,
        });

        return repository.save(media);
      });
    } catch (error) {
      await cloudinary.uploader.destroy(uploadResult.public_id);
      throw error;
    }
  }

  static async getBusinessMedia(businessId: string) {
    return AppDataSource.getRepository(BusinessMedia).find({
      where: { business_id: businessId },
      order: { created_at: "DESC" },
    });
  }

  static async deleteMedia(
    businessId: string,
    mediaId: string
  ) {
    const repository = AppDataSource.getRepository(BusinessMedia);

    const media = await repository.findOne({
      where: {
        id: mediaId,
        business_id: businessId,
      },
    });

    if (!media) {
      throw new Error("Business media not found");
    }

    await AppDataSource.transaction(async (manager) => {
      await manager.getRepository(BusinessMedia).delete({
        id: mediaId,
        business_id: businessId,
      });
    });

    await cloudinary.uploader.destroy(media.public_id);

    return true;
  }
}
