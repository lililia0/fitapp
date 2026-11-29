import { Controller, Get, Put, Body, Headers } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserProfile } from './profile.entity';

@Controller('users/profile')
export class ProfileController {
  constructor(@InjectRepository(UserProfile) private repo: Repository<UserProfile>) {}

  @Get()
  async getProfile(@Headers('x-user-id') userId: string) {
    let profile = await this.repo.findOne({ where: { userId } });
    if (!profile) {
      profile = this.repo.create({ userId });
      await this.repo.save(profile);
    }
    return profile;
  }

  @Put()
  async updateProfile(@Headers('x-user-id') userId: string, @Body() dto: Partial<UserProfile>) {
    let profile = await this.repo.findOne({ where: { userId } });
    if (!profile) {
      profile = this.repo.create({ userId });
    }
    const { firstName, lastName, gender, birthDate, weight, height, goal, activityLevel } = dto;
    this.repo.merge(profile, { firstName, lastName, gender, birthDate, weight, height, goal, activityLevel });
    return this.repo.save(profile);
  }
}
