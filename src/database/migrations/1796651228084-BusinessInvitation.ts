import { MigrationInterface, QueryRunner } from "typeorm";

export class BusinessInvitation1796651228084 implements MigrationInterface {
    name = 'BusinessInvitation1796651228084'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "business_invitations" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "business_id" uuid NOT NULL, "email" character varying(255) NOT NULL, "role" character varying(30) NOT NULL, "invited_by" uuid NOT NULL, "token_hash" character varying(255) NOT NULL, "expires_at" TIMESTAMP NOT NULL, "accepted_at" TIMESTAMP, "revoked_at" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_523ec46ae6f2230cbd98c950cd2" UNIQUE ("token_hash"), CONSTRAINT "PK_6961c1a5c94f4c01e2eb6e4b299" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "business_invitations"`);
    }

}
