import logger from "../utils/logger";
import { AppDataSource } from "./index";

async function runMigrations(): Promise<void> {
    try {
        if (!AppDataSource.isInitialized) {
            await AppDataSource.initialize();
        }

        logger.info("Database connected successfully.");

        const migrations = await AppDataSource.runMigrations();

        if (migrations.length === 0) {
            logger.info("No pending migrations.");
        } else {
            migrations.forEach((migration) => {
                logger.info(`Migration executed: ${migration.name}`);
            });
        }

    } catch (error) {
        logger.error("Migration failed:", error);
        process.exitCode = 1;

    } finally {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
            logger.info("Database connection closed.");
        }
    }
}

void runMigrations();
