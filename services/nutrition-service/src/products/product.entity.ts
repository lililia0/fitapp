import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column('float')
  caloriesPer100g: number;

  @Column('float')
  proteinPer100g: number;

  @Column('float')
  fatPer100g: number;

  @Column('float')
  carbsPer100g: number;

  @Column({ nullable: true })
  category: string;

  @Column({ nullable: true })
  createdByUserId: string;

  @CreateDateColumn()
  createdAt: Date;
}
