
import { AppDataSource } from "./index";

async function revertMigrations(): Promise<void> {
    try {
        if (!AppDataSource.isInitialized) {
            await AppDataSource.initialize();
        }

        console.log("Database connected successfully.");

        await AppDataSource.undoLastMigration();

        console.log("Last migration reverted successfully.");

    } catch (error) {
        console.error("Migration revert failed:", error);
        process.exitCode = 1;

    } finally {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
            console.log("Database connection closed.");
        }
    }
}

void revertMigrations();
