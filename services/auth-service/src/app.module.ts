import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from './auth/auth.module';
import { User } from './users/user.entity';
import { RefreshToken } from './auth/refresh-token.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER || 'fitness',
      password: process.env.DB_PASS || 'fitness_pass',
      database: process.env.DB_NAME || 'auth_db',
      entities: [User, RefreshToken],
      synchronize: true,
    }),
    AuthModule,
  ],
})
export class AppModule {}
