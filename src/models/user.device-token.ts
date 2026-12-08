import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from "typeorm";

import { User } from "../models/user.model";

export type DevicePlatform = "web" | "android" | "ios";

@Entity("device_tokens")
@Index(["token"], { unique: true })
@Index(["userId"])
export class DeviceToken {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid" })
  userId!: string;

  @ManyToOne(() => User, { onDelete: "CASCADE" })
  @JoinColumn({ name: "userId", referencedColumnName: "id" })
  user!: User;

  @Column({ type: "text" })
  token!: string;

  @Column({ type: "varchar", length: 20 })
  platform!: DevicePlatform;

  @Column({ type: "varchar", length: 255, nullable: true })
  deviceId!: string | null;

  @Column({ type: "boolean", default: true })
  isActive!: boolean;

  @Column({ type: "timestamp with time zone", nullable: true })
  lastSeenAt!: Date | null;

  @CreateDateColumn({ type: "timestamp with time zone" })
  createdAt!: Date;

  @UpdateDateColumn({ type: "timestamp with time zone" })
  updatedAt!: Date;
}
