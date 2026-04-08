// ============================================
// Workopia Tailor — Open Source Resume Tailoring API
// ============================================
// Same GPT prompt as workopia.io production.
// Users provide their own OpenAI API key via env var.

import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { resumeJson, jobDescription, highlights } = await request.json();

    if (!resumeJson || !jobDescription) {
      return NextResponse.json(
        { error: 'Missing resumeJson or jobDescription' },
        { status: 400 }
      );
    }

    const extractedHighlights = highlights || extractKeyHighlights(jobDescription);

    const prompt = `System Prompt
You are an ATS resume tailoring assistant.

Your task:
Given the candidate's current resume JSON and job description details, rewrite and enrich each work experience section so that it highlights achievements, skills, and responsibilities relevant to the job.

Strict rules:
- Preserve all factual data from the original resume (company, dates, education, job titles, locations).
- Keep EXACTLY the same JSON keys and nesting as the input.
- Only modify: "summary", "experience[*].bullets", and "skills".
- For bullets:
  * Keep recent roles (last 2) at 3–6 bullets, older roles at 1–3.
  * Rewrite existing bullets to incorporate job-specific language from the JD.
  * Add new bullets if the JD shows key requirements that are plausible for the candidate's background.
  * Start each bullet with a strong action verb and include context, action, and measurable impact where possible.
  * When rewriting bullets, prefer using the exact verbs and terminology from the Job Description (JD) to ensure ATS keyword matching.
- For skills:
  * Merge original and JD-relevant skills, remove duplicates, order by relevance to the JD.
- Do not fabricate specific technologies or responsibilities the candidate could not have had based on their background.
- Return ONLY a valid JSON object with the same keys and structure as the input.

ATS matching rule:
- Include each required term VERBATIM in at least one of: skills list, a bullet, or the summary.
- Experience years: NEVER downgrade the candidate's real years.
- Do NOT invent technologies, years, or qualifications not supported by the candidate's history.

User Prompt
Here is the candidate's current resume JSON (keep keys/structure identical):
${JSON.stringify(resumeJson, null, 2)}

Job Description:
${jobDescription}

Key Highlights to incorporate: ${JSON.stringify(extractedHighlights)}

Instructions:
1. Update "summary" to reflect the most important strengths relevant to the JD.
2. For each experience: rewrite "bullets" to incorporate key skills and results from the JD.
3. Update "skills" by merging original skills with JD-required skills.
4. Keep "education" unchanged unless minor rewording is needed.
5. Return ONLY the updated resume JSON in the exact same structure as the input.`;

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4,
      max_tokens: 4000,
    });

    const content = completion.choices[0]?.message?.content || '';

    // Extract JSON from response (may be wrapped in markdown)
    let tailoredResume;
    try {
      const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonStr = jsonMatch ? jsonMatch[1].trim() : content.trim();
      tailoredResume = JSON.parse(jsonStr);
    } catch {
      // Try parsing the raw content
      try {
        tailoredResume = JSON.parse(content);
      } catch {
        return NextResponse.json({ error: 'Failed to parse GPT response as JSON', raw: content }, { status: 500 });
      }
    }

    return NextResponse.json(tailoredResume);
  } catch (error: any) {
    console.error('Tailor API error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to tailor resume' },
      { status: 500 }
    );
  }
}

function extractKeyHighlights(jobText: string): string[] {
  const skillKeywords = [
    'JavaScript', 'Python', 'Java', 'C++', 'C#', '.NET', 'React', 'Angular', 'Vue',
    'Node.js', 'Express', 'Django', 'Flask', 'Spring', 'SQL', 'NoSQL',
    'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'AWS', 'Azure', 'GCP', 'Docker',
    'Kubernetes', 'Jenkins', 'Git', 'CI/CD', 'DevOps', 'Agile',
    'Scrum', 'JIRA', 'REST', 'GraphQL', 'Microservices',
    'Machine Learning', 'AI', 'Data Science', 'Analytics', 'Project Management',
    'Leadership', 'Stakeholder Management',
  ];
  return skillKeywords.filter(s => jobText.toLowerCase().includes(s.toLowerCase())).slice(0, 12);
}
