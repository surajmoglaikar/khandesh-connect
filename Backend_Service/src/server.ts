
import app from "./app";
import { env } from "./config/env";
import { AppDataSource } from "./database/index";
import logger from "./utils/logger"
import { verifySMTPConnection } from "./config/email.config";

async function bootstrap(): Promise<void> {
  try {
    await AppDataSource.initialize();
    await verifySMTPConnection();

    logger.info("PostgreSQL connected successfully.");

    const server = app.listen(env.PORT, () => {
      logger.info(
        `khandesh connect server running on http://localhost:${env.PORT}`
      );
    });

    const shutdown = async (signal: string): Promise<void> => {
      logger.info(`${signal} received. Shutting down...`);

      server.close(async () => {
        try {
          if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
          }

          logger.info("Database connection closed.");
          process.exit(0);
        } catch (error) {
          logger.error("Shutdown error:", error);
          process.exit(1);
        }
      });
    };

    process.once("SIGINT", () => void shutdown("SIGINT"));
    process.once("SIGTERM", () => void shutdown("SIGTERM"));

  } catch (error) {
    logger.error("Application startup failed:", error);
    process.exit(1);
  }
}

void bootstrap();
