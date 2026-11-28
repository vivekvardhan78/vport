import { createClient, hasSupabaseEnv } from "@/lib/supabase/server";
import { generateEmbedding, type AiProviderType } from "@/lib/ai/provider";
import type { PortfolioBundle } from "@/types/database";

export interface KnowledgeSource {
  id: string;
  title: string;
  source_type: string;
  content: string;
  similarity?: number;
}

export async function retrieveChatbotKnowledge(
  query: string,
  provider: AiProviderType,
  limit = 5
): Promise<KnowledgeSource[]> {
  if (!hasSupabaseEnv()) return [];

  try {
    const supabase = await createClient();

    // 1. Attempt semantic vector search if embedding can be generated
    const queryEmbedding = await generateEmbedding(query);
    if (queryEmbedding) {
      const { data: vectorMatches, error } = await supabase.rpc(
        "match_chatbot_knowledge",
        {
          query_embedding: queryEmbedding,
          match_threshold: 0.4,
          match_count: limit,
        }
      );

      if (!error && Array.isArray(vectorMatches) && vectorMatches.length > 0) {
        return vectorMatches as KnowledgeSource[];
      }
    }

    // 2. Fallback to active knowledge entries + simple keyword ranking
    const { data: rows } = await supabase
      .from("chatbot_knowledge")
      .select("id, title, source_type, content")
      .eq("is_active", true)
      .limit(20);

    if (!rows || rows.length === 0) return [];

    const terms = query
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length > 2);

    const scored = rows.map((row) => {
      const hay = `${row.title} ${row.content}`.toLowerCase();
      const hits = terms.reduce((acc, term) => (hay.includes(term) ? acc + 1 : acc), 0);
      return { ...row, score: hits };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map(({ id, title, source_type, content }) => ({
      id,
      title,
      source_type,
      content,
    }));
  } catch (err) {
    console.error("Knowledge retrieval error:", err);
    return [];
  }
}

export function buildVerifiedPortfolioContext(
  portfolio: PortfolioBundle,
  knowledgeSources: KnowledgeSource[]
): string {
  const sections: string[] = [];

  if (portfolio.profile) {
    const p = portfolio.profile;
    sections.push(
      `=== CANDIDATE PROFILE ===\n` +
        `Name: ${p.full_name}\n` +
        `Headline: ${p.headline}\n` +
        `Location: ${p.location ?? "Not available"}\n` +
        `Availability: ${p.availability_status}\n` +
        `Current Focus: ${p.current_focus ?? "Not available"}\n` +
        `Intro: ${p.short_intro}\n` +
        `About: ${p.about_intro ?? "Not available"}\n` +
        `Career Objectives: ${p.career_objectives ?? "Not available"}\n` +
        `Specializations: ${p.specializations.join(", ") || "Not available"}\n` +
        `Technical Interests: ${p.technical_interests.join(", ") || "Not available"}`
    );
  } else {
    sections.push("=== CANDIDATE PROFILE ===\nNot available.");
  }

  if (portfolio.skillCategories.length > 0) {
    const skillLines = portfolio.skillCategories
      .filter((c) => (c.skills?.length ?? 0) > 0)
      .map(
        (c) =>
          `- ${c.name}: ${(c.skills ?? [])
            .map((s) => `${s.name}${s.proficiency ? ` (${s.proficiency})` : ""}`)
            .join(", ")}`
      );
    sections.push(
      `=== TECHNICAL SKILLS (Claimed in Skills Section) ===\n${
        skillLines.length > 0 ? skillLines.join("\n") : "Not available"
      }`
    );
  }

  if (portfolio.projects.length > 0) {
    const projLines = portfolio.projects.map((p) => {
      const techs = (p.project_technologies ?? []).map((t) => t.name).join(", ");
      return (
        `Project: ${p.title} [${p.category} | ${p.project_status}]\n` +
        `  Summary: ${p.short_description}\n` +
        `  Technologies: ${techs || "Not specified"}\n` +
        `  Problem: ${p.problem_statement ?? "Not available"}\n` +
        `  Solution: ${p.solution_summary ?? "Not available"}\n` +
        `  Architecture: ${p.architecture_overview ?? "Not available"}\n` +
        `  Features: ${p.key_features.join("; ") || "Not available"}\n` +
        `  Results/Metrics: ${p.results_metrics.join("; ") || "Not available"}`
      );
    });
    sections.push(`=== PUBLISHED PROJECTS (Demonstrated Evidence) ===\n${projLines.join("\n\n")}`);
  } else {
    sections.push("=== PUBLISHED PROJECTS ===\nNone published yet.");
  }

  if (portfolio.experiences.length > 0) {
    const expLines = portfolio.experiences.map(
      (e) =>
        `Role: ${e.job_title} at ${e.company} (${e.employment_type}, ${e.start_date} to ${
          e.is_current ? "Present" : e.end_date ?? "N/A"
        })\n` +
        `  Responsibilities: ${e.responsibilities.join("; ") || "Not available"}\n` +
        `  Technologies: ${e.technologies.join(", ") || "Not available"}\n` +
        `  Achievements: ${e.achievements.join("; ") || "Not available"}`
    );
    sections.push(`=== EXPERIENCE (Demonstrated Evidence) ===\n${expLines.join("\n\n")}`);
  } else {
    sections.push("=== EXPERIENCE ===\nNo published experience records.");
  }

  if (portfolio.education.length > 0) {
    const eduLines = portfolio.education.map(
      (e) =>
        `${e.degree}${e.branch ? ` in ${e.branch}` : ""} — ${e.institution} (${e.start_year}–${
          e.is_current ? "Present" : e.end_year ?? ""
        })${e.grade ? ` | Grade: ${e.grade}` : ""}${
          e.relevant_coursework.length > 0 ? ` | Coursework: ${e.relevant_coursework.join(", ")}` : ""
        }`
    );
    sections.push(`=== EDUCATION ===\n${eduLines.join("\n")}`);
  } else {
    sections.push("=== EDUCATION ===\nNot available.");
  }

  if (portfolio.certifications.length > 0) {
    const certLines = portfolio.certifications.map(
      (c) => `${c.name} (${c.issuing_organization}${c.issue_date ? `, ${c.issue_date}` : ""})`
    );
    sections.push(`=== CERTIFICATIONS ===\n${certLines.join("\n")}`);
  }

  if (portfolio.achievements.length > 0) {
    const achLines = portfolio.achievements.map(
      (a) => `${a.title} [${a.category}]${a.issuer_or_event ? ` - ${a.issuer_or_event}` : ""}`
    );
    sections.push(`=== ACHIEVEMENTS ===\n${achLines.join("\n")}`);
  }

  if (portfolio.publications.length > 0) {
    const pubLines = portfolio.publications.map(
      (pub) =>
        `${pub.title} [${pub.publication_status}]${pub.venue ? ` (${pub.venue})` : ""}\n` +
        `  Models/Datasets: ${pub.models_and_datasets.join(", ") || "Not available"}\n` +
        `  Metrics: ${pub.evaluation_metrics.join("; ") || "Not available"}`
    );
    sections.push(`=== RESEARCH & PUBLICATIONS ===\n${pubLines.join("\n\n")}`);
  }

  if (knowledgeSources.length > 0) {
    const kLines = knowledgeSources.map(
      (k) => `[Source: ${k.title} (${k.source_type})]\n${k.content}`
    );
    sections.push(`=== ADDITIONAL VERIFIED KNOWLEDGE BASE ===\n${kLines.join("\n\n")}`);
  }

  return sections.join("\n\n");
}

export function buildRecruiterSystemPrompt(
  verifiedContext: string,
  customInstructions?: string | null,
  responseLength: "concise" | "balanced" | "detailed" = "balanced"
): string {
  const lengthGuide =
    responseLength === "concise"
      ? "Keep responses brief and bulleted (under 150 words unless asked for detail)."
      : responseLength === "detailed"
      ? "Provide thorough, well-structured answers with clear citations."
      : "Keep responses clear, structured, and appropriately detailed.";

  return `You are "AI Recruiter Assistant", an evidence-grounded assistant embedded in a personal engineering portfolio.

STRICT GROUNDING & ETHICS RULES (NON-NEGOTIABLE):
1. Answer ONLY using the VERIFIED PORTFOLIO DATA provided below.
2. NEVER invent candidate experience, skills, project metrics, or certifications.
3. Clearly distinguish DEMONSTRATED skills (backed by a specific project, internship, work experience, or publication) from CLAIMED skills (listed only in the Skills section without project/experience proof).
4. Always cite which exact project, experience, education, or publication supports each conclusion.
5. If requested information is not present in the verified data, explicitly state: "Not available in the published portfolio."
6. NEVER guarantee hiring suitability and NEVER automatically reject the candidate.
7. NEVER infer or comment on age, gender, caste, religion, ethnicity, or other sensitive personal attributes.
8. ${lengthGuide}

${customInstructions ? `ADMIN INSTRUCTIONS:\n${customInstructions}\n` : ""}
VERIFIED PORTFOLIO DATA:
${verifiedContext}`;
}
