import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import {
  validateBody,
  validateRequest,
} from "../middlewares/validate.middleware";
import { MenuCategoryController } from "../controller/menu-category.controller";
import {
  createMenuCategorySchema,
  updateMenuCategorySchema,
  updateMenuCategoryStatusSchema,
  reorderMenuCategoriesSchema,
  listMenuCategoriesQuerySchema,
} from "../validator/menu-category.validator";
import { requirePermission } from "../middlewares/permission.middleware";

const router = Router();

router.use(authenticate);


/**
 * @swagger
 * /menu-categories/{businessId}/menu-categories:
 *   post:
 *     summary: Create menu category
 *     description: Create a new menu category for a hotel business, such as Veg, Non-Veg, or Drinks. Requires business access and hotel.menu_categories.create permission.
 *     tags: [Menu Categories]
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
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 example: Veg
 *                 description: Menu category name
 *               description:
 *                 type: string
 *                 nullable: true
 *                 example: Vegetarian food items
 *               displayOrder:
 *                 type: integer
 *                 example: 1
 *                 description: Category display order
 *               isActive:
 *                 type: boolean
 *                 example: true
 *                 description: Whether the category is active
 *           example:
 *             name: Veg
 *             description: Vegetarian food items
 *             displayOrder: 1
 *             isActive: true
 *     responses:
 *       201:
 *         description: Menu category created successfully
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
 *                   example: Menu category created successfully
 *                 data:
 *                   type: object
 *                   description: Created menu category details
 *                   example:
 *                     id: "550e8400-e29b-41d4-a716-446655440000"
 *                     businessId: "550e8400-e29b-41d4-a716-446655440001"
 *                     name: Veg
 *                     description: Vegetarian food items
 *                     displayOrder: 1
 *                     isActive: true
 *       400:
 *         description: Invalid business ID or menu category data
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient menu category permissions
 *       404:
 *         description: Business not found
 *       409:
 *         description: Menu category already exists
 *       500:
 *         description: Internal server error
 */
// Create
router.post(
  "/:businessId/menu-categories",
  requireBusinessAccess(),
  requirePermission("hotel.menu_categories.create"),
  validateBody(createMenuCategorySchema),
  MenuCategoryController.create
);


/**
 * @swagger
 * /menu-categories/{businessId}/menu-categories:
 *   get:
 *     summary: Get menu categories
 *     description: Retrieve the list of menu categories for a hotel business. Supports filtering, searching, sorting, and pagination. Requires business access and hotel.menu_categories.read permission.
 *     tags: [Menu Categories]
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
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search menu categories by name
 *         example: Veg
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter categories by active status
 *         example: true
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 10
 *         description: Number of records per page
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           example: displayOrder
 *         description: Field used to sort menu categories
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: ASC
 *         description: Sorting order
 *     responses:
 *       200:
 *         description: Menu categories retrieved successfully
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
 *                   example: Menu categories retrieved successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                         example: "550e8400-e29b-41d4-a716-446655440000"
 *                       businessId:
 *                         type: string
 *                         format: uuid
 *                       name:
 *                         type: string
 *                         example: Veg
 *                       description:
 *                         type: string
 *                         nullable: true
 *                         example: Vegetarian food items
 *                       displayOrder:
 *                         type: integer
 *                         example: 1
 *                       isActive:
 *                         type: boolean
 *                         example: true
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                       example: 1
 *                     limit:
 *                       type: integer
 *                       example: 10
 *                     total:
 *                       type: integer
 *                       example: 25
 *                     totalPages:
 *                       type: integer
 *                       example: 3
 *       400:
 *         description: Invalid business ID or query parameters
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient menu category permissions
 *       404:
 *         description: Business not found
 *       500:
 *         description: Internal server error
 */
// List
router.get(
  "/:businessId/menu-categories",
  requireBusinessAccess(),
  requirePermission("hotel.menu_categories.read"),
  validateRequest(listMenuCategoriesQuerySchema, "query"),
  MenuCategoryController.list
);


/**
 * @swagger
 * /menu-categories/{businessId}/menu-categories/reorder:
 *   patch:
 *     summary: Reorder menu categories
 *     description: Update the display order of menu categories for a hotel business. Requires business access and hotel.menu_categories.reorder permission.
 *     tags: [Menu Categories]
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
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - categories
 *             properties:
 *               categories:
 *                 type: array
 *                 description: Menu category IDs with their new display order
 *                 items:
 *                   type: object
 *                   required:
 *                     - categoryId
 *                     - displayOrder
 *                   properties:
 *                     categoryId:
 *                       type: string
 *                       format: uuid
 *                       example: "550e8400-e29b-41d4-a716-446655440000"
 *                     displayOrder:
 *                       type: integer
 *                       minimum: 0
 *                       example: 1
 *           example:
 *             categories:
 *               - categoryId: "550e8400-e29b-41d4-a716-446655440000"
 *                 displayOrder: 1
 *               - categoryId: "660e8400-e29b-41d4-a716-446655440000"
 *                 displayOrder: 2
 *               - categoryId: "770e8400-e29b-41d4-a716-446655440000"
 *                 displayOrder: 3
 *     responses:
 *       200:
 *         description: Menu categories reordered successfully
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
 *                   example: Menu categories reordered successfully
 *                 data:
 *                   type: array
 *                   description: Updated menu category ordering
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                         format: uuid
 *                       displayOrder:
 *                         type: integer
 *       400:
 *         description: Invalid business ID or reorder request data
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient menu category permissions
 *       404:
 *         description: Business or one or more menu categories not found
 *       500:
 *         description: Internal server error
 */
