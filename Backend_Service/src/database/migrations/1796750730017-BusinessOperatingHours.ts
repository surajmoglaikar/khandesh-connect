import { MigrationInterface, QueryRunner } from "typeorm";

export class BusinessOperatingHours1796750730017 implements MigrationInterface {
    name = 'BusinessOperatingHours1796750730017'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "business_operating_hours" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "business_id" uuid NOT NULL, "day_of_week" smallint NOT NULL, "shift_name" character varying(50), "opening_time" TIME, "closing_time" TIME, "is_closed" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_976ed30ed1ae5fc6e64fdea2a92" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_199466711dafd9176f6730ae19" ON "business_operating_hours" ("business_id", "day_of_week") `);
        await queryRunner.query(`ALTER TABLE "business_operating_hours" ADD CONSTRAINT "FK_0eddde900ce87980c1355841a37" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "business_operating_hours" DROP CONSTRAINT "FK_0eddde900ce87980c1355841a37"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_199466711dafd9176f6730ae19"`);
        await queryRunner.query(`DROP TABLE "business_operating_hours"`);
    }

}
