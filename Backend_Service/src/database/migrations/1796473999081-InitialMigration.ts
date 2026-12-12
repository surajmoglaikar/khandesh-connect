import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialMigration1796473999081 implements MigrationInterface {
  name = "InitialMigration1796473999081";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        full_name VARCHAR(150) NOT NULL,
        phone VARCHAR(20) NOT NULL UNIQUE,
        email VARCHAR(150) UNIQUE,
        password_hash TEXT,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE businesses (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(150) NOT NULL,
        slug VARCHAR(180) NOT NULL UNIQUE,
        business_type VARCHAR(50) NOT NULL,
        description TEXT,
        phone VARCHAR(20),
        email VARCHAR(150),
        address TEXT,
        city VARCHAR(100) NOT NULL DEFAULT 'Dhule',
        state VARCHAR(100) NOT NULL DEFAULT 'Maharashtra',
        status VARCHAR(30) NOT NULL DEFAULT 'pending',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

        CONSTRAINT businesses_type_check
          CHECK (
            business_type IN (
              'hotel',
              'restaurant',
              'bar',
              'cafe',
              'retail',
              'salon',
              'gym',
              'event_hall',
              'travel',
              'other'
            )
          ),

        CONSTRAINT businesses_status_check
          CHECK (
            status IN ('pending', 'approved', 'rejected', 'suspended')
          )
      );
    `);

    await queryRunner.query(`
      CREATE TABLE business_memberships (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        business_id UUID NOT NULL,
        user_id UUID NOT NULL,
        role VARCHAR(30) NOT NULL DEFAULT 'owner',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

        CONSTRAINT fk_membership_business
          FOREIGN KEY (business_id)
          REFERENCES businesses(id)
          ON DELETE CASCADE,

        CONSTRAINT fk_membership_user
          FOREIGN KEY (user_id)
          REFERENCES users(id)
          ON DELETE CASCADE,

        CONSTRAINT uq_business_user
          UNIQUE (business_id, user_id),

        CONSTRAINT membership_role_check
          CHECK (
            role IN ('owner', 'manager', 'staff', 'waiter', 'cashier')
          )
      );
    `);

    await queryRunner.query(`
      CREATE INDEX idx_businesses_city_status
      ON businesses(city, status);
    `);

    await queryRunner.query(`
      CREATE INDEX idx_memberships_user
      ON business_memberships(user_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE IF EXISTS business_memberships;
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS businesses;
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS users;
    `);
  }
}
