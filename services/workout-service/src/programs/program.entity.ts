import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('workout_programs')
export class WorkoutProgram {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  goal: string;

  @Column({ nullable: true })
  daysPerWeek: number;

  @Column({ nullable: true })
  durationWeeks: number;

  @Column({ default: true })
  isActive: boolean;

  @Column('jsonb', { default: [] })
  days: {
    dayNumber: number;
    name: string;
    exercises: {
      exerciseId: string;
      exerciseName: string;
      sets: number;
      reps: string;
      restSeconds: number;
    }[];
  }[];

  @CreateDateColumn()
  createdAt: Date;
}
