-- ==============================================================================
-- 001_initial_schema.sql
-- Intelligent AI Portfolio - Core PostgreSQL & pgvector Schema (20 Tables)
-- ==============================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ------------------------------------------------------------------------------
-- 1. admin_users
-- ------------------------------------------------------------------------------
CREATE TABLE public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL UNIQUE,
  role text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 2. profiles
-- ------------------------------------------------------------------------------
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  headline text NOT NULL,
  short_intro text NOT NULL,
  current_focus text,
  location text,
  availability_status text NOT NULL DEFAULT 'Open to Opportunities',
  is_available boolean NOT NULL DEFAULT true,
  email text,
  phone text,
  profile_image_url text,
  about_intro text,
  career_objectives text,
  technical_interests text[] NOT NULL DEFAULT '{}',
  specializations text[] NOT NULL DEFAULT '{}',
  education_summary text,
  philosophy text,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 3. social_links
-- ------------------------------------------------------------------------------
CREATE TABLE public.social_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  platform text NOT NULL,
  label text NOT NULL,
  url text NOT NULL,
  icon text,
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_social_links_order ON public.social_links(display_order);

CREATE TRIGGER trg_social_links_updated_at
  BEFORE UPDATE ON public.social_links
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 4. skill_categories
-- ------------------------------------------------------------------------------
CREATE TABLE public.skill_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_skill_categories_order ON public.skill_categories(display_order);

CREATE TRIGGER trg_skill_categories_updated_at
  BEFORE UPDATE ON public.skill_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 5. skills
-- ------------------------------------------------------------------------------
CREATE TABLE public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid NOT NULL REFERENCES public.skill_categories(id) ON DELETE CASCADE,
  name text NOT NULL,
  proficiency text CHECK (proficiency IS NULL OR proficiency IN ('Beginner', 'Intermediate', 'Advanced', 'Expert')),
  proficiency_score integer CHECK (proficiency_score IS NULL OR (proficiency_score >= 0 AND proficiency_score <= 100)),
  years_of_experience numeric(4,1),
  is_featured boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(category_id, name)
);

CREATE INDEX idx_skills_category ON public.skills(category_id, display_order);
CREATE INDEX idx_skills_featured ON public.skills(is_featured) WHERE is_featured = true;

CREATE TRIGGER trg_skills_updated_at
  BEFORE UPDATE ON public.skills
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 6. projects
-- ------------------------------------------------------------------------------
CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  short_description text NOT NULL,
  category text NOT NULL CHECK (category IN (
    'AI/ML', 'Generative AI', 'Full Stack', 'Data Science',
    'Data Engineering', 'Research', 'IoT'
  )),
  thumbnail_url text,
  video_demo_url text,
  problem_statement text,
  solution_summary text,
  key_features text[] NOT NULL DEFAULT '{}',
  architecture_overview text,
  results_metrics text[] NOT NULL DEFAULT '{}',
  github_url text,
  live_demo_url text,
  research_paper_url text,
  project_status text NOT NULL DEFAULT 'In Progress' CHECK (project_status IN ('Completed', 'In Progress', 'Research', 'Archived')),
  is_featured boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT false,
  display_order integer NOT NULL DEFAULT 0,
  seo_title text,
  seo_description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_projects_published ON public.projects(is_published, display_order);
CREATE INDEX idx_projects_category ON public.projects(category);
CREATE INDEX idx_projects_slug ON public.projects(slug);

CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 7. project_images
-- ------------------------------------------------------------------------------
CREATE TABLE public.project_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  caption text,
  alt_text text,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_project_images_project ON public.project_images(project_id, display_order);

CREATE TRIGGER trg_project_images_updated_at
  BEFORE UPDATE ON public.project_images
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 8. project_technologies
-- ------------------------------------------------------------------------------
CREATE TABLE public.project_technologies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(project_id, name)
);

CREATE INDEX idx_project_technologies_project ON public.project_technologies(project_id, display_order);

