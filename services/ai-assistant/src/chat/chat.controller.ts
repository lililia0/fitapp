import { Controller, Post, Get, Delete, Body, Headers, Res } from '@nestjs/common';
import { Response } from 'express';
import { ChatService } from './chat.service';

@Controller('ai/chat')
export class ChatController {
  constructor(private readonly service: ChatService) {}

  @Post('message')
  sendMessage(
    @Headers('x-user-id') userId: string,
    @Body('message') message: string,
    @Res() res: Response,
  ) {
    return this.service.streamMessage(userId, message, res);
  }

  @Get('history')
  getHistory(@Headers('x-user-id') userId: string) {
    return this.service.getHistory2(userId);
  }

  @Delete('history')
  clearHistory(@Headers('x-user-id') userId: string) {
    return this.service.clearHistory(userId);
  }
}
