import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { callClaude, loadPrompt, parseJsonResponse } from '../lib/claude';

const TailorResumeSchema = z.object({
  userProfileId: z.string().uuid(),
  jobListingId: z.string().uuid(),
});

export type TailorResumeInput = z.infer<typeof TailorResumeSchema>;

interface ClaudeTailorResponse {
  tailoredResume: string;
  atsKeywords: string[];
  atsScore: number;
  changes: string[];
}

export async function tailorResume(input: TailorResumeInput) {
  TailorResumeSchema.parse(input);

  const [profile, listing] = await Promise.all([
    prisma.userProfile.findUnique({ where: { id: input.userProfileId } }),
    prisma.jobListing.findUnique({ where: { id: input.jobListingId } }),
  ]);

  if (!profile) {
    throw Object.assign(new Error('User profile not found'), { statusCode: 404 });
  }
  if (!listing) {
    throw Object.assign(new Error('Job listing not found'), { statusCode: 404 });
  }
  if (!profile.rawResume) {
    throw Object.assign(
      new Error('Profile does not have a raw resume. Upload one via POST /api/profile with rawResume field.'),
      { statusCode: 422 }
    );
  }

  const systemPrompt = loadPrompt('resume-tailor');
  const userMessage = `
Original Resume:
${profile.rawResume}

Target Job:
Title: ${listing.title}
Company: ${listing.company}
${listing.location ? `Location: ${listing.location}` : ''}
${listing.remote ? 'Remote: Yes' : ''}
${listing.salaryText ? `Salary: ${listing.salaryText}` : ''}

Job Description:
${listing.description}

Requirements:
${listing.requirements.join('\n')}
  `.trim();

  const responseText = await callClaude(systemPrompt, userMessage);
  const raw = parseJsonResponse<ClaudeTailorResponse>(responseText);

  const tailored = await prisma.tailoredResume.create({
    data: {
      userProfileId: input.userProfileId,
      jobListingId: input.jobListingId,
      originalResume: profile.rawResume,
      tailoredResume: raw.tailoredResume,
      atsKeywords: raw.atsKeywords,
      atsScore: Math.max(0, Math.min(100, Math.round(raw.atsScore))),
      changes: raw.changes,
    },
  });

  return tailored;
}

export async function getTailoredResume(id: string) {
  const resume = await prisma.tailoredResume.findUnique({ where: { id } });
  if (!resume) {
    throw Object.assign(new Error('Tailored resume not found'), { statusCode: 404 });
  }
  return resume;
}
