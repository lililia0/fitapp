import { Injectable, NotFoundException, OnApplicationBootstrap } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkoutProgram } from './program.entity';

const SEED_PROGRAMS = [
  {
    userId: 'system',
    name: 'Программа для начинающих',
    goal: 'Общая физическая подготовка',
    daysPerWeek: 3,
    durationWeeks: 8,
    days: [
      {
        dayNumber: 1, name: 'День А — Верх',
        exercises: [
          { exerciseName: 'Отжимания', sets: 3, reps: '10-12', restSeconds: 60 },
          { exerciseName: 'Тяга верхнего блока', sets: 3, reps: '10-12', restSeconds: 60 },
          { exerciseName: 'Жим штанги стоя', sets: 3, reps: '10', restSeconds: 60 },
          { exerciseName: 'Планка', sets: 3, reps: '30с', restSeconds: 45 },
        ],
      },
      {
        dayNumber: 2, name: 'День Б — Низ',
        exercises: [
          { exerciseName: 'Приседания со штангой', sets: 3, reps: '12', restSeconds: 90 },
          { exerciseName: 'Выпады', sets: 3, reps: '10 каждая', restSeconds: 60 },
          { exerciseName: 'Жим ногами', sets: 3, reps: '15', restSeconds: 60 },
          { exerciseName: 'Икры стоя', sets: 4, reps: '15', restSeconds: 45 },
        ],
      },
      {
        dayNumber: 3, name: 'День В — Полное тело',
        exercises: [
          { exerciseName: 'Становая тяга', sets: 3, reps: '8', restSeconds: 120 },
          { exerciseName: 'Разводка гантелей лёжа', sets: 3, reps: '12', restSeconds: 60 },
          { exerciseName: 'Подъём гантелей на бицепс', sets: 3, reps: '12', restSeconds: 45 },
          { exerciseName: 'Скручивания', sets: 3, reps: '15', restSeconds: 45 },
        ],
      },
    ],
  },
  {
    userId: 'system',
    name: 'Набор мышечной массы',
    goal: 'Набор массы',
    daysPerWeek: 4,
    durationWeeks: 12,
    days: [
      {
        dayNumber: 1, name: 'Грудь + Трицепс',
        exercises: [
          { exerciseName: 'Жим штанги лёжа', sets: 4, reps: '6-8', restSeconds: 120 },
          { exerciseName: 'Разводка гантелей лёжа', sets: 3, reps: '10-12', restSeconds: 90 },
          { exerciseName: 'Французский жим', sets: 3, reps: '10', restSeconds: 75 },
          { exerciseName: 'Разгибания рук на блоке', sets: 3, reps: '12', restSeconds: 60 },
        ],
      },
      {
        dayNumber: 2, name: 'Спина + Бицепс',
        exercises: [
          { exerciseName: 'Подтягивания', sets: 4, reps: '6-8', restSeconds: 120 },
          { exerciseName: 'Тяга штанги в наклоне', sets: 4, reps: '8', restSeconds: 90 },
          { exerciseName: 'Тяга верхнего блока', sets: 3, reps: '10', restSeconds: 75 },
          { exerciseName: 'Подъём гантелей на бицепс', sets: 3, reps: '10', restSeconds: 60 },
        ],
      },
      {
        dayNumber: 3, name: 'Ноги',
        exercises: [
          { exerciseName: 'Приседания со штангой', sets: 4, reps: '6-8', restSeconds: 120 },
          { exerciseName: 'Жим ногами', sets: 3, reps: '12', restSeconds: 90 },
          { exerciseName: 'Выпады', sets: 3, reps: '10 каждая', restSeconds: 75 },
          { exerciseName: 'Икры стоя', sets: 4, reps: '15', restSeconds: 45 },
        ],
      },
      {
        dayNumber: 4, name: 'Плечи + Пресс',
        exercises: [
          { exerciseName: 'Жим штанги стоя', sets: 4, reps: '8', restSeconds: 90 },
          { exerciseName: 'Разводка гантелей в стороны', sets: 3, reps: '12', restSeconds: 60 },
          { exerciseName: 'Планка', sets: 3, reps: '60с', restSeconds: 60 },
          { exerciseName: 'Подъём ног в висе', sets: 3, reps: '12', restSeconds: 60 },
        ],
      },
    ],
  },
  {
    userId: 'system',
    name: 'Снижение веса',
    goal: 'Похудение',
    daysPerWeek: 5,
    durationWeeks: 10,
    days: [
      {
        dayNumber: 1, name: 'Круговая А',
        exercises: [
          { exerciseName: 'Отжимания', sets: 4, reps: '15', restSeconds: 30 },
          { exerciseName: 'Приседания со штангой', sets: 4, reps: '15', restSeconds: 30 },
          { exerciseName: 'Планка', sets: 4, reps: '45с', restSeconds: 30 },
          { exerciseName: 'Выпады', sets: 4, reps: '12 каждая', restSeconds: 30 },
        ],
      },
      {
        dayNumber: 2, name: 'Круговая Б',
        exercises: [
          { exerciseName: 'Жим ногами', sets: 4, reps: '20', restSeconds: 30 },
          { exerciseName: 'Тяга верхнего блока', sets: 4, reps: '15', restSeconds: 30 },
          { exerciseName: 'Скручивания', sets: 4, reps: '20', restSeconds: 30 },
          { exerciseName: 'Гиперэкстензия', sets: 3, reps: '15', restSeconds: 30 },
        ],
      },
    ],
  },
];

@Injectable()
export class ProgramsService implements OnApplicationBootstrap {
  constructor(@InjectRepository(WorkoutProgram) private repo: Repository<WorkoutProgram>) {}

  async onApplicationBootstrap() {
    const count = await this.repo.count({ where: { userId: 'system' } });
    if (count === 0) {
      await this.repo.save(SEED_PROGRAMS.map(p => this.repo.create(p)));
      console.log('Programs seeded');
    }
  }

  findAll(userId: string) {
    return this.repo.find({
      where: [{ userId }, { userId: 'system' }],
      order: { createdAt: 'ASC' },
    });
  }

  async findOne(userId: string, id: string) {
    const program = await this.repo.findOne({
      where: [{ id, userId }, { id, userId: 'system' }],
    });
    if (!program) throw new NotFoundException('Workout program not found');
    return program;
  }

  create(userId: string, dto: Partial<WorkoutProgram>) {
    return this.repo.save(this.repo.create({ ...dto, userId }));
  }

  async update(userId: string, id: string, dto: Partial<WorkoutProgram>) {
    const { name, goal, daysPerWeek, durationWeeks, isActive, days } = dto;
    const program = await this.repo.findOneBy({ id, userId });
    if (!program) throw new NotFoundException('Workout program not found');
    this.repo.merge(program, { name, goal, daysPerWeek, durationWeeks, isActive, days });
    return this.repo.save(program);
  }
}
