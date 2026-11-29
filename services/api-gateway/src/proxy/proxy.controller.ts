import { All, Controller, Req, Res } from '@nestjs/common';
import axios from 'axios';
import { Request, Response } from 'express';
import { Public } from '../guards/jwt.guard';

const ROUTES: Record<string, string> = {
  '/auth': process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
  '/users': process.env.USER_SERVICE_URL || 'http://localhost:3002',
  '/nutrition': process.env.NUTRITION_SERVICE_URL || 'http://localhost:3003',
  '/workout': process.env.WORKOUT_SERVICE_URL || 'http://localhost:3004',
  '/ai': process.env.AI_ASSISTANT_URL || 'http://localhost:3005',
  '/notifications': process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:3006',
};

function resolveTarget(path: string): string | null {
  for (const prefix of Object.keys(ROUTES)) {
    if (path.startsWith(prefix)) return ROUTES[prefix] + path;
  }
  return null;
}

@Controller()
export class ProxyController {
  @Public()
  @All(['auth/register', 'auth/login', 'auth/refresh'])
  proxyPublicAuth(@Req() req: Request, @Res() res: Response) {
    return this.forward(req, res);
  }

  @All(['auth/logout', 'auth/validate'])
  proxyPrivateAuth(@Req() req: Request, @Res() res: Response) {
    return this.forward(req, res);
  }

  @All('users/*')
  proxyUsers(@Req() req: Request, @Res() res: Response) {
    return this.forward(req, res);
  }

  @All('nutrition/*')
  proxyNutrition(@Req() req: Request, @Res() res: Response) {
    return this.forward(req, res);
  }

  @All('workout/*')
  proxyWorkout(@Req() req: Request, @Res() res: Response) {
    return this.forward(req, res);
  }

  @All('ai/*')
  proxyAI(@Req() req: Request, @Res() res: Response) {
    return this.forward(req, res);
  }

  @All('notifications/*')
  proxyNotifications(@Req() req: Request, @Res() res: Response) {
    return this.forward(req, res);
  }

  private async forward(req: Request, res: Response) {
    const target = resolveTarget(req.path);
    if (!target) return res.status(404).json({ message: 'Route not found' });

    const headers = { ...req.headers };
    delete headers.host;
    // Axios serializes the parsed body again and sets its own framing headers.
    delete headers['content-length'];
    delete headers['transfer-encoding'];

    try {
      const response = await axios({
        method: req.method as any,
        url: target,
        data: req.body,
        headers,
        params: req.query,
        responseType: 'stream',
      });

      res.status(response.status);
      Object.entries(response.headers).forEach(([k, v]) => {
        if (v) res.setHeader(k, v as string);
      });
      response.data.pipe(res);
    } catch (err: any) {
      const status = err.response?.status || 500;
      const data = err.response?.data;
      if (data && typeof data.pipe === 'function') {
        res.status(status);
        Object.entries(err.response.headers || {}).forEach(([k, v]) => {
          if (v) res.setHeader(k, v as string);
        });
        data.pipe(res);
      } else {
        res.status(status).json({ message: err.message || 'Gateway error' });
      }
    }
  }
}
