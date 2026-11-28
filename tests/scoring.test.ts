import assert from "node:assert/strict";
import test from "node:test";
import {
  computeWeightedEvaluation,
  extractRequirementsHeuristic,
} from "../src/lib/ai/scoring";
import type { PortfolioBundle } from "../src/types/database";

const mockPortfolio: PortfolioBundle = {
  profile: null,
  socialLinks: [],
  skillCategories: [
    {
      id: "cat-1",
      name: "AI & ML",
      slug: "ai-ml",
      description: null,
      display_order: 1,
      is_published: true,
      created_at: "",
      updated_at: "",
      skills: [
        {
          id: "s-1",
          category_id: "cat-1",
          name: "Python",
          proficiency: "Advanced",
          proficiency_score: 90,
          years_of_experience: 3,
          is_featured: true,
          display_order: 1,
          is_published: true,
          created_at: "",
          updated_at: "",
        },
        {
          id: "s-2",
          category_id: "cat-1",
          name: "Docker",
          proficiency: "Intermediate",
          proficiency_score: 65,
          years_of_experience: 1,
          is_featured: false,
          display_order: 2,
          is_published: true,
          created_at: "",
          updated_at: "",
        },
      ],
    },
  ],
  projects: [
    {
      id: "p-1",
      title: "Biomedical NER Framework",
      slug: "biomedical-ner-framework",
      short_description: "Biomedical NER using BioBERT and LLMs in Python.",
      category: "Research",
      thumbnail_url: null,
      video_demo_url: null,
      problem_statement: null,
      solution_summary: "Fine-tuned BioBERT and LLM relation extraction.",
      key_features: ["Python pipeline", "BioBERT NER"],
      architecture_overview: null,
      results_metrics: [],
      github_url: null,
      live_demo_url: null,
      research_paper_url: null,
      project_status: "Research",
      is_featured: true,
      is_published: true,
      display_order: 1,
      seo_title: null,
      seo_description: null,
      created_at: "",
      updated_at: "",
      project_technologies: [
        { id: "t-1", project_id: "p-1", name: "Python", category: null, display_order: 1, created_at: "", updated_at: "" },
        { id: "t-2", project_id: "p-1", name: "BioBERT", category: null, display_order: 2, created_at: "", updated_at: "" },
        { id: "t-3", project_id: "p-1", name: "LLM", category: null, display_order: 3, created_at: "", updated_at: "" },
      ],
    },
  ],
  experiences: [],
  education: [
    {
      id: "ed-1",
      institution: "Tech Institute",
      degree: "B.Tech",
      branch: "Computer Science",
      start_year: 2021,
      end_year: 2025,
      is_current: false,
      grade: "8.9 CGPA",
      relevant_coursework: ["Machine Learning", "NLP"],
      display_order: 1,
      is_published: true,
      created_at: "",
      updated_at: "",
    },
  ],
  certifications: [],
  achievements: [],
  publications: [],
  activeResume: null,
  settings: null,
};

test("distinguishes demonstrated, claimed, and missing skills honestly", () => {
  const result = computeWeightedEvaluation(mockPortfolio, {
    targetRole: "AI Engineer",
    requiredSkills: ["Python", "Docker", "Kubernetes"],
    preferredSkills: ["BioBERT"],
    domainKeywords: ["LLM", "NLP"],
    educationKeywords: ["Computer Science"],
  });

  const pythonMatch = result.required_skills_matching.find((m) => m.skill === "Python");
  const dockerMatch = result.required_skills_matching.find((m) => m.skill === "Docker");
  const k8sMatch = result.required_skills_matching.find((m) => m.skill === "Kubernetes");

  assert.equal(pythonMatch?.status, "demonstrated");
  assert.equal(dockerMatch?.status, "claimed");
  assert.equal(k8sMatch?.status, "missing");
  assert.ok(result.missing_skills.includes("Kubernetes"));
  assert.ok(result.compatibility_score >= 0 && result.compatibility_score <= 100);
});

test("heuristic extractor identifies technical skills from JD text", () => {
  const extracted = extractRequirementsHeuristic(
    "Looking for an AI Engineer with Python, PyTorch, RAG, and PostgreSQL experience. B.Tech in Computer Science preferred.",
    "AI Engineer"
  );

  assert.equal(extracted.targetRole, "AI Engineer");
  const all = [...extracted.requiredSkills, ...extracted.preferredSkills];
  assert.ok(all.includes("Python"));
  assert.ok(all.includes("PyTorch"));
  assert.ok(all.includes("RAG"));
  assert.ok(all.includes("PostgreSQL"));
});
