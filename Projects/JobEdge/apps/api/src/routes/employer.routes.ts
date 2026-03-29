import { Router, Request, Response, NextFunction } from 'express';
import {
  mockEmployers,
  mockJobPostings,
  getMockCandidatesForJob,
  runMockMatch,
} from '../mocks/employers';

export const employerRouter = Router();

// POST /api/employer/jobs — create a job posting
// Uses mock employerId from header (no real auth yet)
employerRouter.post('/jobs', (req: Request, res: Response, next: NextFunction) => {
  try {
    const employerId = req.headers['x-employer-id'] as string | undefined;
    if (!employerId) {
      res.status(400).json({ success: false, error: 'Missing X-Employer-Id header' });
      return;
    }

    const employer = mockEmployers.find((e) => e.id === employerId);
    if (!employer) {
      res.status(404).json({ success: false, error: 'Employer not found' });
      return;
    }

    const { title, description, requirements, salary_min, salary_max, remote, location } = req.body;
    if (!title || !description || !Array.isArray(requirements)) {
      res.status(400).json({ success: false, error: 'title, description, and requirements are required' });
      return;
    }

    const posting = {
      id: `job-${Date.now()}`,
      employerId,
      title,
      description,
      requirements,
      salary_min: salary_min ?? undefined,
      salary_max: salary_max ?? undefined,
      remote: remote ?? false,
      location: location ?? undefined,
      status: 'open' as const,
      createdAt: new Date().toISOString(),
    };

    // In a real implementation this would persist to the DB.
    // For now, return the constructed posting.
    res.status(201).json({ success: true, data: posting });
  } catch (err) {
    next(err);
  }
});

// GET /api/employer/jobs — list jobs for an employer
employerRouter.get('/jobs', (req: Request, res: Response, next: NextFunction) => {
  try {
    const employerId = req.headers['x-employer-id'] as string | undefined;
    if (!employerId) {
      res.status(400).json({ success: false, error: 'Missing X-Employer-Id header' });
      return;
    }

    const jobs = mockJobPostings.filter((j) => j.employerId === employerId);
    res.json({ success: true, data: jobs });
  } catch (err) {
    next(err);
  }
});

// GET /api/employer/jobs/:id/candidates — get matched candidates with fit scores
employerRouter.get('/jobs/:id/candidates', (req: Request, res: Response, next: NextFunction) => {
  try {
    const employerId = req.headers['x-employer-id'] as string | undefined;
    if (!employerId) {
      res.status(400).json({ success: false, error: 'Missing X-Employer-Id header' });
      return;
    }

    const jobId = req.params['id'] as string;
    const job = mockJobPostings.find((j) => j.id === jobId);
    if (!job) {
      res.status(404).json({ success: false, error: 'Job posting not found' });
      return;
    }
    if (job.employerId !== employerId) {
      res.status(403).json({ success: false, error: 'Forbidden' });
      return;
    }

    const candidates = getMockCandidatesForJob(jobId);
    res.json({ success: true, data: candidates });
  } catch (err) {
    next(err);
  }
});

// POST /api/employer/jobs/:id/match — run fit scoring against all seeker profiles
employerRouter.post('/jobs/:id/match', (req: Request, res: Response, next: NextFunction) => {
  try {
    const employerId = req.headers['x-employer-id'] as string | undefined;
    if (!employerId) {
      res.status(400).json({ success: false, error: 'Missing X-Employer-Id header' });
      return;
    }

    const jobId = req.params['id'] as string;
    const job = mockJobPostings.find((j) => j.id === jobId);
    if (!job) {
      res.status(404).json({ success: false, error: 'Job posting not found' });
      return;
    }
    if (job.employerId !== employerId) {
      res.status(403).json({ success: false, error: 'Forbidden' });
      return;
    }

    const matches = runMockMatch(jobId);
    res.json({ success: true, data: matches });
  } catch (err) {
    next(err);
  }
});