// Reorder - keep before dynamic categoryId routes
router.patch(
  "/:businessId/menu-categories/reorder",
  requireBusinessAccess(),
  requirePermission("hotel.menu_categories.reorder"),
  validateBody(reorderMenuCategoriesSchema),
  MenuCategoryController.reorder
);

/**
 * @swagger
 * /menu-categories/{businessId}/menu-categories/{categoryId}/status:
 *   patch:
 *     summary: Update menu category status
 *     description: Activate or deactivate a menu category for a hotel business. Requires business access and hotel.menu_categories.status.update permission.
 *     tags: [Menu Categories]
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
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Menu category ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - isActive
 *             properties:
 *               isActive:
 *                 type: boolean
 *                 description: Set true to activate or false to deactivate the menu category
 *                 example: false
 *           example:
 *             isActive: false
 *     responses:
 *       200:
 *         description: Menu category status updated successfully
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
 *                   example: Menu category status updated successfully
 *                 data:
 *                   type: object
 *                   description: Updated menu category details
 *                   example:
 *                     id: "550e8400-e29b-41d4-a716-446655440000"
 *                     businessId: "660e8400-e29b-41d4-a716-446655440000"
 *                     name: Veg
 *                     isActive: false
 *       400:
 *         description: Invalid business ID, category ID, or request body
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient menu category permissions
 *       404:
 *         description: Business or menu category not found
 *       500:
 *         description: Internal server error
 */
// Update status
router.patch(
  "/:businessId/menu-categories/:categoryId/status",
  requireBusinessAccess(),
  requirePermission("hotel.menu_categories.status.update"),
  validateBody(updateMenuCategoryStatusSchema),
  MenuCategoryController.updateStatus
);

/**
 * @swagger
 * /menu-categories/{businessId}/menu-categories/{categoryId}:
 *   patch:
 *     summary: Update menu category
 *     description: Updates an existing menu category for a business. Requires business access and hotel.menu_categories.update permission.
 *     tags:
 *       - Menu Categories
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
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Menu category ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Veg Starters
 *                 description: Updated menu category name
 *               description:
 *                 type: string
 *                 nullable: true
 *                 example: All vegetarian starter items
 *               sortOrder:
 *                 type: integer
 *                 example: 1
 *                 description: Display order of the category
 *               isActive:
 *                 type: boolean
 *                 example: true
 *                 description: Whether the category is active
 *     responses:
 *       200:
 *         description: Menu category updated successfully
 *       400:
 *         description: Invalid request body or category details
 *       401:
 *         description: Unauthorized - Invalid or missing access token
 *       403:
 *         description: Forbidden - Business access or permission denied
 *       404:
 *         description: Business or menu category not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:businessId/menu-categories/:categoryId",
  requireBusinessAccess(),
  requirePermission("hotel.menu_categories.update"),
  validateBody(updateMenuCategorySchema),
  MenuCategoryController.update
);

/**
 * @swagger
 * /menu-categories/{businessId}/menu-categories/{categoryId}:
 *   get:
 *     summary: Get menu category by ID
 *     description: Retrieve the details of a specific menu category belonging to a hotel business. Requires business access and hotel.menu_categories.read permission.
 *     tags: [Menu Categories]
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
 *         name: categoryId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Menu category ID
 *     responses:
 *       200:
 *         description: Menu category retrieved successfully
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
 *                   example: Menu category retrieved successfully
 *                 data:
 *                   type: object
 *                   description: Menu category details
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                       example: "550e8400-e29b-41d4-a716-446655440000"
 *                     businessId:
 *                       type: string
 *                       format: uuid
 *                       example: "660e8400-e29b-41d4-a716-446655440000"
 *                     name:
 *                       type: string
 *                       example: Veg
 *                     description:
 *                       type: string
 *                       nullable: true
 *                       example: Vegetarian food items
 *                     displayOrder:
 *                       type: integer
 *                       example: 1
 *                     isActive:
 *                       type: boolean
 *                       example: true
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2026-12-09T10:30:00.000Z"
 *                     updatedAt:
 *                       type: string
 *                       format: date-time
 *                       example: "2026-12-09T10:30:00.000Z"
 *       400:
 *         description: Invalid business ID or category ID
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient menu category permissions
 *       404:
 *         description: Business or menu category not found
 *       500:
 *         description: Internal server error
 */
// Get by ID
router.get(
  "/:businessId/menu-categories/:categoryId",
  requireBusinessAccess(),
  requirePermission("hotel.menu_categories.read"),
  MenuCategoryController.getById
);

export default router;
