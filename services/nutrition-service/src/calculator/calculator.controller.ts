import { Controller, Get, Query } from '@nestjs/common';
import { CalculatorService, Goal, ActivityLevel } from './calculator.service';

@Controller('nutrition/calculator')
export class CalculatorController {
  constructor(private readonly service: CalculatorService) {}

  @Get('daily-norm')
  calculate(
    @Query('weight') weight: string,
    @Query('height') height: string,
    @Query('age') age: string,
    @Query('gender') gender: 'male' | 'female',
    @Query('activity') activity: keyof typeof ActivityLevel,
    @Query('goal') goal: Goal,
  ) {
    return this.service.calculate({
      weight: parseFloat(weight),
      height: parseFloat(height),
      age: parseInt(age),
      gender,
      activity: activity || 'MODERATE',
      goal: goal || Goal.MAINTAIN,
    });
  }
}