CREATE TRIGGER trg_project_technologies_updated_at
  BEFORE UPDATE ON public.project_technologies
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 9. experiences
-- ------------------------------------------------------------------------------
CREATE TABLE public.experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company text NOT NULL,
  job_title text NOT NULL,
  employment_type text NOT NULL DEFAULT 'Internship' CHECK (employment_type IN (
    'Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance', 'Research'
  )),
  location text,
  start_date date NOT NULL,
  end_date date,
  is_current boolean NOT NULL DEFAULT false,
  responsibilities text[] NOT NULL DEFAULT '{}',
  technologies text[] NOT NULL DEFAULT '{}',
  achievements text[] NOT NULL DEFAULT '{}',
  proof_url text,
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_experiences_order ON public.experiences(display_order, start_date DESC);

CREATE TRIGGER trg_experiences_updated_at
  BEFORE UPDATE ON public.experiences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 10. education
-- ------------------------------------------------------------------------------
CREATE TABLE public.education (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution text NOT NULL,
  degree text NOT NULL,
  branch text,
  start_year integer NOT NULL,
  end_year integer,
  is_current boolean NOT NULL DEFAULT false,
  grade text,
  relevant_coursework text[] NOT NULL DEFAULT '{}',
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_education_order ON public.education(display_order, start_year DESC);

CREATE TRIGGER trg_education_updated_at
  BEFORE UPDATE ON public.education
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 11. certifications
-- ------------------------------------------------------------------------------
CREATE TABLE public.certifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  issuing_organization text NOT NULL,
  issue_date date,
  expiry_date date,
  credential_id text,
  credential_url text,
  certificate_file_url text,
  certificate_file_type text CHECK (certificate_file_type IS NULL OR certificate_file_type IN ('image', 'pdf')),
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_certifications_order ON public.certifications(display_order, issue_date DESC);

CREATE TRIGGER trg_certifications_updated_at
  BEFORE UPDATE ON public.certifications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 12. achievements
-- ------------------------------------------------------------------------------
CREATE TABLE public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL DEFAULT 'Award' CHECK (category IN (
    'Hackathon', 'Research', 'Competition', 'Award', 'Leadership', 'Other'
  )),
  issuer_or_event text,
  achieved_date date,
  description text,
  proof_url text,
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_achievements_order ON public.achievements(display_order, achieved_date DESC);

CREATE TRIGGER trg_achievements_updated_at
  BEFORE UPDATE ON public.achievements
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 13. publications
-- ------------------------------------------------------------------------------
CREATE TABLE public.publications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  abstract text,
  objectives text[] NOT NULL DEFAULT '{}',
  methodology text,
  models_and_datasets text[] NOT NULL DEFAULT '{}',
  evaluation_metrics text[] NOT NULL DEFAULT '{}',
  publication_status text NOT NULL DEFAULT 'Draft' CHECK (publication_status IN (
    'Published', 'Accepted', 'Under Review', 'Preprint', 'Draft'
  )),
  venue text,
  publication_date date,
  paper_url text,
  document_url text,
  github_url text,
  display_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_publications_order ON public.publications(display_order, publication_date DESC);

CREATE TRIGGER trg_publications_updated_at
  BEFORE UPDATE ON public.publications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 14. resumes
-- ------------------------------------------------------------------------------
CREATE TABLE public.resumes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  version_label text NOT NULL,
  file_url text NOT NULL,
  file_name text NOT NULL,
  file_size_bytes integer,
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_resumes_active ON public.resumes(is_active) WHERE is_active = true;

CREATE TRIGGER trg_resumes_updated_at
  BEFORE UPDATE ON public.resumes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 15. contact_messages
-- ------------------------------------------------------------------------------
CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name text NOT NULL,
  sender_email text NOT NULL,
  company text,
  subject text NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'archived')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_contact_messages_status ON public.contact_messages(status, created_at DESC);

CREATE TRIGGER trg_contact_messages_updated_at
  BEFORE UPDATE ON public.contact_messages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 16. chatbot_knowledge
