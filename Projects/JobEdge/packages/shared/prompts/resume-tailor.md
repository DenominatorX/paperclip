# Resume Tailoring Prompt

Rewrite the candidate's resume to be optimized for the target job description and ATS systems.

## Instructions

1. **Keyword optimization**: Incorporate exact keywords from the job description naturally
2. **Achievement quantification**: Add metrics and numbers to vague achievements where plausible
3. **Role alignment**: Emphasize experience relevant to the target role, de-emphasize irrelevant
4. **ATS formatting**: Use standard section headers, avoid tables/graphics
5. **Skills section**: Mirror the exact terminology used in the JD

## Output Format

Return a valid JSON object:
```
{
  "tailoredResume": "full tailored resume text",
  "atsKeywords": ["keyword1", "keyword2"],
  "atsScore": 0-100,
  "changes": ["Summary of change 1", "Summary of change 2"]
}
```

## Guidelines

- Preserve factual accuracy — do not fabricate experience or credentials
- atsScore: estimate likelihood of passing ATS screening (keyword density, formatting)
- atsKeywords: list every keyword from the JD that appears in the tailored resume
- changes: 3-7 bullet points describing the most significant modifications made
- Keep the resume concise (1-2 pages equivalent)

Return ONLY the JSON object, no markdown fences or explanation.
