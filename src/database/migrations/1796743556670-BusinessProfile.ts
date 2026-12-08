import { MigrationInterface, QueryRunner } from "typeorm";

export class BusinessProfile1796743556670 implements MigrationInterface {
    name = 'BusinessProfile1796743556670'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "business_profiles" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "description" text, "contact_email" character varying(180), "contact_phone" character varying(20), "website" character varying(255), "address_line1" character varying(255), "address_line2" character varying(255), "landmark" character varying(150), "city" character varying(100), "district" character varying(100), "state" character varying(100), "country" character varying(100) NOT NULL DEFAULT 'India', "postal_code" character varying(10), "logo_url" character varying(500), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "business_id" uuid, CONSTRAINT "REL_3d5311aa214e5b6034286d09b4" UNIQUE ("business_id"), CONSTRAINT "PK_29525485b1db8e87caf6a5ef042" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "business_profiles" ADD CONSTRAINT "FK_3d5311aa214e5b6034286d09b41" FOREIGN KEY ("business_id") REFERENCES "businesses"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "business_profiles" DROP CONSTRAINT "FK_3d5311aa214e5b6034286d09b41"`);
        await queryRunner.query(`DROP TABLE "business_profiles"`);
    }

}
