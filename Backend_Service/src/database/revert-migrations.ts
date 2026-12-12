import logger from "../utils/logger";
import { AppDataSource } from "./index";

async function revertMigrations(): Promise<void> {
    try {
        if (!AppDataSource.isInitialized) {
            await AppDataSource.initialize();
        }

        logger.info("Database connected successfully.");

        await AppDataSource.undoLastMigration();

        logger.info("Last migration reverted successfully.");

    } catch (error) {
        logger.error("Migration revert failed:", error);
        process.exitCode = 1;

    } finally {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
            logger.info("Database connection closed.");
        }
    }
}

void revertMigrations();
