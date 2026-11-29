import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Exercise } from './exercises/exercise.entity';
import { WorkoutProgram } from './programs/program.entity';
import { WorkoutSession } from './sessions/session.entity';
import { ExercisesService } from './exercises/exercises.service';
import { ExercisesController } from './exercises/exercises.controller';
import { ProgramsService } from './programs/programs.service';
import { ProgramsController } from './programs/programs.controller';
import { SessionsService } from './sessions/sessions.service';
import { SessionsController } from './sessions/sessions.controller';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER || 'fitness',
      password: process.env.DB_PASS || 'fitness_pass',
      database: process.env.DB_NAME || 'workout_db',
      entities: [Exercise, WorkoutProgram, WorkoutSession],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([Exercise, WorkoutProgram, WorkoutSession]),
  ],
  controllers: [ExercisesController, ProgramsController, SessionsController],
  providers: [ExercisesService, ProgramsService, SessionsService],
})
export class AppModule {}
