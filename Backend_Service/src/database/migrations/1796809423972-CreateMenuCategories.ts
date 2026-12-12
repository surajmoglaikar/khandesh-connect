import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateMenuCategories1796809423972 implements MigrationInterface {
    name = 'CreateMenuCategories1796809423972'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."menu_category_type_enum" AS ENUM('VEG', 'NON_VEG', 'DRINKS', 'OTHER')`);
        await queryRunner.query(`CREATE TABLE "menu_categories" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "business_id" uuid NOT NULL, "name" character varying(100) NOT NULL, "description" character varying(500), "categoryType" "public"."menu_category_type_enum" NOT NULL DEFAULT 'OTHER', "display_order" integer NOT NULL DEFAULT '0', "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_menu_categories_business_name" UNIQUE ("business_id", "name"), CONSTRAINT "PK_124ae987900336f983881cb04e6" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_menu_categories_business_active_order" ON "menu_categories" ("business_id", "is_active", "display_order") `);
        await queryRunner.query(`CREATE INDEX "IDX_menu_categories_business_id" ON "menu_categories" ("business_id") `);
        await queryRunner.query(`ALTER TABLE "menu_categories" ADD CONSTRAINT "FK_b0bf723d27d167db8f829082b9d" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "menu_categories" DROP CONSTRAINT "FK_b0bf723d27d167db8f829082b9d"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_menu_categories_business_id"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_menu_categories_business_active_order"`);
        await queryRunner.query(`DROP TABLE "menu_categories"`);
        await queryRunner.query(`DROP TYPE "public"."menu_category_type_enum"`);
    }

}
