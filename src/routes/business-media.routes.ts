import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requirePermission } from "../middlewares/permission.middleware";
import { uploadImage } from "../middlewares/upload.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import { BusinessMediaController } from "../controller/business-media.controller";

const router = Router();

router.get(
  "/:businessId/media",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.view"),
  BusinessMediaController.getMedia
);

router.post(
  "/:businessId/logo",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.update"),
  uploadImage.single("image"),
  BusinessMediaController.uploadLogo
);

router.post(
  "/:businessId/gallery",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.update"),
  uploadImage.single("image"),
  BusinessMediaController.uploadGalleryImage
);

router.delete(
  "/:businessId/media/:mediaId",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.update"),
  BusinessMediaController.deleteMedia
);

export default router;
