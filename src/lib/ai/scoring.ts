import type {
  JobEvaluationResult,
  PortfolioBundle,
  ScoringWeights,
} from "@/types/database";

export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  required_skills: 40,
  relevant_projects: 25,
  relevant_experience: 15,
  education: 10,
  preferred_skills: 10,
};

export interface ExtractedJobRequirements {
  targetRole: string;
  requiredSkills: string[];
  preferredSkills: string[];
  domainKeywords: string[];
  educationKeywords: string[];
}

function normalizeToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9+.#]/g, " ").replace(/\s+/g, " ").trim();
}

function textContainsSkill(haystack: string, skill: string): boolean {
  const normHaystack = ` ${normalizeToken(haystack)} `;
  const normSkill = normalizeToken(skill);
  if (!normSkill) return false;
  return normHaystack.includes(` ${normSkill} `) || normHaystack.includes(normSkill);
}

/**
 * Deterministic fallback extractor when no LLM is available or as a supplement.
 */
export function extractRequirementsHeuristic(
  jobDescription: string,
  targetRole?: string
): ExtractedJobRequirements {
  const commonSkills = [
    "Python", "TypeScript", "JavaScript", "Java", "C++", "SQL", "React", "Next.js",
    "Node.js", "FastAPI", "Django", "Flask", "PostgreSQL", "Supabase", "MongoDB",
    "Redis", "Docker", "Kubernetes", "AWS", "GCP", "Azure", "PyTorch", "TensorFlow",
    "Scikit-learn", "LangChain", "RAG", "LLM", "NLP", "Transformers", "Hugging Face",
    "BioBERT", "ESP32", "Firebase", "Git", "CI/CD", "MLOps", "Tailwind CSS",
    "Data Science", "Machine Learning", "Deep Learning", "Vector Database", "pgvector",
  ];

  const found = commonSkills.filter((skill) => textContainsSkill(jobDescription, skill));
  const splitIdx = Math.ceil(found.length * 0.7);

  const eduKeywords: string[] = [];
  if (/b\.?tech|bachelor|b\.?s\.?|computer science|engineering/i.test(jobDescription)) {
    eduKeywords.push("Computer Science / Engineering Degree");
  }
  if (/master|m\.?tech|m\.?s\.?|phd/i.test(jobDescription)) {
    eduKeywords.push("Master's / Advanced Degree");
  }

  return {
    targetRole: targetRole?.trim() || "Target Technical Role",
    requiredSkills: found.slice(0, splitIdx),
    preferredSkills: found.slice(splitIdx),
    domainKeywords: found,
    educationKeywords: eduKeywords,
  };
}

/**
 * Computes a transparent, evidence-based weighted compatibility evaluation
 * strictly from verified portfolio data. Never invents skills or metrics.
 */
