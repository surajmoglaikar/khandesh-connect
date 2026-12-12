import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import { requirePermission } from "../middlewares/permission.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import { changeRestaurantTableStatusSchema, createRestaurantTableSchema, listRestaurantTablesSchema, updateRestaurantTableSchema } from "../validator/restaurant-table.validation";
import { RestaurantTableController } from "../controller/restaurant-table.controller";
import { TableQrController } from "../controller/table-qr.controller";
import { TableDashboardController } from "../controller/table-dashboard.controller";

const router = Router();

router.use(
  "/:businessId/tables",
  authenticate,
  requireBusinessAccess()
);


/**
 * @swagger
 * /tables/{businessId}/tables:
 *   post:
 *     summary: Create restaurant table
 *     description: Create a new dine-in table for a hotel business. Requires hotel.tables.create permission.
 *     tags: [Restaurant Tables]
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
 *               - tableNumber
 *             properties:
 *               tableNumber:
 *                 type: string
 *                 example: T01
 *                 description: Unique table number within the business
 *               name:
 *                 type: string
 *                 nullable: true
 *                 example: Table 1
 *                 description: Optional table name
 *               capacity:
 *                 type: integer
 *                 minimum: 1
 *                 example: 4
 *                 description: Maximum seating capacity
 *               displayOrder:
 *                 type: integer
 *                 minimum: 0
 *                 example: 1
 *                 description: Table display order
 *           example:
 *             tableNumber: T01
 *             name: Table 1
 *             capacity: 4
 *             displayOrder: 1
 *     responses:
 *       201:
 *         description: Restaurant table created successfully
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
 *                   example: Restaurant table created successfully
 *                 data:
 *                   type: object
 *                   description: Created restaurant table details
 *                   example:
 *                     id: "550e8400-e29b-41d4-a716-446655440000"
 *                     businessId: "660e8400-e29b-41d4-a716-446655440000"
 *                     tableNumber: T01
 *                     name: Table 1
 *                     capacity: 4
 *                     displayOrder: 1
 *                     isActive: true
 *       400:
 *         description: Invalid business ID or restaurant table data
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient restaurant table permissions
 *       404:
 *         description: Business not found
 *       409:
 *         description: Table number already exists for this business
 *       500:
 *         description: Internal server error
 */
router.post(
  "/:businessId/tables",
  requirePermission("hotel.tables.create"),
  validateBody(createRestaurantTableSchema),
  RestaurantTableController.create
);


