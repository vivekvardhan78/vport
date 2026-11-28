export type ProjectCategory =
  | "AI/ML"
  | "Generative AI"
  | "Full Stack"
  | "Data Science"
  | "Data Engineering"
  | "Research"
  | "IoT";

export type ProjectStatus = "Completed" | "In Progress" | "Research" | "Archived";

export type SkillProficiency = "Beginner" | "Intermediate" | "Advanced" | "Expert";

export type EmploymentType =
  | "Full-time"
  | "Part-time"
  | "Internship"
  | "Contract"
  | "Freelance"
  | "Research";

export type AchievementCategory =
  | "Hackathon"
  | "Research"
  | "Competition"
  | "Award"
  | "Leadership"
  | "Other";

export type PublicationStatus =
  | "Published"
  | "Accepted"
  | "Under Review"
  | "Preprint"
  | "Draft";

export interface Profile {
  id: string;
  full_name: string;
  headline: string;
  short_intro: string;
  current_focus: string | null;
  location: string | null;
  availability_status: string;
  is_available: boolean;
  email: string | null;
  phone: string | null;
  profile_image_url: string | null;
  about_intro: string | null;
  career_objectives: string | null;
  technical_interests: string[];
  specializations: string[];
  education_summary: string | null;
  philosophy: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialLink {
  id: string;
  profile_id: string | null;
  platform: string;
  label: string;
  url: string;
  icon: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface SkillCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  skills?: Skill[];
}

export interface Skill {
  id: string;
  category_id: string;
  name: string;
  proficiency: SkillProficiency | null;
  proficiency_score: number | null;
  years_of_experience: number | null;
  is_featured: boolean;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  category: ProjectCategory;
  thumbnail_url: string | null;
  video_demo_url: string | null;
  problem_statement: string | null;
  solution_summary: string | null;
  key_features: string[];
  architecture_overview: string | null;
  results_metrics: string[];
  github_url: string | null;
  live_demo_url: string | null;
  research_paper_url: string | null;
  project_status: ProjectStatus;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
  project_images?: ProjectImage[];
  project_technologies?: ProjectTechnology[];
}

export interface ProjectImage {
  id: string;
  project_id: string;
  image_url: string;
  caption: string | null;
  alt_text: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProjectTechnology {
  id: string;
  project_id: string;
  name: string;
  category: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface Experience {
  id: string;
  company: string;
  job_title: string;
  employment_type: EmploymentType;
  location: string | null;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  responsibilities: string[];
  technologies: string[];
  achievements: string[];
  proof_url: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Education {
  id: string;
  institution: string;
  degree: string;
  branch: string | null;
  start_year: number;
  end_year: number | null;
  is_current: boolean;
  grade: string | null;
  relevant_coursework: string[];
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Certification {
  id: string;
  name: string;
  issuing_organization: string;
  issue_date: string | null;
  expiry_date: string | null;
  credential_id: string | null;
  credential_url: string | null;
  certificate_file_url: string | null;
  certificate_file_type: "image" | "pdf" | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Achievement {
  id: string;
  title: string;
  category: AchievementCategory;
  issuer_or_event: string | null;
  achieved_date: string | null;
  description: string | null;
  proof_url: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Publication {
  id: string;
  title: string;
  abstract: string | null;
  objectives: string[];
  methodology: string | null;
  models_and_datasets: string[];
  evaluation_metrics: string[];
  publication_status: PublicationStatus;
  venue: string | null;
  publication_date: string | null;
  paper_url: string | null;
  document_url: string | null;
  github_url: string | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Resume {
  id: string;
  title: string;
  version_label: string;
  file_url: string;
  file_name: string;
  file_size_bytes: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  sender_name: string;
  sender_email: string;
  company: string | null;
  subject: string;
  message: string;
  status: "unread" | "read" | "archived";
  created_at: string;
  updated_at: string;
}

export interface ChatbotKnowledge {
  id: string;
  title: string;
  source_type: "document" | "faq" | "resume" | "project_doc" | "candidate_note";
  content: string;
  file_url: string | null;
  metadata: Record<string, unknown>;
  is_active: boolean;
  last_indexed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ScoringWeights {
  required_skills: number;
  relevant_projects: number;
  relevant_experience: number;
  education: number;
  preferred_skills: number;
}

export interface SiteSettings {
  id: string;
  site_title: string;
  site_description: string;
  accent_color: string;
  ai_provider: "gemini" | "openai";
  ai_model: string;
  ai_system_instructions: string;
  ai_response_length: "concise" | "balanced" | "detailed";
  enable_jd_evaluation: boolean;
  rate_limit_per_minute: number;
  scoring_weights: ScoringWeights;
  created_at: string;
  updated_at: string;
}

export interface JobEvaluationResult {
  compatibility_score: number;
  suitability_label: string;
  score_breakdown: {
    required_skills: { score: number; weight: number; weighted: number };
    relevant_projects: { score: number; weight: number; weighted: number };
    relevant_experience: { score: number; weight: number; weighted: number };
    education: { score: number; weight: number; weighted: number };
    preferred_skills: { score: number; weight: number; weighted: number };
  };
  required_skills_matching: Array<{ skill: string; status: "demonstrated" | "claimed" | "missing"; evidence: string }>;
  preferred_skills_matching: Array<{ skill: string; status: "demonstrated" | "claimed" | "missing"; evidence: string }>;
  relevant_project_evidence: Array<{ project: string; relevance: string }>;
  relevant_experience: Array<{ role: string; company: string; relevance: string }>;
  educational_relevance: string;
  missing_skills: string[];
  potential_concerns: string[];
  interview_recommendation: string;
  disclaimer: string;
}

export interface PortfolioBundle {
  profile: Profile | null;
  socialLinks: SocialLink[];
  skillCategories: SkillCategory[];
  projects: Project[];
  experiences: Experience[];
  education: Education[];
  certifications: Certification[];
  achievements: Achievement[];
  publications: Publication[];
  activeResume: Resume | null;
  settings: SiteSettings | null;
}
