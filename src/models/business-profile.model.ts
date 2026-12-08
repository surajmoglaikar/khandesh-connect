import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

import { Business } from "./business.model";

@Entity("business_profiles")
export class BusinessProfile {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @OneToOne(() => Business, (business) => business.profile, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "business_id" })
  business!: Business;

  @Column({ type: "text", nullable: true })
  description!: string | null;

  @Column({ type: "varchar", length: 180, nullable: true })
  contact_email!: string | null;

  @Column({ type: "varchar", length: 20, nullable: true })
  contact_phone!: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  website!: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  address_line1!: string | null;

  @Column({ type: "varchar", length: 255, nullable: true })
  address_line2!: string | null;

  @Column({ type: "varchar", length: 150, nullable: true })
  landmark!: string | null;

  @Column({ type: "varchar", length: 100, nullable: true })
  city!: string | null;

  @Column({ type: "varchar", length: 100, nullable: true })
  district!: string | null;

  @Column({ type: "varchar", length: 100, nullable: true })
  state!: string | null;

  @Column({ type: "varchar", length: 100, default: "India" })
  country!: string;

  @Column({ type: "varchar", length: 10, nullable: true })
  postal_code!: string | null;

  @Column({ type: "varchar", length: 500, nullable: true })
  logo_url!: string | null;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}
