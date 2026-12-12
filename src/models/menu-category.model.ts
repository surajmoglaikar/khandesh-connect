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

export enum MenuCategoryType {
  VEG = "VEG",
  NON_VEG = "NON_VEG",
  DRINKS = "DRINKS",
  OTHER = "OTHER",
}

@Entity("menu_categories")
@Unique("UQ_menu_categories_business_name", [
  "businessId",
  "name",
])
@Index("IDX_menu_categories_business_id", ["businessId"])
@Index(
  "IDX_menu_categories_business_active_order",
  ["businessId", "isActive", "displayOrder"]
)
export class MenuCategory {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({
    type: "uuid",
    name: "business_id",
  })
  businessId!: string;

  @ManyToOne(() => Business, { onDelete: "CASCADE" })
  @JoinColumn({ name: "business_id" })
  business!: Business;

  @Column({
    type: "varchar",
    length: 100,
  })
  name!: string;

  @Column({
    type: "varchar",
    length: 500,
    nullable: true,
  })
  description!: string | null;

  @Column({
    type: "enum",
    enum: MenuCategoryType,
    enumName: "menu_category_type_enum",
    default: MenuCategoryType.OTHER,
  })
  categoryType!: MenuCategoryType;

  @Column({
    type: "integer",
    default: 0,
    name: "display_order",
  })
  displayOrder!: number;

  @Column({
    type: "boolean",
    default: true,
    name: "is_active",
  })
  isActive!: boolean;

  @CreateDateColumn({
    name: "created_at",
  })
  createdAt!: Date;

  @UpdateDateColumn({
    name: "updated_at",
  })
  updatedAt!: Date;
}
