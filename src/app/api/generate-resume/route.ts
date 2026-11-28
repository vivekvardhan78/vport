import { NextResponse } from "next/server";
import { z } from "zod";
import {
  AiProviderError,
  generateCompletion,
  getEnvAiConfig,
  hasAiCredentials,
} from "@/lib/ai/provider";
import { buildVerifiedPortfolioContext } from "@/lib/ai/rag";
import { getPublishedPortfolio } from "@/lib/portfolio-data";

const requestSchema = z.object({
  targetRole: z.string().trim().max(160).optional(),
  jobDescription: z.string().trim().min(15, "Please provide a job description or requirements.").max(15000),
});

export interface TailoredResumePayload {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  links: Array<{ label: string; url: string }>;
  tailoredSummary: string;
  relevantSkills: string[];
  experiences: Array<{
    jobTitle: string;
    company: string;
    duration: string;
    bullets: string[];
  }>;
  projects: Array<{
    title: string;
    category: string;
    technologies: string[];
    bullets: string[];
  }>;
  education: Array<{
    degree: string;
    institution: string;
    duration: string;
    grade: string;
  }>;
  certifications: string[];
  achievements: string[];
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid resume request" },
        { status: 400 }
      );
    }

    const portfolio = await getPublishedPortfolio();
    const profile = portfolio.profile;

    const baseResume: TailoredResumePayload = {
      fullName: profile?.full_name || "Vandana Vivek Vardhan",
      headline:
        parsed.data.targetRole?.trim() ||
        profile?.headline ||
        "Data Scientist | Machine Learning Engineer | Generative AI Engineer",
      email: profile?.email || "",
      phone: profile?.phone || "",
      location: profile?.location || "India",
      links: portfolio.socialLinks.map((l) => ({ label: l.label, url: l.url })),
      tailoredSummary:
        profile?.short_intro ||
        "Computer Science & Engineering (Data Science) undergraduate with experience in Generative AI, ML, and Full-Stack Development.",
      relevantSkills: portfolio.skillCategories.flatMap((c) =>
        (c.skills ?? []).map((s) => s.name)
      ),
      experiences: portfolio.experiences.map((e) => ({
        jobTitle: e.job_title,
        company: e.company,
        duration: `${e.start_date} – ${e.is_current ? "Present" : e.end_date ?? ""}`,
        bullets: e.responsibilities.slice(0, 3),
      })),
      projects: portfolio.projects.slice(0, 5).map((p) => ({
        title: p.title,
        category: p.category,
        technologies: (p.project_technologies ?? []).map((t) => t.name),
        bullets:
          p.key_features.length > 0
            ? p.key_features.slice(0, 3)
            : [p.short_description],
      })),
      education: portfolio.education.map((ed) => ({
        degree: `${ed.degree}${ed.branch ? ` in ${ed.branch}` : ""}`,
        institution: ed.institution,
        duration: `${ed.start_year} – ${ed.is_current ? "Present" : ed.end_year ?? ""}`,
        grade: ed.grade || "",
      })),
      certifications: portfolio.certifications.map(
        (c) => `${c.name} (${c.issuing_organization})`
      ),
      achievements: portfolio.achievements.map((a) => a.title),
    };

    const aiConfig = getEnvAiConfig({
      provider: portfolio.settings?.ai_provider,
      model: portfolio.settings?.ai_model,
    });

    if (hasAiCredentials(aiConfig.provider)) {
      try {
        const verifiedContext = buildVerifiedPortfolioContext(portfolio, []);
        const prompt = `You are generating a JD-tailored ATS resume strictly from VERIFIED PORTFOLIO DATA.
RULES:
1. NEVER invent skills, companies, projects, metrics, dates, or certifications.
2. Only select, prioritize, and rephrase verified facts from the portfolio to match the Target Role / Job Description.
3. Return STRICT JSON ONLY (no markdown fences) matching this exact schema:
{
  "tailoredSummary": string (2-3 crisp sentences aligning verified background to the JD),
  "relevantSkills": string[] (ordered by relevance to the JD, only from verified skills),
  "selectedProjectTitles": string[] (exact titles of the most relevant projects, max 4),
  "selectedExperienceCompanies": string[] (exact company names ordered by relevance)
}

TARGET ROLE: ${parsed.data.targetRole || "Infer from JD"}
JOB DESCRIPTION / REQUIREMENTS:
${parsed.data.jobDescription.slice(0, 4500)}

VERIFIED PORTFOLIO DATA:
${verifiedContext.slice(0, 6000)}`;

        const raw = await generateCompletion(
          [{ role: "user", content: prompt }],
          { ...aiConfig, temperature: 0.1 }
        );
        const cleaned = raw.replace(/```json|```/g, "").trim();
        const aiResult = JSON.parse(cleaned);

        if (typeof aiResult.tailoredSummary === "string" && aiResult.tailoredSummary.trim()) {
          baseResume.tailoredSummary = aiResult.tailoredSummary.trim();
        }
        if (Array.isArray(aiResult.relevantSkills) && aiResult.relevantSkills.length > 0) {
          const verifiedSet = new Set(baseResume.relevantSkills.map((s) => s.toLowerCase()));
          const filtered = aiResult.relevantSkills.filter(
            (s: unknown) => typeof s === "string" && verifiedSet.has(s.toLowerCase())
          );
          if (filtered.length > 0) {
            baseResume.relevantSkills = filtered;
          }
        }
        if (Array.isArray(aiResult.selectedProjectTitles) && aiResult.selectedProjectTitles.length > 0) {
          const order = aiResult.selectedProjectTitles.map((t: string) => t.toLowerCase());
          baseResume.projects.sort((a, b) => {
            const ia = order.indexOf(a.title.toLowerCase());
            const ib = order.indexOf(b.title.toLowerCase());
            return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
          });
          baseResume.projects = baseResume.projects.slice(0, 4);
        }
        if (Array.isArray(aiResult.selectedExperienceCompanies) && aiResult.selectedExperienceCompanies.length > 0) {
          const order = aiResult.selectedExperienceCompanies.map((c: string) => c.toLowerCase());
          baseResume.experiences.sort((a, b) => {
            const ia = order.indexOf(a.company.toLowerCase());
            const ib = order.indexOf(b.company.toLowerCase());
            return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
          });
        }
      } catch (err) {
        if (err instanceof AiProviderError) {
          console.warn("AI tailoring fallback to deterministic resume:", err.message);
        }
      }
    }

    return NextResponse.json({ resume: baseResume });
  } catch (error) {
    console.error("Generate resume API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate tailored resume" },
      { status: 500 }
    );
  }
}
