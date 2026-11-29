import { Controller, Get, Post, Put, Param, Body, Headers } from '@nestjs/common';
import { ProgramsService } from './programs.service';
import { WorkoutProgram } from './program.entity';

@Controller('workout/programs')
export class ProgramsController {
  constructor(private readonly service: ProgramsService) {}

  @Get()
  findAll(@Headers('x-user-id') userId: string) {
    return this.service.findAll(userId);
  }

  @Get(':id')
  findOne(@Headers('x-user-id') userId: string, @Param('id') id: string) {
    return this.service.findOne(userId, id);
  }

  @Post()
  create(@Headers('x-user-id') userId: string, @Body() dto: Partial<WorkoutProgram>) {
    return this.service.create(userId, dto);
  }

  @Put(':id')
  update(@Headers('x-user-id') userId: string, @Param('id') id: string, @Body() dto: Partial<WorkoutProgram>) {
    return this.service.update(userId, id, dto);
  }
}
