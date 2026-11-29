import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('exercises')
export class Exercise {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  muscleGroup: string;

  @Column({ nullable: true })
  equipment: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  videoUrl: string;

  @Column({ default: 'beginner' })
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}
