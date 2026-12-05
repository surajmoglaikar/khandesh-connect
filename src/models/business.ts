import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";

export enum BusinessStatus {
  PENDING = "PENDING",
  APPROVED = "APPROVED",
  REJECTED = "REJECTED",
  SUSPENDED = "SUSPENDED",
}

@Entity("businesses")
export class Business {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 150 })
  name!: string;

  @Column({ type: "varchar", length: 180, unique: true })
  slug!: string;

  @Column({ type: "varchar", length: 50 })
  type!: string;

  @Column({
    type: "enum",
    enum: BusinessStatus,
    default: BusinessStatus.PENDING,
  })
  status!: BusinessStatus;

  @Column({ type: "uuid", nullable: true })
  approved_by!: string | null;

  @Column({ type: "timestamp", nullable: true })
  approved_at!: Date | null;

  @CreateDateColumn()
  created_at!: Date;

  @UpdateDateColumn()
  updated_at!: Date;
}