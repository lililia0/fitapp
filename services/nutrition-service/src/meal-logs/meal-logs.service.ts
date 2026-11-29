import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MealLog } from './meal-log.entity';

@Injectable()
export class MealLogsService {
  constructor(@InjectRepository(MealLog) private repo: Repository<MealLog>) {}

  findByDate(userId: string, date: string) {
    return this.repo.find({ where: { userId, date }, order: { createdAt: 'ASC' } });
  }

  async addItem(userId: string, dto: {
    date: string;
    mealType: any;
    productId: string;
    productName: string;
    grams: number;
    caloriesPer100g: number;
    proteinPer100g: number;
    fatPer100g: number;
    carbsPer100g: number;
  }) {
    let log = await this.repo.findOne({ where: { userId, date: dto.date, mealType: dto.mealType } });
    if (!log) {
      log = this.repo.create({ userId, date: dto.date, mealType: dto.mealType, items: [] });
    }

    const factor = dto.grams / 100;
    const item = {
      productId: dto.productId,
      productName: dto.productName,
      grams: dto.grams,
      calories: Math.round(dto.caloriesPer100g * factor),
      protein: Math.round(dto.proteinPer100g * factor * 10) / 10,
      fat: Math.round(dto.fatPer100g * factor * 10) / 10,
      carbs: Math.round(dto.carbsPer100g * factor * 10) / 10,
    };

    log.items = [...log.items, item];
    log.totalCalories = log.items.reduce((s, i) => s + i.calories, 0);
    log.totalProtein = log.items.reduce((s, i) => s + i.protein, 0);
    log.totalFat = log.items.reduce((s, i) => s + i.fat, 0);
    log.totalCarbs = log.items.reduce((s, i) => s + i.carbs, 0);

    return this.repo.save(log);
  }

  async removeItem(userId: string, logId: string, itemIndex: number) {
    const log = await this.repo.findOne({ where: { id: logId, userId } });
    if (!log) return null;
    log.items = log.items.filter((_, i) => i !== itemIndex);
    log.totalCalories = log.items.reduce((s, i) => s + i.calories, 0);
    log.totalProtein = log.items.reduce((s, i) => s + i.protein, 0);
    log.totalFat = log.items.reduce((s, i) => s + i.fat, 0);
    log.totalCarbs = log.items.reduce((s, i) => s + i.carbs, 0);
    return this.repo.save(log);
  }

  async getDailySummary(userId: string, date: string) {
    const logs = await this.findByDate(userId, date);
    return {
      date,
      totalCalories: logs.reduce((s, l) => s + l.totalCalories, 0),
      totalProtein: logs.reduce((s, l) => s + l.totalProtein, 0),
      totalFat: logs.reduce((s, l) => s + l.totalFat, 0),
      totalCarbs: logs.reduce((s, l) => s + l.totalCarbs, 0),
      meals: logs,
    };
  }
}
