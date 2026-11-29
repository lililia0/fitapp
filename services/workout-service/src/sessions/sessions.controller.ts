import { Controller, Get, Post, Put, Param, Body, Headers } from '@nestjs/common';
import { SessionsService } from './sessions.service';

@Controller('workout/sessions')
export class SessionsController {
  constructor(private readonly service: SessionsService) {}

  @Get()
  findAll(@Headers('x-user-id') userId: string) {
    return this.service.findAll(userId);
  }

  @Post()
  create(@Headers('x-user-id') userId: string, @Body() dto: any) {
    return this.service.create(userId, dto);
  }

  @Put(':id/complete')
  complete(@Headers('x-user-id') userId: string, @Param('id') id: string, @Body() dto: any) {
    return this.service.complete(userId, id, dto);
  }
}
