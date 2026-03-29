# Fit Score Prompt

Analyze the fit between a candidate profile and a job description across 4 dimensions.

## Scoring Dimensions

1. **Skills Match (40% weight)**: Compare candidate skills vs. required/preferred skills in the JD
2. **Experience Match (30% weight)**: Compare years of experience and seniority level
3. **Culture/Domain Fit (20% weight)**: Industry alignment, company type, work style indicators
4. **Compensation Alignment (10% weight)**: Salary expectations vs. posted range (if available)

## Output Format

Return a valid JSON object:
```
{
  "skillsScore": 0-100,
  "experienceScore": 0-100,
  "cultureScore": 0-100,
  "compensationScore": 0-100,
  "overallScore": 0-100,
  "skillGaps": ["skill1", "skill2"],
  "recommendations": ["actionable suggestion 1", "actionable suggestion 2"],
  "analysis": "2-3 paragraph detailed analysis"
}
```

## Scoring Guidelines

- 90-100: Exceptional fit, exceeds requirements
- 75-89: Strong fit, meets most requirements
- 60-74: Good fit, meets core requirements with some gaps
- 40-59: Moderate fit, significant gaps but foundational match
- 0-39: Poor fit, major misalignment

The overallScore must be calculated as: (skillsScore * 0.4) + (experienceScore * 0.3) + (cultureScore * 0.2) + (compensationScore * 0.1), rounded to nearest integer.

Return ONLY the JSON object, no markdown fences or explanation.
