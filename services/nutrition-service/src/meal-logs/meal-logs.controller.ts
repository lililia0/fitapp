import { Controller, Get, Post, Delete, Body, Query, Headers, Param } from '@nestjs/common';
import { MealLogsService } from './meal-logs.service';

@Controller('nutrition/meal-logs')
export class MealLogsController {
  constructor(private readonly service: MealLogsService) {}

  @Get()
  findByDate(@Headers('x-user-id') userId: string, @Query('date') date: string) {
    return this.service.findByDate(userId, date || new Date().toISOString().split('T')[0]);
  }

  @Get('summary')
  summary(@Headers('x-user-id') userId: string, @Query('date') date: string) {
    return this.service.getDailySummary(userId, date || new Date().toISOString().split('T')[0]);
  }

  @Post()
  addItem(@Headers('x-user-id') userId: string, @Body() dto: any) {
    return this.service.addItem(userId, dto);
  }

  @Delete(':logId/items/:index')
  removeItem(
    @Headers('x-user-id') userId: string,
    @Param('logId') logId: string,
    @Param('index') index: string,
  ) {
    return this.service.removeItem(userId, logId, parseInt(index, 10));
  }
}
