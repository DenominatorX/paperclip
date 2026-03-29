import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import yaml from 'js-yaml';
import fs from 'fs';
import path from 'path';
import { profileRouter } from './routes/profile.routes';
import { jobsRouter } from './routes/jobs.routes';
import { resumeRouter } from './routes/resume.routes';
import { errorHandler, notFound } from './middleware/error-handler';

const openApiSpec = yaml.load(
  fs.readFileSync(path.join(__dirname, '..', 'openapi.yaml'), 'utf8')
) as Record<string, unknown>;

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(morgan('dev'));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'jobedge-api', timestamp: new Date().toISOString() });
  });

  // API docs
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

  // Routes
  app.use('/api/profile', profileRouter);
  app.use('/api/jobs', jobsRouter);
  app.use('/api/resume', resumeRouter);

  // 404 + error handling
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
