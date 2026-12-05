
import { AppDataSource } from "./index";

async function runMigrations(): Promise<void> {
    try {
        if (!AppDataSource.isInitialized) {
            await AppDataSource.initialize();
        }

        console.log("Database connected successfully.");

        const migrations = await AppDataSource.runMigrations();

        if (migrations.length === 0) {
            console.log("No pending migrations.");
        } else {
            migrations.forEach((migration) => {
                console.log(`Migration executed: ${migration.name}`);
            });
        }

    } catch (error) {
        console.error("Migration failed:", error);
        process.exitCode = 1;

    } finally {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
            console.log("Database connection closed.");
        }
    }
}

void runMigrations();
