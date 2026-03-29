import { Router, Request, Response, NextFunction } from 'express';
import { buildProfile, getProfile } from '../services/profile.service';

export const profileRouter = Router();

// POST /api/profile — build/create a user profile
profileRouter.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await buildProfile(req.body);
    res.status(201).json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
});

// GET /api/profile/:id — retrieve a profile
profileRouter.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await getProfile(req.params.id);
    res.json({ success: true, data: profile });
  } catch (err) {
    next(err);
  }
});
