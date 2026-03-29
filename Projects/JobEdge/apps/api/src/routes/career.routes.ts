import { Router, Request, Response, NextFunction } from 'express';
import { careerPaths, trainingPlan } from '../services/career-explorer.service';

export const careerRouter = Router();

// POST /api/career/paths
careerRouter.post('/paths', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await careerPaths(req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// POST /api/career/training-plan
careerRouter.post('/training-plan', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await trainingPlan(req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});
