import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { authRouter } from './modules/auth/auth.routes.js';
import { usersRouter } from './modules/users/users.routes.js';
import { tasksRouter } from './modules/tasks/tasks.routes.js';
import { authMiddleware } from './middleware/auth.middleware.js';
import { errorHandler } from './middleware/error-handler.js';
import { env } from './shared/env.js';

export function createApp() {
  const app = express();

  if (env.isProduction) {
    app.set('trust proxy', 1);
  }

  app.use(
    cors({
      origin: (origin, callback) => {
        // Postman / same-origin proxy — без Origin
        if (!origin) {
          callback(null, true);
          return;
        }
        if (origin === env.corsOrigin) {
          callback(null, env.corsOrigin);
          return;
        }
        callback(new Error(`CORS: origin ${origin} not allowed`));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    }),
  );
  app.use(express.json());
  app.use(cookieParser());

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      corsOrigin: env.corsOrigin,
      cookie: { secure: env.cookieSecure, sameSite: env.cookieSameSite },
    });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/users', authMiddleware, usersRouter);
  app.use('/api/tasks', authMiddleware, tasksRouter);

  app.use(errorHandler);

  return app;
}
