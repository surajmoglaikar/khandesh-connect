import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Unique,
  Index,
} from "typeorm";

import { Permission } from "./permission.model";
import { Role } from "./user-role.model";

@Entity("role_permissions")
@Unique("UQ_role_permissions_role_permission", ["role_id", "permission_id"])
@Index("IDX_role_permissions_permission_id", ["permission_id"])
export class RolePermission {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid" })
  role_id!: string;

  @ManyToOne(() => Role, (role) => role.rolePermissions, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "role_id" })
  role!: Role;

  @Column({ type: "uuid" })
  permission_id!: string;

  @ManyToOne(() => Permission, (permission) => permission.rolePermissions, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "permission_id" })
  permission!: Permission;

  @CreateDateColumn({ type: "timestamptz" })
  created_at!: Date;
}