/**
 * @swagger
 * /tables/{businessId}/tables:
 *   get:
 *     summary: Get restaurant tables
 *     description: Retrieve the list of dine-in tables for a hotel business. Supports filtering and pagination. Requires hotel.tables.read permission.
 *     tags: [Restaurant Tables]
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
 *         description: Search tables by table number or name
 *         example: T01
 *       - in: query
 *         name: isActive
 *         schema:
 *           type: boolean
 *         description: Filter tables by active status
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
 *         description: Field used to sort restaurant tables
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [ASC, DESC]
 *           default: ASC
 *         description: Sorting order
 *     responses:
 *       200:
 *         description: Restaurant tables retrieved successfully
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
 *                   example: Restaurant tables retrieved successfully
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
 *                       tableNumber:
 *                         type: string
 *                         example: T01
 *                       name:
 *                         type: string
 *                         nullable: true
 *                         example: Table 1
 *                       capacity:
 *                         type: integer
 *                         example: 4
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
 *                       example: 20
 *                     totalPages:
 *                       type: integer
 *                       example: 2
 *       400:
 *         description: Invalid business ID or query parameters
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient restaurant table permissions
 *       404:
 *         description: Business not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/:businessId/tables",
  requirePermission("hotel.tables.read"),
  (req, res, next) => {
    try {
      const parsed = listRestaurantTablesSchema.parse(req.query);
      req.query =  req.query;
      next();
    } catch (error) {
      next(error);
    }
  },
  RestaurantTableController.list
);


/**
 * @swagger
 * /tables/{businessId}/tables/{tableId}:
 *   get:
 *     summary: Get restaurant table by ID
 *     description: Retrieve the details of a specific dine-in table belonging to a hotel business. Requires hotel.tables.read permission.
 *     tags: [Restaurant Tables]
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
 *         name: tableId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Restaurant table ID
 *     responses:
 *       200:
 *         description: Restaurant table retrieved successfully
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
 *                   example: Restaurant table retrieved successfully
 *                 data:
 *                   type: object
 *                   description: Restaurant table details
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                       example: "550e8400-e29b-41d4-a716-446655440000"
 *                     businessId:
 *                       type: string
 *                       format: uuid
 *                       example: "660e8400-e29b-41d4-a716-446655440000"
 *                     tableNumber:
 *                       type: string
 *                       example: T01
 *                     name:
 *                       type: string
 *                       nullable: true
 *                       example: Table 1
 *                     capacity:
 *                       type: integer
 *                       example: 4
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
 *         description: Invalid business ID or table ID
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient restaurant table permissions
 *       404:
 *         description: Business or restaurant table not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/:businessId/tables/:tableId",
  requirePermission("hotel.tables.read"),
  RestaurantTableController.getById
);


/**
 * @swagger
 * /tables/{businessId}/tables/{tableId}:
 *   patch:
 *     summary: Update restaurant table
 *     description: Update the details of an existing dine-in table for a hotel business. Requires hotel.tables.update permission.
 *     tags: [Restaurant Tables]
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
 *         name: tableId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Restaurant table ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               tableNumber:
 *                 type: string
 *                 example: T02
 *                 description: Updated table number
 *               name:
 *                 type: string
 *                 nullable: true
 *                 example: Family Table
 *                 description: Updated table name
 *               capacity:
 *                 type: integer
 *                 minimum: 1
 *                 example: 6
 *                 description: Updated seating capacity
 *               displayOrder:
 *                 type: integer
 *                 minimum: 0
 *                 example: 2
 *                 description: Updated table display order
 *           example:
 *             tableNumber: T02
 *             name: Family Table
 *             capacity: 6
 *             displayOrder: 2
 *     responses:
 *       200:
 *         description: Restaurant table updated successfully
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
 *                   example: Restaurant table updated successfully
 *                 data:
 *                   type: object
 *                   description: Updated restaurant table details
 *                   example:
 *                     id: "550e8400-e29b-41d4-a716-446655440000"
 *                     businessId: "660e8400-e29b-41d4-a716-446655440000"
 *                     tableNumber: T02
 *                     name: Family Table
 *                     capacity: 6
 *                     displayOrder: 2
 *                     isActive: true
 *       400:
 *         description: Invalid business ID, table ID, or request body
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient restaurant table permissions
 *       404:
 *         description: Business or restaurant table not found
 *       409:
 *         description: Table number already exists for this business
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:businessId/tables/:tableId",
  requirePermission("hotel.tables.update"),
  validateBody(updateRestaurantTableSchema),
  RestaurantTableController.update
);

/**
 * @swagger
 * /tables/{businessId}/tables/{tableId}/status:
 *   patch:
 *     summary: Change restaurant table status
 *     description: Updates the status of a restaurant table. Requires hotel.tables.status.update permission.
 *     tags:
 *       - Restaurant Tables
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
 *         name: tableId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Restaurant table ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum:
 *                   - AVAILABLE
 *                   - OCCUPIED
 *                   - RESERVED
 *                   - MAINTENANCE
 *                 example: OCCUPIED
 *                 description: New status of the restaurant table
 *     responses:
 *       200:
 *         description: Restaurant table status updated successfully
 *       400:
 *         description: Invalid request body or table status
 *       401:
 *         description: Unauthorized - Invalid or missing access token
 *       403:
 *         description: Forbidden - Insufficient permissions
 *       404:
 *         description: Business or restaurant table not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:businessId/tables/:tableId/status",
  requirePermission("hotel.tables.status.update"),
  validateBody(changeRestaurantTableStatusSchema),
  RestaurantTableController.changeStatus
);

/**
 * @swagger
 * /tables/{businessId}/tables/{tableId}:
 *   delete:
 *     summary: Archive restaurant table
 *     description: Archives a restaurant table. Requires hotel.tables.archive permission.
 *     tags:
 *       - Restaurant Tables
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
 *         name: tableId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Restaurant table ID
 *     responses:
 *       200:
 *         description: Restaurant table archived successfully
 *       400:
 *         description: Cannot archive the restaurant table
 *       401:
 *         description: Unauthorized - Invalid or missing access token
 *       403:
 *         description: Forbidden - Insufficient permissions
 *       404:
 *         description: Business or restaurant table not found
 *       500:
 *         description: Internal server error
 */
router.delete(
  "/:businessId/tables/:tableId",
  requirePermission("hotel.tables.archive"),
  RestaurantTableController.archive
);

/**
 * @swagger
 * /tables/{businessId}/tables/dashboard:
 *   get:
 *     summary: Get restaurant table dashboard
 *     description: Retrieves restaurant table dashboard statistics and table occupancy details for a business. Requires hotel.tables.dashboard.read permission.
 *     tags:
 *       - Restaurant Tables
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
 *         description: Restaurant table dashboard retrieved successfully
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
 *                   example: Table dashboard fetched successfully
 *                 data:
 *                   type: object
 *                   description: Restaurant table dashboard statistics and occupancy details
 *                   example:
 *                     totalTables: 20
 *                     availableTables: 12
 *                     occupiedTables: 5
 *                     reservedTables: 2
 *                     maintenanceTables: 1
 *       401:
 *         description: Unauthorized - Invalid or missing access token
 *       403:
 *         description: Forbidden - Insufficient permissions
 *       404:
 *         description: Business not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/:businessId/tables/dashboard",
  requirePermission("hotel.tables.dashboard.read"),
  TableDashboardController.getDashboard
);

/**
 * @swagger
 * /tables/{businessId}/tables/{tableId}/qr:
 *   get:
 *     summary: Generate restaurant table QR code
 *     description: Generates a QR code for a specific restaurant table. Requires hotel.tables.qr.generate permission.
 *     tags:
 *       - Restaurant Tables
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
 *         name: tableId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Restaurant table ID
 *     responses:
 *       200:
 *         description: Table QR code generated successfully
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
 *                   example: Table QR code generated successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     qrCode:
 *                       type: string
 *                       example: data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...
 *                       description: QR code image as a Base64 data URL
 *                     tableId:
 *                       type: string
 *                       format: uuid
 *                     tableNumber:
 *                       type: string
 *                       example: T01
 *       400:
 *         description: Invalid table details
 *       401:
 *         description: Unauthorized - Invalid or missing access token
 *       403:
 *         description: Forbidden - Insufficient permissions
 *       404:
 *         description: Business or restaurant table not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/:businessId/tables/:tableId/qr",
  requirePermission("hotel.tables.qr.generate"),
  TableQrController.generate
);

export default router;
