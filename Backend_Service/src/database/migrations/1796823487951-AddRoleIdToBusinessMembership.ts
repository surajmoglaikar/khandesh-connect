import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRoleIdToBusinessMembership1796823487951 implements MigrationInterface {
  name = "AddRoleIdToBusinessMembership1796823487951";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Add nullable role_id
    await queryRunner.query(`
      ALTER TABLE business_memberships
      ADD COLUMN IF NOT EXISTS role_id UUID NULL
    `);

    // 2. Map existing enum roles to database roles
    await queryRunner.query(`
      UPDATE business_memberships bm
      SET role_id = r.id
      FROM roles r
      WHERE LOWER(r.name) = LOWER(bm.role::TEXT)
        AND r.business_id IS NULL
        AND bm.role_id IS NULL
    `);

    // 3. Verify role mapping
    const result = await queryRunner.query(`
      SELECT COUNT(*)::int AS count
      FROM business_memberships
      WHERE role_id IS NULL
    `);

    if (Number(result[0].count) > 0) {
      throw new Error(
        "Migration failed: Some memberships could not be mapped to database roles.",
      );
    }

    // 4. Make role_id mandatory
    await queryRunner.query(`
      ALTER TABLE business_memberships
      ALTER COLUMN role_id SET NOT NULL
    `);

    // 5. Add foreign key
    await queryRunner.query(`
      ALTER TABLE business_memberships
      ADD CONSTRAINT fk_business_memberships_role
      FOREIGN KEY (role_id)
      REFERENCES roles(id)
    `);

    // 6. Add index
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS idx_business_memberships_role_id
      ON business_memberships(role_id)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 1. Drop index
    await queryRunner.query(`
      DROP INDEX IF EXISTS idx_business_memberships_role_id
    `);

    // 2. Drop foreign key
    await queryRunner.query(`
      ALTER TABLE business_memberships
      DROP CONSTRAINT IF EXISTS fk_business_memberships_role
    `);

    // 3. Drop role_id
    await queryRunner.query(`
      ALTER TABLE business_memberships
      DROP COLUMN IF EXISTS role_id
    `);
  }
}
