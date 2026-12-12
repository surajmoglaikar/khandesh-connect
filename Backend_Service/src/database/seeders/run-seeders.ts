import { AppDataSource } from "..";
import { PermissionSeeder } from "./permission.seeder";
import { DefaultRoleSeeder } from "./role.seeder";

const runSeeders = async (): Promise<void> => {
  try {
    await AppDataSource.initialize();

    await DefaultRoleSeeder.run(AppDataSource);
     await PermissionSeeder.run(AppDataSource);

    console.log("All seeders completed successfully.");
  } catch (error) {
    console.error("Seeder execution failed:", error);
    process.exitCode = 1;
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
};

void runSeeders();
