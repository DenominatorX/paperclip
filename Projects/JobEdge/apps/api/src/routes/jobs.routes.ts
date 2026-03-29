import { Router, Request, Response, NextFunction } from 'express';
import { searchJobs } from '../services/job-search.service';
import { scoreFit } from '../services/fit-score.service';

export const jobsRouter = Router();

// GET /api/jobs/search
jobsRouter.get('/search', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = {
      keywords: req.query.keywords as string | undefined,
      location: req.query.location as string | undefined,
      remote: req.query.remote !== undefined ? req.query.remote === 'true' : undefined,
      salaryMin: req.query.salary_min ? parseInt(req.query.salary_min as string, 10) : undefined,
      salaryMax: req.query.salary_max ? parseInt(req.query.salary_max as string, 10) : undefined,
      page: req.query.page ? parseInt(req.query.page as string, 10) : 1,
      pageSize: req.query.page_size ? parseInt(req.query.page_size as string, 10) : 10,
    };
    const result = await searchJobs(input);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/jobs/score
jobsRouter.post('/score', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await scoreFit(req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});
