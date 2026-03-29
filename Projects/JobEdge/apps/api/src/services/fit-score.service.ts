import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { callClaude, loadPrompt, parseJsonResponse } from '../lib/claude';

const FitScoreSchema = z.object({
  userProfileId: z.string().uuid(),
  jobListingId: z.string().uuid().optional(),
  jobDescriptionText: z.string().optional(),
}).refine(
  (data) => data.jobListingId !== undefined || data.jobDescriptionText !== undefined,
  { message: 'Must provide jobListingId or jobDescriptionText' }
);

export type FitScoreInput = z.infer<typeof FitScoreSchema>;

interface ClaudeFitScoreResponse {
  skillsScore: number;
  experienceScore: number;
  cultureScore: number;
  compensationScore: number;
  overallScore: number;
  skillGaps: string[];
  recommendations: string[];
  analysis: string;
}

// Pure computation — exported so it can be unit tested without DB
export function computeWeightedScore(
  skillsScore: number,
  experienceScore: number,
  cultureScore: number,
  compensationScore: number
): number {
  return Math.round(
    skillsScore * 0.4 +
    experienceScore * 0.3 +
    cultureScore * 0.2 +
    compensationScore * 0.1
  );
}

export function validateScores(scores: {
  skillsScore: number;
  experienceScore: number;
  cultureScore: number;
  compensationScore: number;
  overallScore: number;
}): ClaudeFitScoreResponse & { overallScore: number } {
  const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
  const s = clamp(scores.skillsScore);
  const e = clamp(scores.experienceScore);
  const c = clamp(scores.cultureScore);
  const comp = clamp(scores.compensationScore);
  // Always recompute overall to ensure consistency with weights
  const overall = computeWeightedScore(s, e, c, comp);
  return { ...scores, skillsScore: s, experienceScore: e, cultureScore: c, compensationScore: comp, overallScore: overall };
}

export async function scoreFit(input: FitScoreInput) {
  FitScoreSchema.parse(input);

  // Get profile
  const profile = await prisma.userProfile.findUnique({ where: { id: input.userProfileId } });
  if (!profile) {
    throw Object.assign(new Error('User profile not found'), { statusCode: 404 });
  }

  // Get job description
  let jobDescription: string;
  let jobListingId: string | null = null;

  if (input.jobListingId) {
    const listing = await prisma.jobListing.findUnique({ where: { id: input.jobListingId } });
    if (!listing) {
      throw Object.assign(new Error('Job listing not found'), { statusCode: 404 });
    }
    jobDescription = `Title: ${listing.title}\nCompany: ${listing.company}\n\n${listing.description}`;
    if (listing.salaryMin || listing.salaryMax) {
      jobDescription += `\n\nSalary: ${listing.salaryText ?? `$${listing.salaryMin ?? '?'} - $${listing.salaryMax ?? '?'}`}`;
    }
    jobListingId = listing.id;
  } else {
    jobDescription = input.jobDescriptionText!;
  }

  const systemPrompt = loadPrompt('fit-score');
  const userMessage = `
Candidate Profile:
- Skills: ${profile.skills.join(', ')}
- Years of Experience: ${profile.yearsExperience}
- Career Level: ${profile.careerLevel}
- Preferred Roles: ${profile.preferredRoles.join(', ')}
- Salary Expectation: ${profile.salaryMin ? `$${profile.salaryMin} - $${profile.salaryMax}` : 'Not specified'}
- Remote Preference: ${profile.preferredRemote ? 'Yes' : 'No'}
${profile.summary ? `- Summary: ${profile.summary}` : ''}

Job Description:
${jobDescription}
  `.trim();

  const responseText = await callClaude(systemPrompt, userMessage);
  const raw = parseJsonResponse<ClaudeFitScoreResponse>(responseText);
  const validated = validateScores(raw);

  const fitScore = await prisma.fitScore.create({
    data: {
      userProfileId: input.userProfileId,
      jobListingId,
      jobDescriptionRaw: input.jobDescriptionText ?? null,
      overallScore: validated.overallScore,
      skillsScore: validated.skillsScore,
      experienceScore: validated.experienceScore,
      cultureScore: validated.cultureScore,
      compensationScore: validated.compensationScore,
      skillGaps: raw.skillGaps,
      recommendations: raw.recommendations,
      analysis: raw.analysis,
    },
  });

  return fitScore;
}
