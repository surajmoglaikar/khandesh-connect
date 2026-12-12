
import { MigrationInterface, QueryRunner } from "typeorm";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";

export class CreateInitialSuperAdmin1796557051927
    implements MigrationInterface {
    name = "CreateInitialSuperAdmin1796557051927"
    
    public async up(queryRunner: QueryRunner): Promise<void> {

        // Ensure only one Super Admin can exist
        await queryRunner.query(`
            CREATE UNIQUE INDEX IF NOT EXISTS
            "UQ_users_single_super_admin"
            ON "users" ("role")
            WHERE "role" = 'SUPER_ADMIN';
        `);

        const name = process.env.SUPER_ADMIN_NAME;
        const email = process.env.SUPER_ADMIN_EMAIL;
        const password = process.env.SUPER_ADMIN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error("Super Admin environment variables are missing");
        }

        if (Buffer.byteLength(password, "utf8") > 72) {
            throw new Error("Super Admin password exceeds bcrypt's 72-byte limit");
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const adminId = randomUUID();

        await queryRunner.query(
            `
            INSERT INTO "users" (
                "id",
                "name",
                "email",
                "role",
                "password_hash",
                "is_active",
                "is_email_verified",
                "is_super_admin",
                "created_at",
                "updated_at"
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
            ON CONFLICT ("email") DO NOTHING;
            `,
            [
                adminId,
                name,
                email.toLowerCase().trim(),
                "SUPER_ADMIN",
                passwordHash,
                true,
                true,
                true
            ]
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {

        await queryRunner.query(`
            DELETE FROM "users"
            WHERE "email" = $1
            AND "role" = 'SUPER_ADMIN';
        `, [process.env.SUPER_ADMIN_EMAIL?.toLowerCase().trim()]);

        await queryRunner.query(`
            DROP INDEX IF EXISTS "UQ_users_single_super_admin";
        `);
    }
}
