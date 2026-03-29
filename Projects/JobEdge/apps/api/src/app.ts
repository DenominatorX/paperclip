import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import yaml from 'js-yaml';
import fs from 'fs';
import path from 'path';
import { profileRouter } from './routes/profile.routes';
import { jobsRouter } from './routes/jobs.routes';
import { resumeRouter } from './routes/resume.routes';
import { employerRouter } from './routes/employer.routes';
import { edgeRouter } from './routes/edge.routes';
import { careerRouter } from './routes/career.routes';
import { errorHandler, notFound } from './middleware/error-handler';
import { prisma } from './lib/prisma';

const openApiSpec = yaml.load(
  fs.readFileSync(path.join(__dirname, '..', 'openapi.yaml'), 'utf8')
) as Record<string, unknown>;

const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: parseInt(process.env.RATE_LIMIT_MAX ?? '60', 10),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests, please try again later.' },
});

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(morgan('dev'));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use('/api', apiLimiter);

  // Health check — includes DB + AI connectivity
  app.get('/health', async (_req: Request, res: Response) => {
    const checks: Record<string, 'ok' | 'degraded' | 'error'> = {};

    // DB check
    try {
      await prisma.$queryRaw`SELECT 1`;
      checks.db = 'ok';
    } catch {
      checks.db = 'error';
    }

    // AI check — verify API key is configured (don't make a real call to save cost)
    checks.ai = process.env.ANTHROPIC_API_KEY ? 'ok' : 'degraded';

    // Redis check
    try {
      const { getRedis } = await import('./lib/redis');
      await getRedis().ping();
      checks.redis = 'ok';
    } catch {
      checks.redis = 'degraded';
    }

    const allOk = Object.values(checks).every((v) => v === 'ok');
    const anyError = Object.values(checks).some((v) => v === 'error');

    res.status(anyError ? 503 : 200).json({
      status: anyError ? 'error' : allOk ? 'ok' : 'degraded',
      service: 'jobedge-api',
      timestamp: new Date().toISOString(),
      checks,
    });
  });

  // API docs
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

  // Routes
  app.use('/api/profile', profileRouter);
  app.use('/api/jobs', jobsRouter);
  app.use('/api/resume', resumeRouter);
  app.use('/api/employer', employerRouter);
  app.use('/api/edge', edgeRouter);
  app.use('/api/career', careerRouter);

  // 404 + error handling
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
