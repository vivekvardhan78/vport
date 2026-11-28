import { NextResponse } from "next/server";
import { getPublishedPortfolio } from "@/lib/portfolio-data";
import {
  generateCompletion,
  getEnvAiConfig,
  hasAiCredentials,
} from "@/lib/ai/provider";
import {
  computeWeightedEvaluation,
  extractRequirementsHeuristic,
  type ExtractedJobRequirements,
} from "@/lib/ai/scoring";
import { buildVerifiedPortfolioContext } from "@/lib/ai/rag";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasSupabaseEnv } from "@/lib/supabase/server";

async function extractTextFromFile(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const name = file.name.toLowerCase();

  if (name.endsWith(".pdf") || file.type === "application/pdf") {
    const pdfParse = (await import("pdf-parse")).default;
    const parsed = await pdfParse(buffer);
    return parsed.text || "";
  }

  if (
    name.endsWith(".docx") ||
    file.type ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return result.value || "";
  }

  if (name.endsWith(".txt") || name.endsWith(".md") || file.type.startsWith("text/")) {
    return buffer.toString("utf-8");
  }

  throw new Error("Unsupported file format. Please upload a PDF, DOCX, or TXT file.");
}

export async function POST(req: Request) {
  try {
    const portfolio = await getPublishedPortfolio();
    const settings = portfolio.settings;

    if (settings && !settings.enable_jd_evaluation) {
      return NextResponse.json(
        { error: "Job Description evaluation is currently disabled by the administrator." },
        { status: 403 }
      );
    }

    let jobDescription = "";
    let targetRole = "";
    let sourceFilename: string | null = null;

    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      const text = formData.get("jobDescription");
      const role = formData.get("targetRole");

      targetRole = typeof role === "string" ? role.trim() : "";
      if (typeof text === "string" && text.trim()) {
        jobDescription = text.trim();
      }

      if (file instanceof File && file.size > 0) {
        if (file.size > 5 * 1024 * 1024) {
          return NextResponse.json(
            { error: "File exceeds the 5 MB limit." },
            { status: 400 }
          );
        }
        sourceFilename = file.name;
        const extracted = await extractTextFromFile(file);
        jobDescription = [jobDescription, extracted.trim()].filter(Boolean).join("\n\n");
      }
    } else {
      const json = await req.json();
      jobDescription = typeof json.jobDescription === "string" ? json.jobDescription.trim() : "";
      targetRole = typeof json.targetRole === "string" ? json.targetRole.trim() : "";
    }

    if (jobDescription.length < 30) {
      return NextResponse.json(
        { error: "Please provide a job description of at least 30 characters (paste text or upload PDF/DOCX)." },
        { status: 400 }
      );
    }

    const aiConfig = getEnvAiConfig({
      provider: settings?.ai_provider,
      model: settings?.ai_model,
    });

    // Step 1: Extract structured JD requirements (LLM if configured, otherwise heuristic)
    let requirements: ExtractedJobRequirements = extractRequirementsHeuristic(
      jobDescription,
      targetRole
    );

    if (hasAiCredentials(aiConfig.provider)) {
      try {
        const extractionPrompt = `Extract structured requirements from this Job Description as strict JSON only (no markdown fences).
Schema:
{
  "targetRole": string,
  "requiredSkills": string[],
  "preferredSkills": string[],
  "domainKeywords": string[],
  "educationKeywords": string[]
}
Target role hint: ${targetRole || "Infer from JD"}
Job Description:
${jobDescription.slice(0, 6000)}`;

        const rawJson = await generateCompletion(
          [{ role: "user", content: extractionPrompt }],
          { ...aiConfig, temperature: 0 }
        );
        const cleaned = rawJson.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed.requiredSkills)) {
          requirements = {
            targetRole: parsed.targetRole || targetRole || "Target Role",
            requiredSkills: parsed.requiredSkills.slice(0, 20),
            preferredSkills: Array.isArray(parsed.preferredSkills)
              ? parsed.preferredSkills.slice(0, 15)
              : [],
            domainKeywords: Array.isArray(parsed.domainKeywords)
              ? parsed.domainKeywords.slice(0, 20)
              : [],
            educationKeywords: Array.isArray(parsed.educationKeywords)
              ? parsed.educationKeywords.slice(0, 5)
              : [],
          };
        }
      } catch (err) {
        console.warn("LLM requirement extraction fallback to heuristic:", err);
      }
    }

    // Step 2: Deterministic transparent weighted scoring (LLM does NOT invent the score)
    const evaluation = computeWeightedEvaluation(
      portfolio,
      requirements,
      settings?.scoring_weights
    );

    // Step 3: Optional LLM qualitative synthesis strictly bounded by the computed evaluation & verified portfolio
    if (hasAiCredentials(aiConfig.provider)) {
      try {
        const verifiedContext = buildVerifiedPortfolioContext(portfolio, []);
        const explainPrompt = `You are explaining a pre-computed, evidence-based Job Description compatibility evaluation.
DO NOT change the compatibility_score (${evaluation.compatibility_score}) or invent any skills, projects, or metrics.
Given the VERIFIED PORTFOLIO DATA and the COMPUTED EVALUATION, return strict JSON only with two keys:
{
  "potential_concerns": string[],
  "interview_recommendation": string
}
Keep concerns honest and specific to missing skills or unverified areas. Never guarantee hiring or auto-reject.

VERIFIED PORTFOLIO:
${verifiedContext.slice(0, 5000)}

COMPUTED EVALUATION:
${JSON.stringify({
  targetRole: requirements.targetRole,
  compatibility_score: evaluation.compatibility_score,
  suitability_label: evaluation.suitability_label,
  missing_skills: evaluation.missing_skills,
  relevant_projects: evaluation.relevant_project_evidence,
})}`;

        const rawExplain = await generateCompletion(
          [{ role: "user", content: explainPrompt }],
          { ...aiConfig, temperature: 0.1 }
        );
        const cleaned = rawExplain.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(cleaned);
        if (Array.isArray(parsed.potential_concerns) && parsed.potential_concerns.length > 0) {
          evaluation.potential_concerns = parsed.potential_concerns;
        }
        if (typeof parsed.interview_recommendation === "string" && parsed.interview_recommendation.trim()) {
          evaluation.interview_recommendation = parsed.interview_recommendation.trim();
        }
      } catch (err) {
        console.warn("LLM explanation synthesis skipped, using deterministic output:", err);
      }
    }

    // Step 4: Persist evaluation to Supabase if service role is available
    if (hasSupabaseEnv() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const admin = createAdminClient();
        await admin.from("job_evaluations").insert({
          target_role: requirements.targetRole,
          job_description: jobDescription.slice(0, 20000),
          source_filename: sourceFilename,
          compatibility_score: evaluation.compatibility_score,
          suitability_label: evaluation.suitability_label,
          score_breakdown: evaluation.score_breakdown,
          evaluation_result: evaluation,
        });
      } catch (dbErr) {
        console.warn("Failed to log job evaluation:", dbErr);
      }
    }

    return NextResponse.json({
      targetRole: requirements.targetRole,
      evaluation,
    });
  } catch (error) {
    console.error("Evaluate JD API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to evaluate job description" },
      { status: 500 }
    );
  }
}
