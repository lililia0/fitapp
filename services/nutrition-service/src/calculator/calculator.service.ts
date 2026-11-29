import { Injectable } from '@nestjs/common';

export enum Goal { LOSS = 'loss', GAIN = 'gain', MAINTAIN = 'maintain' }
export enum ActivityLevel {
  SEDENTARY = 1.2,
  LIGHT = 1.375,
  MODERATE = 1.55,
  ACTIVE = 1.725,
  VERY_ACTIVE = 1.9,
}

export interface CalcInput {
  weight: number;   // kg
  height: number;   // cm
  age: number;
  gender: 'male' | 'female';
  activity: keyof typeof ActivityLevel;
  goal: Goal;
}

@Injectable()
export class CalculatorService {
  calculate(input: CalcInput) {
    const { weight, height, age, gender, activity, goal } = input;

    const bmr = gender === 'male'
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;

    const activityFactor = ActivityLevel[activity] ?? 1.55;
    let tdee = bmr * activityFactor;

    if (goal === Goal.LOSS) tdee -= 500;
    else if (goal === Goal.GAIN) tdee += 300;

    const protein = Math.round(weight * 2);       // 2g per kg
    const fat = Math.round((tdee * 0.25) / 9);   // 25% from fat
    const carbs = Math.round((tdee - protein * 4 - fat * 9) / 4);

    return {
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      calories: Math.round(tdee),
      protein,
      fat,
      carbs,
    };
  }
}
