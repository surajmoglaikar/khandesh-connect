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

import { Business } from "./business.model";

@Entity("business_operating_hours")
@Index(["business_id", "day_of_week"])
export class BusinessOperatingHours {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid" })
  business_id!: string;

  @ManyToOne(() => Business, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "business_id" })
  business!: Business;

  @Column({ type: "smallint" })
  day_of_week!: number;

  @Column({ type: "varchar", length: 50, nullable: true })
  shift_name!: string | null;

  @Column({ type: "time", nullable: true })
  opening_time!: string | null;

  @Column({ type: "time", nullable: true })
  closing_time!: string | null;

  @Column({ type: "boolean", default: false })
  is_closed!: boolean;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}
