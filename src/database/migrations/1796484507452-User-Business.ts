import { MigrationInterface, QueryRunner } from "typeorm";

export class UserBusiness1796484507452 implements MigrationInterface {
    name = 'UserBusiness1796484507452'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "business_memberships" DROP CONSTRAINT "fk_membership_business"`);
        await queryRunner.query(`ALTER TABLE "business_memberships" DROP CONSTRAINT "fk_membership_user"`);
        await queryRunner.query(`DROP INDEX "public"."idx_businesses_city_status"`);
        await queryRunner.query(`DROP INDEX "public"."idx_memberships_user"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP CONSTRAINT "businesses_type_check"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP CONSTRAINT "businesses_status_check"`);
        await queryRunner.query(`ALTER TABLE "business_memberships" DROP CONSTRAINT "membership_role_check"`);
        await queryRunner.query(`ALTER TABLE "business_memberships" DROP CONSTRAINT "uq_business_user"`);
        await queryRunner.query(`CREATE TABLE "otp_verifications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "otp_hash" character varying(255) NOT NULL, "expires_at" TIMESTAMP NOT NULL, "attempts" integer NOT NULL DEFAULT '0', "is_used" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_91d17e75ac3182dba6701869b39" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "refresh_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "token_hash" character varying(255) NOT NULL, "expires_at" TIMESTAMP NOT NULL, "revoked_at" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_7d8bee0204106019488c4c50ffa" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "full_name"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "business_type"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "description"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "phone"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "email"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "address"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "city"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "state"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "name" character varying(150) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" ADD "is_email_verified" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "users" ADD "is_super_admin" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "type" character varying(50) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "approved_by" uuid`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "approved_at" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "business_memberships" ADD "is_active" boolean NOT NULL DEFAULT true`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "users_email_key"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "email"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "email" character varying(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email")`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "password_hash"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "password_hash" character varying(255) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "phone" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "status"`);
        await queryRunner.query(`CREATE TYPE "public"."businesses_status_enum" AS ENUM('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED')`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "status" "public"."businesses_status_enum" NOT NULL DEFAULT 'PENDING'`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "business_memberships" DROP COLUMN "role"`);
        await queryRunner.query(`CREATE TYPE "public"."business_memberships_role_enum" AS ENUM('OWNER', 'MANAGER', 'STAFF')`);
        await queryRunner.query(`ALTER TABLE "business_memberships" ADD "role" "public"."business_memberships_role_enum" NOT NULL DEFAULT 'STAFF'`);
        await queryRunner.query(`ALTER TABLE "business_memberships" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "business_memberships" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "business_memberships" ADD CONSTRAINT "UQ_2ec57e95d3c84ce5547f0bd2d69" UNIQUE ("business_id", "user_id")`);
        await queryRunner.query(`ALTER TABLE "business_memberships" ADD CONSTRAINT "FK_084ba14a564f50700a6bba294c4" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "business_memberships" ADD CONSTRAINT "FK_4e40cad67e52269e5d14db61a74" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "business_memberships" DROP CONSTRAINT "FK_4e40cad67e52269e5d14db61a74"`);
        await queryRunner.query(`ALTER TABLE "business_memberships" DROP CONSTRAINT "FK_084ba14a564f50700a6bba294c4"`);
        await queryRunner.query(`ALTER TABLE "business_memberships" DROP CONSTRAINT "UQ_2ec57e95d3c84ce5547f0bd2d69"`);
        await queryRunner.query(`ALTER TABLE "business_memberships" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "business_memberships" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "business_memberships" DROP COLUMN "role"`);
        await queryRunner.query(`DROP TYPE "public"."business_memberships_role_enum"`);
        await queryRunner.query(`ALTER TABLE "business_memberships" ADD "role" character varying(30) NOT NULL DEFAULT 'owner'`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "status"`);
        await queryRunner.query(`DROP TYPE "public"."businesses_status_enum"`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "status" character varying(30) NOT NULL DEFAULT 'pending'`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "updated_at"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "created_at"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "phone" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "password_hash"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "password_hash" text`);
        await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "email"`);
        await queryRunner.query(`ALTER TABLE "users" ADD "email" character varying(150)`);
        await queryRunner.query(`ALTER TABLE "users" ADD CONSTRAINT "users_email_key" UNIQUE ("email")`);
        await queryRunner.query(`ALTER TABLE "business_memberships" DROP COLUMN "is_active"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "approved_at"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "approved_by"`);
        await queryRunner.query(`ALTER TABLE "businesses" DROP COLUMN "type"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "is_super_admin"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "is_email_verified"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "name"`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "state" character varying(100) NOT NULL DEFAULT 'Maharashtra'`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "city" character varying(100) NOT NULL DEFAULT 'Dhule'`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "address" text`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "email" character varying(150)`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "phone" character varying(20)`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "description" text`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD "business_type" character varying(50) NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" ADD "full_name" character varying(150) NOT NULL`);
        await queryRunner.query(`DROP TABLE "refresh_tokens"`);
        await queryRunner.query(`DROP TABLE "otp_verifications"`);
        await queryRunner.query(`ALTER TABLE "business_memberships" ADD CONSTRAINT "uq_business_user" UNIQUE ("business_id", "user_id")`);
        await queryRunner.query(`ALTER TABLE "business_memberships" ADD CONSTRAINT "membership_role_check" CHECK (((role)::text = ANY ((ARRAY['owner'::character varying, 'manager'::character varying, 'staff'::character varying, 'waiter'::character varying, 'cashier'::character varying])::text[])))`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD CONSTRAINT "businesses_status_check" CHECK (((status)::text = ANY ((ARRAY['pending'::character varying, 'approved'::character varying, 'rejected'::character varying, 'suspended'::character varying])::text[])))`);
        await queryRunner.query(`ALTER TABLE "businesses" ADD CONSTRAINT "businesses_type_check" CHECK (((business_type)::text = ANY ((ARRAY['hotel'::character varying, 'restaurant'::character varying, 'bar'::character varying, 'cafe'::character varying, 'retail'::character varying, 'salon'::character varying, 'gym'::character varying, 'event_hall'::character varying, 'travel'::character varying, 'other'::character varying])::text[])))`);
        await queryRunner.query(`CREATE INDEX "idx_memberships_user" ON "business_memberships" ("user_id") `);
        await queryRunner.query(`CREATE INDEX "idx_businesses_city_status" ON "businesses" ("city", "status") `);
        await queryRunner.query(`ALTER TABLE "business_memberships" ADD CONSTRAINT "fk_membership_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "business_memberships" ADD CONSTRAINT "fk_membership_business" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

}
