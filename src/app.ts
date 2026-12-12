import express from "express";
import cors from "cors";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./utils/swagger";
import { env } from "./config/env";
import { notFoundMiddleware } from "./middlewares/not-found.middleware";
import { errorMiddleware } from "./middlewares/error.middleware";
import  authRoutes  from "./routes/auth.routes";
import  businessRoutes  from "./routes/business.routes";
import notificationRoutes from "./routes/notification.routes";
import { globalRateLimiter } from "./middlewares/rateLimiter";
import invitationRoutes from "./routes/invitation.routes";
import memberRoutes from "./routes/member.routes";
import businessSwitchRoutes from "./routes/business-switch.routes";
import { STATUS_CODE } from "./utils/error-handling";
import businessProfileRoutes from "./routes/business-profile.routes";
import businessOperatingHoursRoutes from "./routes/business-operating-hours.routes";
import businessMediaRoutes from "./routes/business-media.routes";
import businessAvailabilityRoutes from "./routes/business-availability.routes";
import hotelConfigurationRoutes from "./routes/hotel-configuration.routes";
import restaurantTableRoutes from "./routes/restaurant-table.routes";
import menuCategoryRoutes from "./routes/menu-category.routes";
const app = express();

const allowedOrigins = (env.CORS_ORIGIN || "*")
    .split(",")
    .map((origin) => origin.trim());
app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      if (
                !origin ||
                allowedOrigins.includes("*") ||
                allowedOrigins.includes(origin)
            ) {
        return callback(null, true);
      }

      return callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/", (_req, res) => {
  res.status(STATUS_CODE.OK).json({
    success: true,
    message: "Welcome to Khandesh Connect API"
  });
});

// Global API rate limit
app.use("/api", globalRateLimiter);

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/business", businessRoutes);
app.use("/api/v1/notification", notificationRoutes);
app.use("/api/v1/business-invitation", invitationRoutes);
app.use("/api/v1/business-member", memberRoutes);
app.use("/api/v1/business-switch", businessSwitchRoutes);
app.use("/api/v1/business-profile", businessProfileRoutes);
app.use("/api/v1/business-operating", businessOperatingHoursRoutes);
app.use("/api/v1/business-media", businessMediaRoutes);
app.use("/api/v1/business-availability", businessAvailabilityRoutes);
app.use("/api/v1/hotels", hotelConfigurationRoutes);
app.use("/api/v1/tables", restaurantTableRoutes);
app.use("/api/v1/menu-categories", menuCategoryRoutes);

app.use(
    "/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec)
);

// Swagger JSON
app.get("/api-docs.json", (req, res) => {
    res.json(swaggerSpec);
});
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
