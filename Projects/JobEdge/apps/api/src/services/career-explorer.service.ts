import { z } from 'zod';
import { callClaude, loadPrompt, parseJsonResponse } from '../lib/claude';

// --- Career Paths ---

const CareerPathsSchema = z.object({
  profile: z.record(z.string(), z.unknown()),
});

interface CareerPath {
  title: string;
  avg_salary: number;
  skills_gap: string[];
  time_to_qualify: string;
  pivot_score: number;
  learning_resources: string[];
}

export async function careerPaths(input: unknown): Promise<CareerPath[]> {
  const { profile } = CareerPathsSchema.parse(input);
  const text = await callClaude(loadPrompt('career-paths'), `User Profile:\n${JSON.stringify(profile, null, 2)}`);
  return parseJsonResponse<CareerPath[]>(text);
}

// --- Training Plan ---

const TrainingPlanSchema = z.object({
  profile: z.record(z.string(), z.unknown()),
  targetPath: z.string().min(1),
});

interface TrainingWeek {
  week: number;
  focus: string;
  resources: string[];
  milestone: string;
}

interface TrainingPlanResult {
  weeks: TrainingWeek[];
}

export async function trainingPlan(input: unknown): Promise<TrainingPlanResult> {
  const { profile, targetPath } = TrainingPlanSchema.parse(input);
  const userMessage = `User Profile:\n${JSON.stringify(profile, null, 2)}\n\nTarget Career Path: ${targetPath}`;
  const text = await callClaude(loadPrompt('training-plan'), userMessage);
  return parseJsonResponse<TrainingPlanResult>(text);
}
