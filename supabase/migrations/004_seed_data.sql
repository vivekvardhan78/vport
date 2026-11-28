-- ==============================================================================
-- 004_seed_data.sql
-- Initial Site Settings, Skill Categories, Profile Template & Draft Projects
-- NOTE: Draft projects contain NO invented metrics, GitHub URLs, or demo URLs.
-- ==============================================================================

-- 1. Default Site Settings
INSERT INTO public.site_settings (
  site_title,
  site_description,
  accent_color,
  ai_provider,
  ai_model,
  ai_system_instructions,
  ai_response_length,
  enable_jd_evaluation,
  rate_limit_per_minute,
  scoring_weights
)
SELECT
  'Intelligent AI Portfolio',
  'Personal engineering portfolio and evidence-grounded AI Recruiter Assistant.',
  '#2563EB',
  'gemini',
  'gemini-2.5-flash',
  'You are the AI Recruiter Assistant for this portfolio. Answer recruiter questions strictly using verified portfolio data. Never invent experience, skills, metrics, or certifications. Cite the exact project, experience, or education item supporting each claim.',
  'balanced',
  true,
  20,
  '{
    "required_skills": 40,
    "relevant_projects": 25,
    "relevant_experience": 15,
    "education": 10,
    "preferred_skills": 10
  }'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM public.site_settings);

-- 2. Default Profile Template (Editable in Admin Dashboard)
INSERT INTO public.profiles (
  full_name,
  headline,
  short_intro,
  current_focus,
  location,
  availability_status,
  is_available,
  about_intro,
  career_objectives,
  technical_interests,
  specializations,
  education_summary,
  philosophy,
  is_published
)
SELECT
  'Candidate Name',
  'AI & Full-Stack Engineer',
  'Building grounded AI systems, NLP pipelines, and production web applications. Edit this profile from the Admin Dashboard.',
  'Applied LLMs, Biomedical NLP, and Full-Stack AI Systems',
  'India',
  'Open to Full-Time & Internship Roles',
  true,
  'Update your professional introduction in the Admin Dashboard under Profile Management.',
  'Update your career objectives in the Admin Dashboard.',
  ARRAY['Large Language Models', 'Natural Language Processing', 'Full-Stack Engineering', 'IoT Systems'],
  ARRAY['Applied AI / ML', 'Retrieval-Augmented Generation', 'Full-Stack Web Development'],
  'Add your education summary in the Admin Dashboard.',
  'Build reliable, measurable systems grounded in real-world utility.',
  true
WHERE NOT EXISTS (SELECT 1 FROM public.profiles);

-- 3. Default Skill Categories (9 required categories)
INSERT INTO public.skill_categories (name, slug, description, display_order, is_published)
VALUES
  ('Programming Languages', 'programming-languages', 'Core languages for systems, data, and web engineering', 1, true),
  ('Frontend Development', 'frontend-development', 'Modern UI frameworks, styling, and state management', 2, true),
  ('Backend Development', 'backend-development', 'APIs, server runtimes, and authentication architectures', 3, true),
  ('Databases', 'databases', 'Relational, NoSQL, and vector storage systems', 4, true),
  ('Artificial Intelligence', 'artificial-intelligence', 'Applied AI systems, knowledge representation, and agents', 5, true),
  ('Machine Learning', 'machine-learning', 'Classical ML, deep learning, and evaluation pipelines', 6, true),
  ('Generative AI and LLMs', 'generative-ai-and-llms', 'RAG architectures, prompt engineering, and transformers', 7, true),
  ('Cloud and Deployment', 'cloud-and-deployment', 'Hosting, serverless platforms, and CI/CD', 8, true),
  ('Developer Tools', 'developer-tools', 'Version control, containers, and engineering workflows', 9, true)
ON CONFLICT (slug) DO NOTHING;

