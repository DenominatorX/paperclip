import { Router, Request, Response, NextFunction } from 'express';
import {
  jdReverse,
  recruiterPsych,
  shadowJobs,
  atsVariants,
  coverLetters,
  referralScript,
} from '../services/edge-toolkit.service';

export const edgeRouter = Router();

// POST /api/edge/jd-reverse
edgeRouter.post('/jd-reverse', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await jdReverse(req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// POST /api/edge/recruiter-psych
edgeRouter.post('/recruiter-psych', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await recruiterPsych(req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// POST /api/edge/shadow-jobs
edgeRouter.post('/shadow-jobs', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await shadowJobs(req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// POST /api/edge/ats-variants
edgeRouter.post('/ats-variants', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await atsVariants(req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// POST /api/edge/cover-letters
edgeRouter.post('/cover-letters', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await coverLetters(req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// POST /api/edge/referral-script
edgeRouter.post('/referral-script', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await referralScript(req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});
