import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRoleToUsers1796557051926 implements MigrationInterface {
    name = 'AddRoleToUsers1796557051926'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "role" character varying(30) NOT NULL DEFAULT 'BUSINESS_USER'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "role"`);
    }

}
