import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('user_profiles')
export class UserProfile {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  userId: string;

  @Column({ nullable: true })
  firstName: string;

  @Column({ nullable: true })
  lastName: string;

  @Column({ nullable: true })
  gender: 'male' | 'female';

  @Column({ nullable: true })
  birthDate: string;

  @Column('float', { nullable: true })
  weight: number;

  @Column('float', { nullable: true })
  height: number;

  @Column({ nullable: true })
  goal: 'loss' | 'gain' | 'maintain';

  @Column({ nullable: true, default: 'MODERATE' })
  activityLevel: string;

  @UpdateDateColumn()
  updatedAt: Date;
}
