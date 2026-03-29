# Profile Extraction Prompt

Extract structured professional profile data from the provided resume text.

Return a valid JSON object with the following fields:
- skills: string[] — list of technical and professional skills mentioned
- yearsExperience: number — total years of relevant professional experience
- education: Array<{degree: string, institution: string, year?: number}>
- careerLevel: "entry" | "mid" | "senior" | "lead" | "executive" — based on experience and roles
- preferredRoles: string[] — job titles/roles the candidate appears suited for based on their history
- salaryMin: number | null — if mentioned in resume (USD/year)
- salaryMax: number | null — if mentioned in resume (USD/year)
- preferredRemote: boolean — if candidate mentions remote preference
- location: string | null — candidate's current location if mentioned
- summary: string — 2-3 sentence professional summary

Rules:
- Extract only what is explicitly stated or clearly implied
- yearsExperience should count total professional years, not just current role
- careerLevel: entry=0-2yrs, mid=2-5yrs, senior=5-10yrs, lead=8+ with team responsibility, executive=VP+
- Return ONLY the JSON object, no markdown fences or explanation
