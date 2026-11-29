import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkoutSession } from './session.entity';

@Injectable()
export class SessionsService {
  constructor(@InjectRepository(WorkoutSession) private repo: Repository<WorkoutSession>) {}

  findAll(userId: string) {
    return this.repo.find({ where: { userId }, order: { date: 'DESC' } });
  }

  create(userId: string, dto: Partial<WorkoutSession>) {
    return this.repo.save(this.repo.create({ ...dto, userId }));
  }

  async complete(userId: string, id: string, data: Partial<WorkoutSession>) {
    const { durationMinutes, exercises, notes } = data;
    const criteria = { id, userId };
    const result = await this.repo.update(criteria, { durationMinutes, exercises, notes, isCompleted: true });
    if (!result.affected) throw new NotFoundException('Workout session not found');
    return this.repo.findOneBy(criteria);
  }
}
