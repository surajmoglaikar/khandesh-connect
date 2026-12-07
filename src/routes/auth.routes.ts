import { Router } from "express";
import { AuthController } from "../controller/auth.controller";
import {
  registerSchema,
  loginSchema,
  verifyOtpSchema,
  resendOtpSchema,
  refreshSchema,
} from "../validator/auth.validation";
import { authenticate } from "../middlewares/auth.middleware";
import { validateUser } from "../middlewares/validate.middleware";
import { loginRateLimiter, otpRateLimiter } from "../middlewares/rateLimiter";

const router = Router();

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: register
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 example: surajmoglaikar64@gmail.com
 *               password:
 *                 type: string
 *                 example: Test@123
 *     responses:
 *       200:
 *         description: register
 *       400:
 *         description: Invalid email
 *       500:
 *         description: Internal server error
 */
router.post("/register", validateUser(registerSchema), AuthController.register);

/**
 * @swagger
 * /auth/verify-otp:
 *   post:
 *     summary: verify-otp
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - otp
 *             properties:
 *               email:
 *                 type: string
 *                 example: surajmoglaikar64@gmail.com
 *               otp:
 *                 type: number
 *                 example: 12345
 *     responses:
 *       200:
 *         description: verify-otp
 *       400:
 *         description: Invalid otp
 *       500:
 *         description: Internal server error
 */
router.post(
  "/verify-otp",
  otpRateLimiter,
  validateUser(verifyOtpSchema),
  AuthController.verifyOtp,
);

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: User authentication APIs
 */

/**
 * @swagger
 * /auth/resend-otp:
 *   post:
 *     summary: Send email OTP
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@gmail.com
 *     responses:
 *       200:
 *         description: OTP sent successfully
 *       400:
 *         description: Invalid email
 *       500:
 *         description: Internal server error
 */
router.post(
  "/resend-otp",
  otpRateLimiter,
  validateUser(resendOtpSchema),
  AuthController.resendOtp,
);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: login
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: surajmoglaikar64@gmail.com
 *               password:
 *                 type: string
 *                 example: LocalOne@123
 *     responses:
 *       200:
 *         description: login successfully
 *       400:
 *         description: Invalid email
 *       500:
 *         description: Internal server error
 */
router.post(
  "/login",
  loginRateLimiter,
  validateUser(loginSchema),
  AuthController.login,
);

/**
 * @swagger
 * /auth/refresh-token:
 *   post:
 *     summary: refresh-token
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refreshToken
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 example:
 *     responses:
 *       200:
 *         description: refresh-token successfully
 *       400:
 *         description: Invalid refreshToken
 *       500:
 *         description: Internal server error
 */
router.post(
  "/refresh-token",
  validateUser(refreshSchema),
  AuthController.refresh,
);

/**
 * @swagger
 * /auth/logout:
 *   post:
 *     summary: logout
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refreshToken
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 example:
 *     responses:
 *       200:
 *         description: logout successfully
 *       400:
 *         description: Invalid refreshToken
 *       500:
 *         description: Internal server error
 */
router.post("/logout", validateUser(refreshSchema), AuthController.logout);

/**
 * @swagger
 * /auth/profile:
 *   get:
 *     summary: Get user profile
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile fetched successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/profile", authenticate, AuthController.profile);

export default router;
