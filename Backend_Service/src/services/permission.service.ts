import { DataSource } from "typeorm";
import { AppDataSource } from "../database";

interface PermissionRow {
  key: string;
}

export class PermissionService {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * Fetch all active permissions assigned to a user
   * within a specific business.
   */
  async getUserPermissions(
    userId: string,
    businessId: string
  ): Promise<string[]> {
    const rows: PermissionRow[] = await this.dataSource.query(
      `
      SELECT DISTINCT p.key
      FROM business_memberships bm

      INNER JOIN users u
        ON u.id = bm.user_id

      INNER JOIN roles r
        ON r.id = bm.role_id

      INNER JOIN role_permissions rp
        ON rp.role_id = r.id

      INNER JOIN businesses b
        ON b.id = bm.business_id  

      INNER JOIN permissions p
        ON p.id = rp.permission_id

      WHERE bm.user_id = $1
        AND bm.business_id = $2
        AND bm.is_active = TRUE
        AND u.is_active = TRUE
        AND r.is_active = TRUE
        AND b.status = 'APPROVED'
        AND p.is_active = TRUE
        AND (
          r.business_id IS NULL
          OR r.business_id = $2
        )
      `,
      [userId, businessId]
    );

    return rows.map((row) => row.key);
  }

  /**
   * Check whether a user has a specific permission.
   */
  async hasPermission(
    userId: string,
    businessId: string,
    permissionKey: string
  ): Promise<boolean> {
    const result = await this.dataSource.query(
      `
      SELECT EXISTS (
        SELECT 1
        FROM business_memberships bm

        INNER JOIN users u
          ON u.id = bm.user_id

        INNER JOIN roles r
          ON r.id = bm.role_id

        INNER JOIN role_permissions rp
          ON rp.role_id = r.id
        
        INNER JOIN businesses b
        ON b.id = bm.business_id   

        INNER JOIN permissions p
          ON p.id = rp.permission_id

        WHERE bm.user_id = $1
          AND bm.business_id = $2
          AND p.key = $3
          AND bm.is_active = TRUE
          AND u.is_active = TRUE
          AND r.is_active = TRUE
          AND b.status = 'APPROVED'
          AND p.is_active = TRUE
          AND (
            r.business_id IS NULL
            OR r.business_id = $2
          )
      ) AS allowed
      `,
      [userId, businessId, permissionKey]
    );

    return result[0]?.allowed === true;
  }

  /**
   * Check whether a user has at least one
   * permission from the supplied list.
   */
  async hasAnyPermission(
    userId: string,
    businessId: string,
    permissionKeys: string[]
  ): Promise<boolean> {
    if (permissionKeys.length === 0) {
      return false;
    }

    const userPermissions = await this.getUserPermissions(
      userId,
      businessId
    );

    return permissionKeys.some((key) =>
      userPermissions.includes(key)
    );
  }

  /**
   * Check whether a user has every
   * permission from the supplied list.
   */
  async hasAllPermissions(
    userId: string,
    businessId: string,
    permissionKeys: string[]
  ): Promise<boolean> {
    if (permissionKeys.length === 0) {
      return false;
    }

    const userPermissions = new Set(
      await this.getUserPermissions(userId, businessId)
    );

    return permissionKeys.every((key) =>
      userPermissions.has(key)
    );
  }
}

export const permissionService = new PermissionService(AppDataSource);
