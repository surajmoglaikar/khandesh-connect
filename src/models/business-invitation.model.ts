import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from "typeorm";

import { BusinessRole } from "./business-membership.model";

@Entity("business_invitations")
@Index("idx_business_invitation_business_email", ["business_id", "email"])
export class BusinessInvitation {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid" })
  business_id!: string;

  @Column({ type: "varchar", length: 255 })
  email!: string;

  @Column({
    type: "enum",
    enum: BusinessRole,
  })
  role!: BusinessRole;

  @Column({ type: "uuid" })
  invited_by!: string;

  @Column({ type: "varchar", length: 64, unique: true })
  token_hash!: string;

  @Column({ type: "timestamptz" })
  expires_at!: Date;

  @Column({ type: "timestamptz", nullable: true })
  accepted_at!: Date | null;

  @Column({ type: "timestamptz", nullable: true })
  revoked_at!: Date | null;

  @CreateDateColumn({ type: "timestamptz" })
  created_at!: Date;
}
