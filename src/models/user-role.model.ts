import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from "typeorm";

import { Business } from "./business.model";
import { RolePermission } from "./role-permission.model";

@Entity("roles")
@Index("IDX_roles_business_id", ["business_id"])
export class Role {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  // NULL means system-level role.
  // Non-NULL means business-specific custom role.
  @Column({
    type: "uuid",
    nullable: true,
  })
  business_id!: string | null;

  @ManyToOne(() => Business, {
    nullable: true,
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "business_id" })
  business!: Business | null;

  @Column({
    type: "varchar",
    length: 100,
  })
  name!: string;

  // Examples: OWNER, MANAGER, STAFF, custom role codes.
  // Globally unique to simplify role identification.
  @Column({
    type: "varchar",
    length: 150,
    unique: true,
  })
  code!: string;

  @Column({
    type: "boolean",
    default: false,
  })
  is_system!: boolean;

  @Column({
    type: "boolean",
    default: true,
  })
  is_active!: boolean;

  @OneToMany(
    () => RolePermission,
    (rolePermission) => rolePermission.role
  )
  rolePermissions!: RolePermission[];

  @CreateDateColumn({ type: "timestamptz" })
  created_at!: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updated_at!: Date;
}
