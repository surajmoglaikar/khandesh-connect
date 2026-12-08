import { DataSource, IsNull } from "typeorm";
import { Role } from "../../models/user-role.model";
import { BusinessRole } from "../../models/business-membership.model";

const DEFAULT_ROLES = [
  {
    name: "Owner",
    code: BusinessRole.OWNER,
    description: "Full access to business resources",
  },
  {
    name: "Manager",
    code: BusinessRole.MANAGER,
    description: "Manage business operations and employees",
  },
  {
    name: "Staff",
    code: BusinessRole.STAFF,
    description: "Limited access to assigned business operations",
  },
];

export class DefaultRoleSeeder {
  static async run(dataSource: DataSource): Promise<void> {
    const roleRepository = dataSource.getRepository(Role);

    await dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(Role);

      for (const roleData of DEFAULT_ROLES) {
        const existingRole = await repository.findOne({
          where: {
            code: roleData.code,
            business_id: IsNull(),
          },
        });

        if (existingRole) {
          existingRole.name = roleData.name;
          //existingRole.description = roleData.description;
          existingRole.is_system = true;

          await repository.save(existingRole);
          continue;
        }

        const role = repository.create({
          ...roleData,
          is_system: true,
        });

        await repository.save(role);
      }
    });

    console.log("Default roles seeded successfully.");
  }
}