-- ------------------------------------------------------------------------------
CREATE TABLE public.chatbot_knowledge (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  source_type text NOT NULL DEFAULT 'document' CHECK (source_type IN (
    'document', 'faq', 'resume', 'project_doc', 'candidate_note'
  )),
  content text NOT NULL,
  file_url text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  embedding vector(768),
  is_active boolean NOT NULL DEFAULT true,
  last_indexed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_chatbot_knowledge_active ON public.chatbot_knowledge(is_active);
CREATE INDEX idx_chatbot_knowledge_fts ON public.chatbot_knowledge USING gin (to_tsvector('english', title || ' ' || content));

CREATE TRIGGER trg_chatbot_knowledge_updated_at
  BEFORE UPDATE ON public.chatbot_knowledge
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Vector similarity search RPC
CREATE OR REPLACE FUNCTION public.match_chatbot_knowledge(
  query_embedding vector(768),
  match_threshold float DEFAULT 0.45,
  match_count int DEFAULT 6
)
RETURNS TABLE (
  id uuid,
  title text,
  source_type text,
  content text,
  similarity float
)
LANGUAGE sql STABLE
AS $$
  SELECT
    ck.id,
    ck.title,
    ck.source_type,
    ck.content,
    1 - (ck.embedding <=> query_embedding) AS similarity
  FROM public.chatbot_knowledge ck
  WHERE ck.is_active = true
    AND ck.embedding IS NOT NULL
    AND 1 - (ck.embedding <=> query_embedding) > match_threshold
  ORDER BY ck.embedding <=> query_embedding
  LIMIT match_count;
$$;

-- ------------------------------------------------------------------------------
-- 17. chatbot_conversations
-- ------------------------------------------------------------------------------
CREATE TABLE public.chatbot_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL,
  recruiter_role text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_chatbot_conversations_session ON public.chatbot_conversations(session_id);

CREATE TRIGGER trg_chatbot_conversations_updated_at
  BEFORE UPDATE ON public.chatbot_conversations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ------------------------------------------------------------------------------
-- 18. chatbot_messages
-- ------------------------------------------------------------------------------
CREATE TABLE public.chatbot_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.chatbot_conversations(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content text NOT NULL,
  sources jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_chatbot_messages_conv ON public.chatbot_messages(conversation_id, created_at ASC);

-- ------------------------------------------------------------------------------
-- 19. job_evaluations
-- ------------------------------------------------------------------------------
CREATE TABLE public.job_evaluations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid REFERENCES public.chatbot_conversations(id) ON DELETE SET NULL,
  target_role text,
  job_description text NOT NULL,
  source_filename text,
  compatibility_score integer NOT NULL CHECK (compatibility_score >= 0 AND compatibility_score <= 100),
  suitability_label text NOT NULL,
  score_breakdown jsonb NOT NULL DEFAULT '{}'::jsonb,
  evaluation_result jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_job_evaluations_created ON public.job_evaluations(created_at DESC);

-- ------------------------------------------------------------------------------
-- 20. site_settings
-- ------------------------------------------------------------------------------
CREATE TABLE public.site_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  site_title text NOT NULL DEFAULT 'Intelligent AI Portfolio',
  site_description text NOT NULL DEFAULT 'Personal portfolio & AI Recruiter Assistant',
  accent_color text NOT NULL DEFAULT '#2563EB',
  ai_provider text NOT NULL DEFAULT 'gemini' CHECK (ai_provider IN ('gemini', 'openai')),
  ai_model text NOT NULL DEFAULT 'gemini-2.5-flash',
  ai_system_instructions text NOT NULL DEFAULT 'You are the AI Recruiter Assistant. Answer strictly using verified portfolio evidence.',
  ai_response_length text NOT NULL DEFAULT 'balanced' CHECK (ai_response_length IN ('concise', 'balanced', 'detailed')),
  enable_jd_evaluation boolean NOT NULL DEFAULT true,
  rate_limit_per_minute integer NOT NULL DEFAULT 20,
  scoring_weights jsonb NOT NULL DEFAULT '{
    "required_skills": 40,
    "relevant_projects": 25,
    "relevant_experience": 15,
    "education": 10,
    "preferred_skills": 10
  }'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
