import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from "typeorm";

import { User } from "../models/user";
import { Business } from "../models/business";

export enum BusinessRole {
  OWNER = "OWNER",
  MANAGER = "MANAGER",
  STAFF = "STAFF",
}

@Entity("business_memberships")
@Unique(["business_id", "user_id"])
export class BusinessMembership {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid" })
  business_id!: string;

  @Column({ type: "uuid" })
  user_id!: string;

  @Column({
    type: "enum",
    enum: BusinessRole,
    default: BusinessRole.STAFF,
  })
  role!: BusinessRole;

  @Column({ type: "boolean", default: true })
  is_active!: boolean;

  @ManyToOne(() => User)
  @JoinColumn({ name: "user_id" })
  user!: User;

  @ManyToOne(() => Business)
  @JoinColumn({ name: "business_id" })
  business!: Business;

  @CreateDateColumn()
  created_at!: Date;
}