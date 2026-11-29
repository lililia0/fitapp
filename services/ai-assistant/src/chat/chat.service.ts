import { Injectable } from '@nestjs/common';
import axios from 'axios';
import Redis from 'ioredis';
import { Response } from 'express';

const SYSTEM_PROMPT = `Ты — ИИ-ассистент фитнес-приложения. Помогаешь пользователям с вопросами о тренировках, питании и здоровом образе жизни. Отвечай на русском языке. Давай конкретные, практичные советы. Если вопрос не связан со здоровьем, фитнесом или питанием — вежливо перенаправь пользователя.`;

export interface Message {
  role: 'user' | 'assistant' | 'system';
  text: string;
}

@Injectable()
export class ChatService {
  private redis: Redis;

  constructor() {
    this.redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  }

  private async getHistory(userId: string): Promise<Message[]> {
    const data = await this.redis.get(`chat:${userId}`);
    return data ? JSON.parse(data) : [];
  }

  private async saveHistory(userId: string, messages: Message[]) {
    const trimmed = messages.slice(-20);
    await this.redis.setex(`chat:${userId}`, 86400, JSON.stringify(trimmed));
  }

  async streamMessage(userId: string, userMessage: string, res: Response) {
    const history = await this.getHistory(userId);

    const messages: Message[] = [
      { role: 'system', text: SYSTEM_PROMPT },
      ...history,
      { role: 'user', text: userMessage },
    ];

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    const apiKey = process.env.YANDEX_GPT_API_KEY;
    const folderId = process.env.YANDEX_GPT_FOLDER_ID;

    if (!apiKey || !folderId) {
      const mockReply = 'YandexGPT API ключ не настроен. Для работы ИИ-ассистента добавьте YANDEX_GPT_API_KEY и YANDEX_GPT_FOLDER_ID в переменные окружения.';
      res.write(`data: ${JSON.stringify({ text: mockReply, done: false })}\n\n`);
      res.write(`data: ${JSON.stringify({ text: '', done: true })}\n\n`);
      history.push({ role: 'user', text: userMessage });
      history.push({ role: 'assistant', text: mockReply });
      await this.saveHistory(userId, history);
      res.end();
      return;
    }

    try {
      const response = await axios.post(
        'https://llm.api.cloud.yandex.net/foundationModels/v1/completion',
        {
          modelUri: `gpt://${folderId}/yandexgpt-lite`,
          completionOptions: { stream: true, temperature: 0.7, maxTokens: 2000 },
          messages: messages.map(m => ({ role: m.role === 'system' ? 'system' : m.role, text: m.text })),
        },
        {
          headers: { Authorization: `Api-Key ${apiKey}`, 'Content-Type': 'application/json' },
          responseType: 'stream',
        },
      );

      let fullReply = '';
      response.data.on('data', (chunk: Buffer) => {
        const lines = chunk.toString().split('\n').filter(Boolean);
        for (const line of lines) {
          try {
            const data = JSON.parse(line);
            const text = data?.result?.alternatives?.[0]?.message?.text || '';
            const done = data?.result?.alternatives?.[0]?.status === 'ALTERNATIVE_STATUS_FINAL';
            if (text) {
              const delta = text.slice(fullReply.length);
              fullReply = text;
              res.write(`data: ${JSON.stringify({ text: delta, done: false })}\n\n`);
            }
            if (done) {
              res.write(`data: ${JSON.stringify({ text: '', done: true })}\n\n`);
            }
          } catch {}
        }
      });

      response.data.on('end', async () => {
        history.push({ role: 'user', text: userMessage });
        history.push({ role: 'assistant', text: fullReply });
        await this.saveHistory(userId, history);
        res.end();
      });

      response.data.on('error', () => {
        res.write(`data: ${JSON.stringify({ text: 'Ошибка соединения с YandexGPT', done: true })}\n\n`);
        res.end();
      });
    } catch (err: any) {
      const status = err?.response?.status;
      console.error('YandexGPT request failed, status:', status, 'message:', err?.message);

      const sendError = (body: string) => {
        const text = `Ошибка YandexGPT (HTTP ${status || err?.code}): ${body || err?.message}`;
        console.error('YandexGPT error body:', body);
        if (!res.headersSent) {
          res.setHeader('Content-Type', 'text/event-stream');
        }
        res.write(`data: ${JSON.stringify({ text, done: true })}\n\n`);
        res.end();
      };

      if (err?.response?.data && typeof err.response.data.on === 'function') {
        let body = '';
        err.response.data.on('data', (chunk: Buffer) => { body += chunk.toString(); });
        err.response.data.on('end', () => sendError(body));
        err.response.data.on('error', () => sendError('stream error'));
      } else {
        sendError(err?.message || 'unknown error');
      }
    }
  }

  async getHistory2(userId: string) {
    return this.getHistory(userId);
  }

  async clearHistory(userId: string) {
    await this.redis.del(`chat:${userId}`);
    return { message: 'История очищена' };
  }
}
