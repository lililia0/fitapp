import { Controller, Get, Param, Query } from '@nestjs/common';
import { ExercisesService } from './exercises.service';

@Controller('workout/exercises')
export class ExercisesController {
  constructor(private readonly service: ExercisesService) {}

  @Get()
  findAll(@Query('muscleGroup') muscleGroup?: string) {
    return this.service.findAll(muscleGroup);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }
}
