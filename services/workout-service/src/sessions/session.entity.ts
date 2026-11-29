import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('workout_sessions')
export class WorkoutSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ nullable: true })
  programId: string;

  @Column({ nullable: true })
  programName: string;

  @Column({ type: 'date' })
  date: string;

  @Column({ default: false })
  isCompleted: boolean;

  @Column({ nullable: true })
  durationMinutes: number;

  @Column({ nullable: true })
  notes: string;

  @Column('jsonb', { default: [] })
  exercises: {
    exerciseId: string;
    exerciseName: string;
    sets: { reps: number; weight: number; completed: boolean }[];
  }[];

  @CreateDateColumn()
  createdAt: Date;
}
