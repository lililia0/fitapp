import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Exercise } from './exercise.entity';

const SEED_EXERCISES: Array<{ name: string; muscleGroup: string; equipment: string; difficulty: 'beginner' | 'intermediate' | 'advanced'; description: string }> = [
  { name: 'Жим штанги лёжа', muscleGroup: 'Грудь', equipment: 'Штанга', difficulty: 'intermediate', description: 'Базовое упражнение на грудные мышцы' },
  { name: 'Отжимания', muscleGroup: 'Грудь', equipment: 'Собственный вес', difficulty: 'beginner', description: 'Упражнение на грудь и трицепс' },
  { name: 'Разводка гантелей лёжа', muscleGroup: 'Грудь', equipment: 'Гантели', difficulty: 'beginner', description: 'Изолирующее упражнение на грудь' },
  { name: 'Подтягивания', muscleGroup: 'Спина', equipment: 'Турник', difficulty: 'intermediate', description: 'Базовое упражнение на широчайшие' },
  { name: 'Тяга штанги в наклоне', muscleGroup: 'Спина', equipment: 'Штанга', difficulty: 'intermediate', description: 'Базовое упражнение на широчайшие и бицепс' },
  { name: 'Тяга верхнего блока', muscleGroup: 'Спина', equipment: 'Тренажёр', difficulty: 'beginner', description: 'Аналог подтягиваний на блоке' },
  { name: 'Приседания со штангой', muscleGroup: 'Ноги', equipment: 'Штанга', difficulty: 'intermediate', description: 'Базовое упражнение на квадрицепсы' },
  { name: 'Жим ногами', muscleGroup: 'Ноги', equipment: 'Тренажёр', difficulty: 'beginner', description: 'Изолирующее упражнение на квадрицепсы' },
  { name: 'Выпады', muscleGroup: 'Ноги', equipment: 'Гантели', difficulty: 'beginner', description: 'Упражнение на квадрицепсы и ягодицы' },
  { name: 'Становая тяга', muscleGroup: 'Спина/Ноги', equipment: 'Штанга', difficulty: 'advanced', description: 'Базовое многосуставное упражнение' },
  { name: 'Жим штанги стоя', muscleGroup: 'Плечи', equipment: 'Штанга', difficulty: 'intermediate', description: 'Базовое упражнение на дельтовидные' },
  { name: 'Разводка гантелей в стороны', muscleGroup: 'Плечи', equipment: 'Гантели', difficulty: 'beginner', description: 'Изолирующее упражнение на средние дельты' },
  { name: 'Подъём гантелей на бицепс', muscleGroup: 'Бицепс', equipment: 'Гантели', difficulty: 'beginner', description: 'Изолирующее упражнение на бицепс' },
  { name: 'Французский жим', muscleGroup: 'Трицепс', equipment: 'Штанга', difficulty: 'beginner', description: 'Изолирующее упражнение на трицепс' },
  { name: 'Разгибания рук на блоке', muscleGroup: 'Трицепс', equipment: 'Тренажёр', difficulty: 'beginner', description: 'Изолирующее упражнение на трицепс' },
  { name: 'Планка', muscleGroup: 'Пресс', equipment: 'Собственный вес', difficulty: 'beginner', description: 'Статическое упражнение на кор' },
  { name: 'Скручивания', muscleGroup: 'Пресс', equipment: 'Собственный вес', difficulty: 'beginner', description: 'Упражнение на прямую мышцу живота' },
  { name: 'Подъём ног в висе', muscleGroup: 'Пресс', equipment: 'Турник', difficulty: 'intermediate', description: 'Упражнение на нижний пресс' },
  { name: 'Икры стоя', muscleGroup: 'Икры', equipment: 'Собственный вес', difficulty: 'beginner', description: 'Упражнение на икроножные мышцы' },
  { name: 'Гиперэкстензия', muscleGroup: 'Поясница', equipment: 'Тренажёр', difficulty: 'beginner', description: 'Упражнение на разгибатели спины' },
];

@Injectable()
export class ExercisesService implements OnApplicationBootstrap {
  constructor(@InjectRepository(Exercise) private repo: Repository<Exercise>) {}

  async onApplicationBootstrap() {
    const count = await this.repo.count();
    if (count === 0) {
      await this.repo.save(SEED_EXERCISES.map(e => this.repo.create(e)));
      console.log('Exercises seeded');
    }
  }

  findAll(muscleGroup?: string) {
    if (muscleGroup) return this.repo.find({ where: { muscleGroup } });
    return this.repo.find({ order: { muscleGroup: 'ASC', name: 'ASC' } });
  }

  findOne(id: string) {
    return this.repo.findOne({ where: { id } });
  }
}
