import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from "typeorm";

import { RolePermission } from "./role-permission.model";

@Entity("permissions")
export class Permission {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  // Example: customers.create
  @Column({
    type: "varchar",
    length: 150,
    unique: true,
  })
  key!: string;

  @Column({
    type: "varchar",
    length: 255,
  })
  description!: string;

  @Column({
    type: "boolean",
    default: true,
  })
  is_active!: boolean;

  @OneToMany(
    () => RolePermission,
    (rolePermission) => rolePermission.permission,
  )
  rolePermissions!: RolePermission[];

  @CreateDateColumn({ type: "timestamptz" })
  created_at!: Date;

  @UpdateDateColumn({ type: "timestamptz" })
  updated_at!: Date;
}
