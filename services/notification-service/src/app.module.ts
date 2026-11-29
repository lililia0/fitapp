import { Module, OnApplicationBootstrap, Logger } from '@nestjs/common';
import * as amqplib from 'amqplib';
import * as nodemailer from 'nodemailer';

@Module({})
export class AppModule implements OnApplicationBootstrap {
  private logger = new Logger('NotificationService');

  async onApplicationBootstrap() {
    const url = process.env.RABBITMQ_URL;
    if (!url) {
      this.logger.warn('RABBITMQ_URL not set, notifications disabled');
      return;
    }

    try {
      const conn = await amqplib.connect(url);
      const ch = await conn.createChannel();
      await ch.assertQueue('user.registered', { durable: true });

      ch.consume('user.registered', async (msg) => {
        if (!msg) return;
        const data = JSON.parse(msg.content.toString());
        this.logger.log(`New user registered: ${data.email}`);

        if (process.env.SMTP_USER) {
          const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: parseInt(process.env.SMTP_PORT) || 587,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
          });
          await transporter.sendMail({
            from: process.env.SMTP_USER,
            to: data.email,
            subject: 'Добро пожаловать в FitApp!',
            text: `Привет, ${data.firstName || 'пользователь'}! Вы успешно зарегистрировались.`,
          }).catch(e => this.logger.error('Email error:', e.message));
        }

        ch.ack(msg);
      });

      this.logger.log('RabbitMQ consumer started');
    } catch (e) {
      this.logger.warn('RabbitMQ connection failed:', e.message);
    }
  }
}
