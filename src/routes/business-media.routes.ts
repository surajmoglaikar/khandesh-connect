import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requirePermission } from "../middlewares/permission.middleware";
import { uploadImage } from "../middlewares/upload.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import { BusinessMediaController } from "../controller/business-media.controller";

const router = Router();


/**
 * @swagger
 * /business-media/{businessId}/media:
 *   get:
 *     summary: Get business media
 *     description: Retrieve the media details of a business, including uploaded images, logo, and other media files. Requires authenticated access and business.view permission.
 *     tags: [Business Media]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: businessId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Business ID
 *     responses:
 *       200:
 *         description: Business media retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Business media retrieved successfully
 *                 data:
 *                   type: object
 *                   description: Business media details
 *                   example:
 *                     logo: "https://example.com/business/logo.png"
 *                     coverImage: "https://example.com/business/cover.png"
 *                     images:
 *                       - "https://example.com/business/image1.png"
 *                       - "https://example.com/business/image2.png"
 *       400:
 *         description: Invalid business ID
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient business permissions
 *       404:
 *         description: Business not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/:businessId/media",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.view"),
  BusinessMediaController.getMedia
);


/**
 * @swagger
 * /business-media/{businessId}/logo:
 *   post:
 *     summary: Upload business logo
 *     description: Upload or update the logo of a business. Requires authenticated access and business.update permission.
 *     tags: [Business Media]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: businessId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Business ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Business logo image file
 *     responses:
 *       200:
 *         description: Business logo uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Business logo uploaded successfully
 *                 data:
 *                   type: object
 *                   description: Uploaded business logo details
 *                   example:
 *                     logo: "https://example.com/business/logo.png"
 *       400:
 *         description: Invalid business ID or invalid image file
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient business permissions
 *       404:
 *         description: Business not found
 *       413:
 *         description: Uploaded file size exceeds the allowed limit
 *       500:
 *         description: Internal server error
 */
router.post(
  "/:businessId/logo",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.update"),
  uploadImage.single("image"),
  BusinessMediaController.uploadLogo
);


/**
 * @swagger
 * /business-media/{businessId}/gallery:
 *   post:
 *     summary: Upload business gallery image
 *     description: Upload an image to the business gallery. Requires authenticated access and business.update permission.
 *     tags: [Business Media]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: businessId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Business ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: Gallery image file
 *     responses:
 *       200:
 *         description: Gallery image uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Gallery image uploaded successfully
 *                 data:
 *                   type: object
 *                   description: Uploaded gallery image details
 *                   example:
 *                     id: "550e8400-e29b-41d4-a716-446655440000"
 *                     imageUrl: "https://example.com/business/gallery/image1.png"
 *       400:
 *         description: Invalid business ID or invalid image file
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient business permissions
 *       404:
 *         description: Business not found
 *       413:
 *         description: Uploaded file size exceeds the allowed limit
 *       500:
 *         description: Internal server error
 */
router.post(
  "/:businessId/gallery",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.update"),
  uploadImage.single("image"),
  BusinessMediaController.uploadGalleryImage
);


/**
 * @swagger
 * /business-media/{businessId}/media/{mediaId}:
 *   delete:
 *     summary: Delete business media
 *     description: Delete a specific media file from the business, including gallery images. Requires authenticated access and business.update permission.
 *     tags: [Business Media]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: businessId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Business ID
 *       - in: path
 *         name: mediaId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Media ID to delete
 *     responses:
 *       200:
 *         description: Business media deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Business media deleted successfully
 *                 data:
 *                   type: object
 *                   nullable: true
 *                   example: null
 *       400:
 *         description: Invalid business ID or media ID
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient business permissions
 *       404:
 *         description: Business or media not found
 *       500:
 *         description: Internal server error
 */
router.delete(
  "/:businessId/media/:mediaId",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.update"),
  BusinessMediaController.deleteMedia
);

export default router;
