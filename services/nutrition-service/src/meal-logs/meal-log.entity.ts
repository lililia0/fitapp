import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

@Entity('meal_logs')
export class MealLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @Column({ type: 'date' })
  date: string;

  @Column()
  mealType: MealType;

  @Column('float', { default: 0 })
  totalCalories: number;

  @Column('float', { default: 0 })
  totalProtein: number;

  @Column('float', { default: 0 })
  totalFat: number;

  @Column('float', { default: 0 })
  totalCarbs: number;

  @Column('jsonb', { default: [] })
  items: { productId: string; productName: string; grams: number; calories: number; protein: number; fat: number; carbs: number }[];

  @CreateDateColumn()
  createdAt: Date;
}
