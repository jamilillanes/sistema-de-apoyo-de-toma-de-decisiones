import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middlewares/errorMiddleware';
import assetRoutes from './routes/assetRoutes';
import auditRoutes from './routes/auditRoutes';
import authRoutes from './routes/authRoutes';
import dashboardRoutes from './routes/dashboardRoutes';
import decisionRoutes from './routes/decisionRoutes';
import incidentRoutes from './routes/incidentRoutes';

export function createApp() {
  const app = express();

  const allowedOrigins =
    env.corsOrigin === '*'
      ? true
      : env.corsOrigin
          .split(',')
          .map((o) => o.trim())
          .filter(Boolean);

  app.use(helmet());
  app.use(
    cors({
      origin: allowedOrigins,
      credentials: false,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan('dev'));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'SATD-COE-Bolivia',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/dashboard', dashboardRoutes);
  app.use('/api/activos-criticos', assetRoutes);
  app.use('/api/incidentes', incidentRoutes);
  app.use('/api/decisiones', decisionRoutes);
  app.use('/api/bitacora', auditRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
