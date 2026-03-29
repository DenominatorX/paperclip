import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { callClaude, loadPrompt, parseJsonResponse } from '../lib/claude';

const BuildProfileSchema = z.object({
  rawResume: z.string().optional(),
  structuredProfile: z
    .object({
      skills: z.array(z.string()).optional(),
      yearsExperience: z.number().int().min(0).optional(),
      education: z
        .array(
          z.object({
            degree: z.string(),
            institution: z.string(),
            year: z.number().int().optional(),
          })
        )
        .optional(),
      careerLevel: z.enum(['entry', 'mid', 'senior', 'lead', 'executive']).optional(),
      preferredRoles: z.array(z.string()).optional(),
      salaryMin: z.number().int().optional().nullable(),
      salaryMax: z.number().int().optional().nullable(),
      preferredRemote: z.boolean().optional(),
      location: z.string().optional().nullable(),
      summary: z.string().optional().nullable(),
    })
    .optional(),
});

export type BuildProfileInput = z.infer<typeof BuildProfileSchema>;

interface ExtractedProfile {
  skills: string[];
  yearsExperience: number;
  education: { degree: string; institution: string; year?: number }[];
  careerLevel: 'entry' | 'mid' | 'senior' | 'lead' | 'executive';
  preferredRoles: string[];
  salaryMin: number | null;
  salaryMax: number | null;
  preferredRemote: boolean;
  location: string | null;
  summary: string | null;
}

export async function buildProfile(input: BuildProfileInput) {
  BuildProfileSchema.parse(input);

  let profileData: ExtractedProfile;

  if (input.rawResume) {
    const systemPrompt = loadPrompt('profile-extraction');
    const responseText = await callClaude(systemPrompt, `Resume:\n\n${input.rawResume}`);
    profileData = parseJsonResponse<ExtractedProfile>(responseText);
  } else if (input.structuredProfile) {
    profileData = {
      skills: input.structuredProfile.skills ?? [],
      yearsExperience: input.structuredProfile.yearsExperience ?? 0,
      education: input.structuredProfile.education ?? [],
      careerLevel: input.structuredProfile.careerLevel ?? 'mid',
      preferredRoles: input.structuredProfile.preferredRoles ?? [],
      salaryMin: input.structuredProfile.salaryMin ?? null,
      salaryMax: input.structuredProfile.salaryMax ?? null,
      preferredRemote: input.structuredProfile.preferredRemote ?? false,
      location: input.structuredProfile.location ?? null,
      summary: input.structuredProfile.summary ?? null,
    };
  } else {
    throw Object.assign(new Error('Must provide rawResume or structuredProfile'), { statusCode: 400 });
  }

  const profile = await prisma.userProfile.create({
    data: {
      rawResume: input.rawResume ?? null,
      skills: profileData.skills,
      yearsExperience: profileData.yearsExperience,
      education: profileData.education,
      careerLevel: profileData.careerLevel,
      preferredRoles: profileData.preferredRoles,
      salaryMin: profileData.salaryMin,
      salaryMax: profileData.salaryMax,
      preferredRemote: profileData.preferredRemote,
      location: profileData.location,
      summary: profileData.summary,
    },
  });

  return profile;
}

export async function getProfile(id: string) {
  const profile = await prisma.userProfile.findUnique({ where: { id } });
  if (!profile) {
    throw Object.assign(new Error('Profile not found'), { statusCode: 404 });
  }
  return profile;
}
