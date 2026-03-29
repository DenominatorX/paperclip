import { Router, Request, Response, NextFunction } from 'express';
import { tailorResume, getTailoredResume } from '../services/resume-tailor.service';

export const resumeRouter = Router();

// POST /api/resume/tailor
resumeRouter.post('/tailor', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await tailorResume(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// GET /api/resume/:id
resumeRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const resume = await getTailoredResume(req.params.id);
    res.json({ success: true, data: resume });
  } catch (err) {
    next(err);
  }
});
