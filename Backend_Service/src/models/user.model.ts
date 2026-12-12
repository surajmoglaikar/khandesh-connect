import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from "typeorm";
import { Notification } from "./notification.model";

@Entity("users")
export class User {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 150 })
  name!: string;

  @Column({ type: "varchar", length: 255, unique: true })
  email!: string;

  @Column({ type: "varchar", length: 255, select: false })
  password_hash!: string;

  @Column({ type: "varchar", length: 20, nullable: true, unique: true })
  phone!: string | null;

  @Column({ type: "boolean", default: false })
  is_email_verified!: boolean;

  @Column({ type: "boolean", default: false })
  is_super_admin!: boolean;

  @Column({ type: "boolean", default: true })
  is_active!: boolean;

  @Column({
    type: "varchar",
    length: 30,
    default: "BUSINESS_USER",
  })
  role!: string;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;

  @OneToMany(() => Notification, (notification) => notification.user)
  notifications!: Notification[];
}
