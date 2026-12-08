import { Request, Response, NextFunction } from "express";
import { BusinessMediaService } from "../services/business-media.service";
import { BusinessMediaType } from "../models/business-media.model";

export class BusinessMediaController {
  static async uploadLogo(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({
          message: "Logo image is required",
        });
        return;
      }

      const data = await BusinessMediaService.uploadImage(
        String(req.params.businessId),
        req.file,
        BusinessMediaType.LOGO
      );

      res.status(201).json({
        message: "Business logo uploaded successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async uploadGalleryImage(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.file) {
        res.status(400).json({
          message: "Image is required",
        });
        return;
      }

      const data = await BusinessMediaService.uploadImage(
        String(req.params.businessId),
        req.file,
        BusinessMediaType.GALLERY
      );

      res.status(201).json({
        message: "Business image uploaded successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getMedia(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const data = await BusinessMediaService.getBusinessMedia(
        String(req.params.businessId)
      );

      res.status(200).json({
        message: "Business media fetched successfully",
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteMedia(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      await BusinessMediaService.deleteMedia(
        String(req.params.businessId),
        String(req.params.mediaId)
      );

      res.status(200).json({
        message: "Business media deleted successfully",
      });
    } catch (error) {
      next(error);
    }
  }
}
