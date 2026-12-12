import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Unique,
} from "typeorm";

import { User } from "./user.model";
import { Business } from "./business.model";
import { Role } from "./user-role.model";

@Entity("business_memberships")
@Unique(["business_id", "user_id"])
export class BusinessMembership {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid" })
  business_id!: string;

  @Column({ type: "uuid" })
  user_id!: string;

  @Column({ name: "role_id", type: "uuid" })
  roleId!: string;

  @ManyToOne(() => Role, {
    nullable: false,
  })
  @JoinColumn({ name: "role_id" })
  assignedRole!: Role;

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