-- 4. Initial Draft Projects (Unpublished drafts with no invented links or metrics)
INSERT INTO public.projects (
  title,
  slug,
  short_description,
  category,
  problem_statement,
  solution_summary,
  architecture_overview,
  project_status,
  is_featured,
  is_published,
  display_order
)
VALUES
  (
    'JALRAKSHAK',
    'jalrakshak',
    'AI + IoT-based rural water monitoring system using ESP32, Firebase, sensor analytics, and predictive maintenance.',
    'IoT',
    'Draft: Add the rural water quality and distribution monitoring problem statement via the Admin Dashboard.',
    'Draft: ESP32-based sensor telemetry integrated with Firebase and predictive maintenance analytics.',
    'Draft: ESP32 microcontroller -> Sensor array -> Firebase Realtime/Cloud -> Analytics & predictive alerts.',
    'In Progress',
    true,
    false,
    1
  ),
  (
    'Biomedical NER Framework',
    'biomedical-ner-framework',
    'Biomedical named entity recognition using domain-specific transformers (BioBERT/BioMedBERT) and LLMs for relation extraction.',
    'Research',
    'Draft: Add problem statement for biomedical entity and relation extraction via the Admin Dashboard.',
    'Draft: Domain-specific transformer pipeline combining BioBERT/BioMedBERT with LLM-assisted relation extraction.',
    'Draft: Biomedical text corpus -> Tokenization -> BioBERT/BioMedBERT NER -> Relation extraction layer.',
    'Research',
    true,
    false,
    2
  ),
  (
    'CareerOS AI',
    'careeros-ai',
    'AI-powered career guidance and resume evaluation platform.',
    'Generative AI',
    'Draft: Add problem statement via the Admin Dashboard.',
    'Draft: AI-assisted resume evaluation and structured career guidance workflow.',
    'Draft: Add technical architecture details via the Admin Dashboard.',
    'In Progress',
    false,
    false,
    3
  ),
  (
    'ProjectGenesis AI',
    'projectgenesis-ai',
    'Intelligent project evaluation system.',
    'AI/ML',
    'Draft: Add problem statement via the Admin Dashboard.',
    'Draft: Structured project evaluation and analysis system.',
    'Draft: Add technical architecture details via the Admin Dashboard.',
    'In Progress',
    false,
    false,
    4
  ),
  (
    'RR CLUTCHIQ',
    'rr-clutchiq',
    'Cricket analytics and data-driven decision support.',
    'Data Science',
    'Draft: Add problem statement via the Admin Dashboard.',
    'Draft: Data-driven cricket analytics and match decision support.',
    'Draft: Add technical architecture details via the Admin Dashboard.',
    'In Progress',
    false,
    false,
    5
  ),
  (
    'Climate and Energy Stock Analysis',
    'climate-and-energy-stock-analysis',
    'Temperature and climate data analysis for Indian energy stocks.',
    'Data Science',
    'Draft: Add problem statement via the Admin Dashboard.',
    'Draft: Empirical analysis of temperature and climate indicators against Indian energy sector equities.',
    'Draft: Add technical architecture details via the Admin Dashboard.',
    'In Progress',
    false,
    false,
    6
  )
ON CONFLICT (slug) DO NOTHING;

-- Seed initial technology tags for the draft projects where explicitly mentioned
INSERT INTO public.project_technologies (project_id, name, category, display_order)
SELECT p.id, t.name, t.category, t.ord
FROM public.projects p
JOIN (VALUES
  ('jalrakshak', 'ESP32', 'Hardware / IoT', 1),
  ('jalrakshak', 'Firebase', 'Backend / Cloud', 2),
  ('jalrakshak', 'Sensor Analytics', 'Data / AI', 3),
  ('jalrakshak', 'Predictive Maintenance', 'Machine Learning', 4),
  ('biomedical-ner-framework', 'BioBERT', 'NLP / Transformers', 1),
  ('biomedical-ner-framework', 'BioMedBERT', 'NLP / Transformers', 2),
  ('biomedical-ner-framework', 'LLMs', 'Generative AI', 3),
  ('biomedical-ner-framework', 'Named Entity Recognition', 'NLP', 4)
) AS t(slug, name, category, ord) ON p.slug = t.slug
ON CONFLICT (project_id, name) DO NOTHING;
