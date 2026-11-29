import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './products/product.entity';
import { MealLog } from './meal-logs/meal-log.entity';
import { ProductsController } from './products/products.controller';
import { ProductsService } from './products/products.service';
import { MealLogsController } from './meal-logs/meal-logs.controller';
import { MealLogsService } from './meal-logs/meal-logs.service';
import { CalculatorController } from './calculator/calculator.controller';
import { CalculatorService } from './calculator/calculator.service';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER || 'fitness',
      password: process.env.DB_PASS || 'fitness_pass',
      database: process.env.DB_NAME || 'nutrition_db',
      entities: [Product, MealLog],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([Product, MealLog]),
  ],
  controllers: [ProductsController, MealLogsController, CalculatorController],
  providers: [ProductsService, MealLogsService, CalculatorService],
})
export class AppModule {}
