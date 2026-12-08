import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateHotelManagement1796759334212 implements MigrationInterface {
    name = 'CreateHotelManagement1796759334212'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "hotel_configurations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "business_id" uuid NOT NULL, "display_name" character varying(150) NOT NULL, "phone" character varying(20), "email" character varying(150), "address" text, "gst_number" character varying(15), "currency" character varying(3) NOT NULL DEFAULT 'INR', "timezone" character varying(50) NOT NULL DEFAULT 'Asia/Kolkata', "tax_enabled" boolean NOT NULL DEFAULT false, "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "REL_377dc10a90f67c0cbe89865e5d" UNIQUE ("business_id"), CONSTRAINT "PK_61e199ce5e255997559f9b6da38" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "UQ_hotel_configurations_business_id" ON "hotel_configurations" ("business_id") `);
        await queryRunner.query(`CREATE TYPE "public"."restaurant_table_status_enum" AS ENUM('AVAILABLE', 'OCCUPIED', 'RESERVED', 'INACTIVE')`);
        await queryRunner.query(`CREATE TABLE "restaurant_tables" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "business_id" uuid NOT NULL, "table_number" character varying(30) NOT NULL, "table_name" character varying(100), "capacity" integer NOT NULL DEFAULT '4', "section" character varying(100), "status" "public"."restaurant_table_status_enum" NOT NULL DEFAULT 'AVAILABLE', "qr_token" uuid NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_a1388ae556484166f22dd41fb35" UNIQUE ("qr_token"), CONSTRAINT "UQ_restaurant_tables_business_table_number" UNIQUE ("business_id", "table_number"), CONSTRAINT "PK_2b4f4ef7ad8394abee2c1f4d57e" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE UNIQUE INDEX "UQ_restaurant_tables_qr_token" ON "restaurant_tables" ("qr_token") `);
        await queryRunner.query(`CREATE INDEX "IDX_restaurant_tables_business_id" ON "restaurant_tables" ("business_id") `);
        await queryRunner.query(`CREATE TYPE "public"."businesses_availability_enum" AS ENUM('OPEN', 'CLOSED', 'BUSY', 'UNAVAILABLE')`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "availability" "public"."businesses_availability_enum" NOT NULL DEFAULT 'OPEN'`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "availability_reason" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "availability_until" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "hotel_configurations" ADD CONSTRAINT "FK_377dc10a90f67c0cbe89865e5d5" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "restaurant_tables" ADD CONSTRAINT "FK_86d1f5f0e4e2658eeab325c6b52" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "restaurant_tables" DROP CONSTRAINT "FK_86d1f5f0e4e2658eeab325c6b52"`);
        await queryRunner.query(`ALTER TABLE "hotel_configurations" DROP CONSTRAINT "FK_377dc10a90f67c0cbe89865e5d5"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "availability_until"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "availability_reason"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "availability"`);
        await queryRunner.query(`DROP TYPE "public"."businesses_availability_enum"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_restaurant_tables_business_id"`);
        await queryRunner.query(`DROP INDEX "public"."UQ_restaurant_tables_qr_token"`);
        await queryRunner.query(`DROP TABLE "restaurant_tables"`);
        await queryRunner.query(`DROP TYPE "public"."restaurant_table_status_enum"`);
        await queryRunner.query(`DROP INDEX "public"."UQ_hotel_configurations_business_id"`);
        await queryRunner.query(`DROP TABLE "hotel_configurations"`);
    }

}
