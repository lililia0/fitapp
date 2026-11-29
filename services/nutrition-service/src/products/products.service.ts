import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Product } from './product.entity';

const SEED_PRODUCTS = [
  { name: 'Куриная грудка (варёная)', caloriesPer100g: 165, proteinPer100g: 31, fatPer100g: 3.6, carbsPer100g: 0, category: 'Мясо' },
  { name: 'Говядина (варёная)', caloriesPer100g: 218, proteinPer100g: 26, fatPer100g: 12, carbsPer100g: 0, category: 'Мясо' },
  { name: 'Яйцо куриное', caloriesPer100g: 155, proteinPer100g: 13, fatPer100g: 11, carbsPer100g: 1.1, category: 'Яйца' },
  { name: 'Творог 5%', caloriesPer100g: 121, proteinPer100g: 17, fatPer100g: 5, carbsPer100g: 3, category: 'Молочные' },
  { name: 'Греческий йогурт', caloriesPer100g: 97, proteinPer100g: 9, fatPer100g: 5, carbsPer100g: 4, category: 'Молочные' },
  { name: 'Молоко 2.5%', caloriesPer100g: 52, proteinPer100g: 2.8, fatPer100g: 2.5, carbsPer100g: 4.7, category: 'Молочные' },
  { name: 'Гречка (варёная)', caloriesPer100g: 92, proteinPer100g: 3.4, fatPer100g: 0.6, carbsPer100g: 20, category: 'Крупы' },
  { name: 'Рис белый (варёный)', caloriesPer100g: 130, proteinPer100g: 2.7, fatPer100g: 0.3, carbsPer100g: 28, category: 'Крупы' },
  { name: 'Овсяная крупа', caloriesPer100g: 352, proteinPer100g: 12, fatPer100g: 6, carbsPer100g: 60, category: 'Крупы' },
  { name: 'Хлеб ржаной', caloriesPer100g: 259, proteinPer100g: 6.6, fatPer100g: 1.2, carbsPer100g: 51, category: 'Хлеб' },
  { name: 'Банан', caloriesPer100g: 89, proteinPer100g: 1.1, fatPer100g: 0.3, carbsPer100g: 23, category: 'Фрукты' },
  { name: 'Яблоко', caloriesPer100g: 52, proteinPer100g: 0.3, fatPer100g: 0.2, carbsPer100g: 14, category: 'Фрукты' },
  { name: 'Апельсин', caloriesPer100g: 47, proteinPer100g: 0.9, fatPer100g: 0.1, carbsPer100g: 12, category: 'Фрукты' },
  { name: 'Огурец', caloriesPer100g: 15, proteinPer100g: 0.7, fatPer100g: 0.1, carbsPer100g: 3.6, category: 'Овощи' },
  { name: 'Помидор', caloriesPer100g: 18, proteinPer100g: 0.9, fatPer100g: 0.2, carbsPer100g: 3.9, category: 'Овощи' },
  { name: 'Картофель (варёный)', caloriesPer100g: 87, proteinPer100g: 1.9, fatPer100g: 0.1, carbsPer100g: 20, category: 'Овощи' },
  { name: 'Лосось (запечённый)', caloriesPer100g: 208, proteinPer100g: 20, fatPer100g: 13, carbsPer100g: 0, category: 'Рыба' },
  { name: 'Тунец (консерва)', caloriesPer100g: 132, proteinPer100g: 28, fatPer100g: 1, carbsPer100g: 0, category: 'Рыба' },
  { name: 'Арахисовая паста', caloriesPer100g: 588, proteinPer100g: 25, fatPer100g: 50, carbsPer100g: 20, category: 'Орехи' },
  { name: 'Миндаль', caloriesPer100g: 579, proteinPer100g: 21, fatPer100g: 50, carbsPer100g: 22, category: 'Орехи' },
  { name: 'Оливковое масло', caloriesPer100g: 884, proteinPer100g: 0, fatPer100g: 100, carbsPer100g: 0, category: 'Масла' },
  { name: 'Макароны (варёные)', caloriesPer100g: 131, proteinPer100g: 5, fatPer100g: 0.9, carbsPer100g: 25, category: 'Крупы' },
  { name: 'Чечевица (варёная)', caloriesPer100g: 116, proteinPer100g: 9, fatPer100g: 0.4, carbsPer100g: 20, category: 'Бобовые' },
  { name: 'Нут (варёный)', caloriesPer100g: 164, proteinPer100g: 9, fatPer100g: 2.6, carbsPer100g: 27, category: 'Бобовые' },
  { name: 'Шпинат', caloriesPer100g: 23, proteinPer100g: 2.9, fatPer100g: 0.4, carbsPer100g: 3.6, category: 'Овощи' },
  { name: 'Брокколи', caloriesPer100g: 34, proteinPer100g: 2.8, fatPer100g: 0.4, carbsPer100g: 7, category: 'Овощи' },
  { name: 'Протеин сывороточный', caloriesPer100g: 380, proteinPer100g: 74, fatPer100g: 6, carbsPer100g: 10, category: 'Спортпит' },
  { name: 'Кефир 1%', caloriesPer100g: 40, proteinPer100g: 3.6, fatPer100g: 1, carbsPer100g: 4, category: 'Молочные' },
  { name: 'Сыр Гауда', caloriesPer100g: 356, proteinPer100g: 25, fatPer100g: 27, carbsPer100g: 2, category: 'Молочные' },
  { name: 'Шоколад горький 70%', caloriesPer100g: 546, proteinPer100g: 5, fatPer100g: 40, carbsPer100g: 45, category: 'Сладкое' },
];

@Injectable()
export class ProductsService implements OnApplicationBootstrap {
  constructor(@InjectRepository(Product) private repo: Repository<Product>) {}

  async onApplicationBootstrap() {
    const count = await this.repo.count();
    if (count === 0) {
      await this.repo.save(SEED_PRODUCTS.map(p => this.repo.create(p)));
      console.log('Products seeded');
    }
  }

  findAll(search?: string) {
    if (search) return this.repo.find({ where: { name: ILike(`%${search}%`) } });
    return this.repo.find({ order: { category: 'ASC', name: 'ASC' } });
  }

  findOne(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  create(dto: Partial<Product>, userId: string) {
    return this.repo.save(this.repo.create({ ...dto, createdByUserId: userId }));
  }
}