export function computeWeightedEvaluation(
  portfolio: PortfolioBundle,
  requirements: ExtractedJobRequirements,
  rawWeights?: Partial<ScoringWeights>
): JobEvaluationResult {
  const weights: ScoringWeights = {
    required_skills: rawWeights?.required_skills ?? DEFAULT_SCORING_WEIGHTS.required_skills,
    relevant_projects: rawWeights?.relevant_projects ?? DEFAULT_SCORING_WEIGHTS.relevant_projects,
    relevant_experience: rawWeights?.relevant_experience ?? DEFAULT_SCORING_WEIGHTS.relevant_experience,
    education: rawWeights?.education ?? DEFAULT_SCORING_WEIGHTS.education,
    preferred_skills: rawWeights?.preferred_skills ?? DEFAULT_SCORING_WEIGHTS.preferred_skills,
  };

  const totalWeight =
    weights.required_skills +
    weights.relevant_projects +
    weights.relevant_experience +
    weights.education +
    weights.preferred_skills || 100;

  // Gather verified evidence corpora
  const projectCorpora = portfolio.projects.map((p) => ({
    title: p.title,
    text: [
      p.title,
      p.category,
      p.short_description,
      p.problem_statement,
      p.solution_summary,
      p.architecture_overview,
      ...(p.key_features ?? []),
      ...(p.project_technologies ?? []).map((t) => t.name),
    ]
      .filter(Boolean)
      .join(" "),
  }));

  const experienceCorpora = portfolio.experiences.map((e) => ({
    role: e.job_title,
    company: e.company,
    text: [
      e.job_title,
      e.company,
      e.employment_type,
      ...e.responsibilities,
      ...e.technologies,
      ...e.achievements,
    ]
      .filter(Boolean)
      .join(" "),
  }));

  const publicationCorpora = portfolio.publications.map((pub) => ({
    title: pub.title,
    text: [
      pub.title,
      pub.abstract,
      pub.methodology,
      ...pub.models_and_datasets,
    ]
      .filter(Boolean)
      .join(" "),
  }));

  const claimedSkillNames = portfolio.skillCategories.flatMap((c) =>
    (c.skills ?? []).map((s) => s.name)
  );

  const evaluateSkill = (skill: string) => {
    const matchingProject = projectCorpora.find((p) => textContainsSkill(p.text, skill));
    if (matchingProject) {
      return {
        skill,
        status: "demonstrated" as const,
        evidence: `Demonstrated in project "${matchingProject.title}"`,
      };
    }
    const matchingExp = experienceCorpora.find((e) => textContainsSkill(e.text, skill));
    if (matchingExp) {
      return {
        skill,
        status: "demonstrated" as const,
        evidence: `Demonstrated in ${matchingExp.role} at ${matchingExp.company}`,
      };
    }
    const matchingPub = publicationCorpora.find((pub) => textContainsSkill(pub.text, skill));
    if (matchingPub) {
      return {
        skill,
        status: "demonstrated" as const,
        evidence: `Demonstrated in research "${matchingPub.title}"`,
      };
    }
    const claimed = claimedSkillNames.find((s) => textContainsSkill(s, skill));
    if (claimed) {
      return {
        skill,
        status: "claimed" as const,
        evidence: `Listed in Technical Skills (${claimed}); no linked project/experience evidence found`,
      };
    }
    return {
      skill,
      status: "missing" as const,
      evidence: "Not available in published portfolio",
    };
  };

  const reqMatches = requirements.requiredSkills.map(evaluateSkill);
  const prefMatches = requirements.preferredSkills.map(evaluateSkill);

  // Demonstrated skills earn 100%, claimed-only earn 60%, missing earn 0%
  const scoreSkillList = (list: ReturnType<typeof evaluateSkill>[]) => {
    if (list.length === 0) return 50; // Neutral if JD didn't specify skills
    const points = list.reduce((acc, item) => {
      if (item.status === "demonstrated") return acc + 1;
      if (item.status === "claimed") return acc + 0.6;
      return acc;
    }, 0);
    return Math.round((points / list.length) * 100);
  };

  const reqSkillScore = scoreSkillList(reqMatches);
  const prefSkillScore = scoreSkillList(prefMatches);

  // Relevant projects score
  const keywords = [
    ...requirements.requiredSkills,
    ...requirements.preferredSkills,
    ...requirements.domainKeywords,
  ];
  const relevantProjects = projectCorpora
    .map((p) => {
      const hits = keywords.filter((kw) => textContainsSkill(p.text, kw));
      return { project: p.title, hits };
    })
    .filter((item) => item.hits.length > 0)
    .sort((a, b) => b.hits.length - a.hits.length);

  const projectScore =
    portfolio.projects.length === 0
      ? 0
      : Math.min(100, Math.round((relevantProjects.length / Math.max(1, Math.min(3, portfolio.projects.length))) * 100));

  // Relevant experience score
  const relevantExperience = experienceCorpora
    .map((e) => {
      const hits = keywords.filter((kw) => textContainsSkill(e.text, kw));
      return { role: e.role, company: e.company, hits };
    })
    .filter((item) => item.hits.length > 0);

  const experienceScore =
    portfolio.experiences.length === 0
      ? 0
      : relevantExperience.length > 0
      ? Math.min(100, 60 + relevantExperience.length * 20)
      : 35;

  // Education score
  const eduText = portfolio.education
    .map((e) => `${e.degree} ${e.branch ?? ""} ${e.institution} ${e.relevant_coursework.join(" ")}`)
    .join(" ");
  const educationScore =
    portfolio.education.length === 0
      ? 0
      : requirements.educationKeywords.length === 0
      ? 80
      : requirements.educationKeywords.some((k) =>
          k.split("/").some((part) => textContainsSkill(eduText, part.trim()))
        )
      ? 90
      : 65;

  const weightedReq = (reqSkillScore * weights.required_skills) / totalWeight;
  const weightedProj = (projectScore * weights.relevant_projects) / totalWeight;
  const weightedExp = (experienceScore * weights.relevant_experience) / totalWeight;
  const weightedEdu = (educationScore * weights.education) / totalWeight;
  const weightedPref = (prefSkillScore * weights.preferred_skills) / totalWeight;

  const compatibilityScore = Math.min(
    100,
    Math.max(0, Math.round(weightedReq + weightedProj + weightedExp + weightedEdu + weightedPref))
  );

  const suitabilityLabel =
    compatibilityScore >= 80
      ? "Strong Match"
      : compatibilityScore >= 65
      ? "Good Match"
      : compatibilityScore >= 45
      ? "Moderate Match"
      : "Partial / Low Match";

  const missingSkills = [
    ...reqMatches.filter((m) => m.status === "missing").map((m) => m.skill),
    ...prefMatches.filter((m) => m.status === "missing").map((m) => m.skill),
  ];

  const concerns: string[] = [];
  if (portfolio.projects.length === 0) {
    concerns.push("No published projects available in the portfolio for verification.");
  }
  if (portfolio.experiences.length === 0) {
    concerns.push("No published work or internship experience records available.");
  }
  if (missingSkills.length > 0) {
    concerns.push(`Missing verified evidence for: ${missingSkills.slice(0, 6).join(", ")}.`);
  }

  const recommendation =
    compatibilityScore >= 65
      ? "Consider inviting the candidate for an initial technical interview, subject to verification of demonstrated projects and missing skills."
      : "Review the candidate's relevant projects and potential skill gaps before deciding on next steps.";

  return {
    compatibility_score: compatibilityScore,
    suitability_label: suitabilityLabel,
    score_breakdown: {
      required_skills: {
        score: reqSkillScore,
        weight: weights.required_skills,
        weighted: Number(weightedReq.toFixed(1)),
      },
      relevant_projects: {
        score: projectScore,
        weight: weights.relevant_projects,
        weighted: Number(weightedProj.toFixed(1)),
      },
      relevant_experience: {
        score: experienceScore,
        weight: weights.relevant_experience,
        weighted: Number(weightedExp.toFixed(1)),
      },
      education: {
        score: educationScore,
        weight: weights.education,
        weighted: Number(weightedEdu.toFixed(1)),
      },
      preferred_skills: {
        score: prefSkillScore,
        weight: weights.preferred_skills,
        weighted: Number(weightedPref.toFixed(1)),
      },
    },
    required_skills_matching: reqMatches,
    preferred_skills_matching: prefMatches,
    relevant_project_evidence: relevantProjects.map((p) => ({
      project: p.project,
      relevance: `Matches: ${p.hits.join(", ")}`,
    })),
    relevant_experience: relevantExperience.map((e) => ({
      role: e.role,
      company: e.company,
      relevance: `Matches: ${e.hits.join(", ")}`,
    })),
    educational_relevance:
      portfolio.education.length > 0
        ? portfolio.education
            .map((e) => `${e.degree}${e.branch ? ` in ${e.branch}` : ""} at ${e.institution}`)
            .join("; ")
        : "Not available",
    missing_skills: missingSkills,
    potential_concerns: concerns,
    interview_recommendation: recommendation,
    disclaimer:
      "This compatibility score is an indicative, evidence-based comparison against published portfolio records — not a hiring prediction or automated rejection.",
  };
}
