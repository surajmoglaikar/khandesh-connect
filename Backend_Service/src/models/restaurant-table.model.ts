import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from "typeorm";

import { Business } from "../models/business.model";

export enum RestaurantTableStatus {
  AVAILABLE = "AVAILABLE",
  OCCUPIED = "OCCUPIED",
  RESERVED = "RESERVED",
  INACTIVE = "INACTIVE",
}

@Entity("restaurant_tables")
@Unique("UQ_restaurant_tables_business_table_number", [
  "businessId",
  "tableNumber",
])
@Index("IDX_restaurant_tables_business_id", ["businessId"])
@Index("UQ_restaurant_tables_qr_token", ["qrToken"], {
  unique: true,
})
export class RestaurantTable {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid", name: "business_id" })
  businessId!: string;

  @ManyToOne(() => Business, { onDelete: "CASCADE" })
  @JoinColumn({ name: "business_id" })
  business!: Business;

  @Column({
    type: "varchar",
    length: 30,
    name: "table_number",
  })
  tableNumber!: string;

  @Column({
    type: "varchar",
    length: 100,
    nullable: true,
    name: "table_name",
  })
  tableName!: string | null;

  @Column({ type: "int", default: 4 })
  capacity!: number;

  @Column({
    type: "varchar",
    length: 100,
    nullable: true,
  })
  section!: string | null;

  @Column({
    type: "enum",
    enum: RestaurantTableStatus,
    enumName: "restaurant_table_status_enum",
    default: RestaurantTableStatus.AVAILABLE,
  })
  status!: RestaurantTableStatus;

  @Column({
    type: "uuid",
    unique: true,
    name: "qr_token",
  })
  qrToken!: string;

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
