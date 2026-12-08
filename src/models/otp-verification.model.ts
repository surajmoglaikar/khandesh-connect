import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from "typeorm";

@Entity("otp_verifications")
export class OtpVerification {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid" })
  user_id!: string;

  @Column({ type: "varchar", length: 255 })
  otp_hash!: string;

  @Column({ type: "timestamp" })
  expires_at!: Date;

  @Column({ type: "int", default: 0 })
  attempts!: number;

  @Column({ type: "boolean", default: false })
  is_used!: boolean;

  @CreateDateColumn()
  created_at!: Date;
}