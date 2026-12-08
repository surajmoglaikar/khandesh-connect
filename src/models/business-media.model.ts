import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from "typeorm";

import { Business } from "./business.model";

export enum BusinessMediaType {
  LOGO = "LOGO",
  GALLERY = "GALLERY",
}

@Entity("business_media")
@Index(["business_id", "type"])
export class BusinessMedia {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid" })
  business_id!: string;

  @ManyToOne(() => Business, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "business_id" })
  business!: Business;

  @Column({
    type: "enum",
    enum: BusinessMediaType,
  })
  type!: BusinessMediaType;

  @Column({ type: "varchar", length: 500 })
  url!: string;

  @Column({ type: "varchar", length: 255, unique: true })
  public_id!: string;

  @Column({ type: "varchar", length: 100 })
  format!: string;

  @Column({ type: "integer" })
  size!: number;

  @Column({ type: "integer", nullable: true })
  width!: number | null;

  @Column({ type: "integer", nullable: true })
  height!: number | null;

  @CreateDateColumn()
  created_at!: Date;
}
