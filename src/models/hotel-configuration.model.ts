import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  Index,
} from "typeorm";

import { Business } from "../models/business.model";

@Entity("hotel_configurations")
@Index("UQ_hotel_configurations_business_id", ["businessId"], {
  unique: true,
})
export class HotelConfiguration {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "business_id" })
  businessId!: string;

  @OneToOne(() => Business, { onDelete: "CASCADE" })
  @JoinColumn({ name: "business_id" })
  business!: Business;

  @Column({ type: "varchar", length: 150, name: "display_name" })
  displayName!: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  phone!: string | null;

  @Column({ type: "varchar", length: 150, nullable: true })
  email!: string | null;

  @Column({ type: "text", nullable: true })
  address!: string | null;

  @Column({
    type: "varchar",
    length: 15,
    nullable: true,
    name: "gst_number",
  })
  gstNumber!: string | null;

  @Column({ type: "varchar", length: 3, default: "INR" })
  currency!: string;

  @Column({
    type: "varchar",
    length: 50,
    default: "Asia/Kolkata",
  })
  timezone!: string;

  @Column({
    type: "boolean",
    default: false,
    name: "tax_enabled",
  })
  taxEnabled!: boolean;

  @Column({
    type: "boolean",
    default: true,
    name: "is_active",
  })
  isActive!: boolean;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;
}
