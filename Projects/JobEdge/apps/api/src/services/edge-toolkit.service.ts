import { z } from 'zod';
import { callClaude, loadPrompt, parseJsonResponse } from '../lib/claude';

// --- JD Reverse ---

const JdReverseSchema = z.object({
  jobDescription: z.string().min(1),
});

interface JdReverseResult {
  hiddenReqs: string[];
  mustHave: string[];
  niceToHave: string[];
  cultureSignals: string[];
  redFlags: string[];
}

export async function jdReverse(input: unknown): Promise<JdReverseResult> {
  const { jobDescription } = JdReverseSchema.parse(input);
  const text = await callClaude(loadPrompt('jd-reverse'), `Job Description:\n${jobDescription}`);
  return parseJsonResponse<JdReverseResult>(text);
}

// --- Recruiter Psych ---

const RecruiterPsychSchema = z.object({
  jobDescription: z.string().min(1),
});

interface RecruiterPsychResult {
  tone: string;
  style: string;
  keyPhrases: string[];
  suggestedApproach: string;
}

export async function recruiterPsych(input: unknown): Promise<RecruiterPsychResult> {
  const { jobDescription } = RecruiterPsychSchema.parse(input);
  const text = await callClaude(loadPrompt('recruiter-psych'), `Job Description:\n${jobDescription}`);
  return parseJsonResponse<RecruiterPsychResult>(text);
}

// --- Shadow Jobs ---

const ShadowJobsSchema = z.object({
  profile: z.record(z.string(), z.unknown()),
});

interface ShadowJob {
  title: string;
  company_type: string;
  why_you_qualify: string;
  how_to_apply: string;
}

export async function shadowJobs(input: unknown): Promise<ShadowJob[]> {
  const { profile } = ShadowJobsSchema.parse(input);
  const text = await callClaude(loadPrompt('shadow-jobs'), `User Profile:\n${JSON.stringify(profile, null, 2)}`);
  return parseJsonResponse<ShadowJob[]>(text);
}

// --- ATS Variants ---

const AtsVariantsSchema = z.object({
  resume: z.string().min(1),
  jobDescription: z.string().min(1),
});

interface AtsVariant {
  ats_system: string;
  resume_text: string;
  keyword_score: number;
}

export async function atsVariants(input: unknown): Promise<AtsVariant[]> {
  const { resume, jobDescription } = AtsVariantsSchema.parse(input);
  const userMessage = `Resume:\n${resume}\n\nJob Description:\n${jobDescription}`;
  const text = await callClaude(loadPrompt('ats-variants'), userMessage);
  return parseJsonResponse<AtsVariant[]>(text);
}

// --- Cover Letters ---

const CoverLettersSchema = z.object({
  profile: z.record(z.string(), z.unknown()),
  jobDescription: z.string().min(1),
});

interface CoverLetter {
  style: string;
  content: string;
  word_count: number;
}

export async function coverLetters(input: unknown): Promise<CoverLetter[]> {
  const { profile, jobDescription } = CoverLettersSchema.parse(input);
  const userMessage = `User Profile:\n${JSON.stringify(profile, null, 2)}\n\nJob Description:\n${jobDescription}`;
  const text = await callClaude(loadPrompt('cover-letters'), userMessage);
  return parseJsonResponse<CoverLetter[]>(text);
}

// --- Referral Script ---

const ReferralScriptSchema = z.object({
  profile: z.record(z.string(), z.unknown()),
  targetRole: z.string().min(1),
  targetCompany: z.string().min(1),
});

interface ReferralScriptResult {
  subject: string;
  message: string;
  follow_up: string;
}

export async function referralScript(input: unknown): Promise<ReferralScriptResult> {
  const { profile, targetRole, targetCompany } = ReferralScriptSchema.parse(input);
  const userMessage = `User Profile:\n${JSON.stringify(profile, null, 2)}\n\nTarget Role: ${targetRole}\nTarget Company: ${targetCompany}`;
  const text = await callClaude(loadPrompt('referral-script'), userMessage);
  return parseJsonResponse<ReferralScriptResult>(text);
}
