import { DataSource, In, IsNull } from "typeorm";
import { Role } from "../../models/user-role.model";
import { Permission } from "../../models/permission.model";
import { RolePermission } from "../../models/role-permission.model";
import { BusinessRole } from "../../models/business-membership.model";

const DEFAULT_PERMISSIONS = [
  { key: "customer.create", description: "Create customers" },
  { key: "customer.read", description: "View customers" },
  { key: "customer.update", description: "Update customers" },
  { key: "customer.delete", description: "Delete customers" },

  { key: "booking.create", description: "Create bookings" },
  { key: "booking.read", description: "View bookings" },
  { key: "booking.update", description: "Update bookings" },
  { key: "booking.cancel", description: "Cancel bookings" },
  { key: "booking.delete", description: "Delete bookings" },

  { key: "order.create", description: "Create orders" },
  { key: "order.read", description: "View orders" },
  { key: "order.update", description: "Update orders" },
  { key: "order.cancel", description: "Cancel orders" },
  { key: "order.delete", description: "Delete orders" },

  { key: "menu.create", description: "Create menu items" },
  { key: "menu.read", description: "View menu items" },
  { key: "menu.update", description: "Update menu items" },
  { key: "menu.delete", description: "Delete menu items" },

  { key: "offer.create", description: "Create offers" },
  { key: "offer.read", description: "View offers" },
  { key: "offer.update", description: "Update offers" },
  { key: "offer.delete", description: "Delete offers" },

  { key: "employee.read", description: "View employees" },
  { key: "employee.invite", description: "Invite employees" },
  { key: "employee.manage", description: "Manage employees" },

  { key: "business.read", description: "View business" },
  { key: "business.update", description: "Update business" },
  { key: "business.settings.manage", description: "Manage business settings" },

  { key: "report.read", description: "View reports" },
  { key: "report.export", description: "Export reports" },
];

const MANAGER_PERMISSIONS = [
  "customer.create",
  "customer.read",
  "customer.update",
  "booking.create",
  "booking.read",
  "booking.update",
  "booking.cancel",
  "order.create",
  "order.read",
  "order.update",
  "order.cancel",
  "menu.create",
  "menu.read",
  "menu.update",
  "offer.create",
  "offer.read",
  "offer.update",
  "employee.read",
  "employee.invite",
  "business.read",
  "report.read",
  "report.export",
];

const STAFF_PERMISSIONS = [
  "customer.create",
  "customer.read",
  "booking.create",
  "booking.read",
  "order.create",
  "order.read",
  "order.update",
  "menu.read",
  "offer.read",
  "business.read",
];

export class PermissionSeeder {
  static async run(dataSource: DataSource): Promise<void> {
    await dataSource.transaction(async (manager) => {
      const permissionRepo = manager.getRepository(Permission);
      const roleRepo = manager.getRepository(Role);
      const rolePermissionRepo = manager.getRepository(RolePermission);

      // 1. Seed permissions
      for (const item of DEFAULT_PERMISSIONS) {
        const existing = await permissionRepo.findOne({
          where: { key: item.key },
        });

        if (existing) {
          existing.description = item.description;
          existing.is_active = true;
          await permissionRepo.save(existing);
        } else {
          await permissionRepo.save(
            permissionRepo.create({
              ...item,
              is_active: true,
            })
          );
        }
      }

      // 2. Load permissions
      const permissions = await permissionRepo.find({
        where: {
          key: In(DEFAULT_PERMISSIONS.map((item) => item.key)),
          is_active: true,
        },
      });

      const permissionMap = new Map(
        permissions.map((permission) => [
          permission.key,
          permission,
        ])
      );

      // 3. Load default system roles
      const roles = await roleRepo.find({
        where: {
          code: In([
            BusinessRole.OWNER,
            BusinessRole.MANAGER,
            BusinessRole.STAFF,
          ]),
          business_id: IsNull(),
          is_system: true,
        },
      });

      const roleMap = new Map(
        roles.map((role) => [role.code, role])
      );

      const assignments: Record<string, string[]> = {
        [BusinessRole.OWNER]: DEFAULT_PERMISSIONS.map(
          (item) => item.key
        ),
        [BusinessRole.MANAGER]: MANAGER_PERMISSIONS,
        [BusinessRole.STAFF]: STAFF_PERMISSIONS,
      };

      // 4. Validate roles and permissions
      for (const roleCode of Object.keys(assignments)) {
        if (!roleMap.has(roleCode as BusinessRole)) {
          throw new Error(
            `Default role ${roleCode} not found. Run DefaultRoleSeeder first.`
          );
        }
      }

      // 5. Create missing role-permission mappings
      for (const [roleCode, permissionKeys] of Object.entries(assignments)) {
        const role = roleMap.get(roleCode as BusinessRole)!;

        for (const permissionKey of permissionKeys) {
          const permission = permissionMap.get(permissionKey);

          if (!permission) {
            throw new Error(
              `Permission ${permissionKey} not found`
            );
          }

          const exists = await rolePermissionRepo.findOne({
            where: {
              role_id: role.id,
              permission_id: permission.id,
            },
          });

          if (!exists) {
            await rolePermissionRepo.save(
              rolePermissionRepo.create({
                role_id: role.id,
                permission_id: permission.id,
              })
            );
          }
        }
      }
    });

    console.log(
      "Permissions and role mappings seeded successfully."
    );
  }
}
