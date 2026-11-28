-- ==============================================================================
-- 002_rls_policies.sql
-- Row Level Security (RLS) Policies for Public Read & Strict Admin Write
-- ==============================================================================

-- Helper function: checks if current authenticated user is an active admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
      AND is_active = true
  );
$$;

-- Enable RLS on all 20 tables
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbot_knowledge ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbot_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chatbot_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job_evaluations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------------------------
-- admin_users: admins can read their own row; super_admins or service_role manage
-- ------------------------------------------------------------------------------
CREATE POLICY "Admins can view own admin record"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_admin());

-- ------------------------------------------------------------------------------
-- Public-readable published portfolio tables + Admin full CRUD
-- ------------------------------------------------------------------------------

-- profiles
CREATE POLICY "Public can view published profile"
  ON public.profiles FOR SELECT
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage profiles"
  ON public.profiles FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- social_links
CREATE POLICY "Public can view published social links"
  ON public.social_links FOR SELECT
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage social links"
  ON public.social_links FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- skill_categories
CREATE POLICY "Public can view published skill categories"
  ON public.skill_categories FOR SELECT
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage skill categories"
  ON public.skill_categories FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- skills
CREATE POLICY "Public can view published skills"
  ON public.skills FOR SELECT
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage skills"
  ON public.skills FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- projects
CREATE POLICY "Public can view published projects"
  ON public.projects FOR SELECT
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage projects"
  ON public.projects FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- project_images
CREATE POLICY "Public can view images of published projects"
  ON public.project_images FOR SELECT
  USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND p.is_published = true
    )
  );

CREATE POLICY "Admins can manage project images"
  ON public.project_images FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- project_technologies
CREATE POLICY "Public can view technologies of published projects"
  ON public.project_technologies FOR SELECT
  USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND p.is_published = true
    )
  );

CREATE POLICY "Admins can manage project technologies"
  ON public.project_technologies FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- experiences
CREATE POLICY "Public can view published experiences"
  ON public.experiences FOR SELECT
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage experiences"
  ON public.experiences FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- education
CREATE POLICY "Public can view published education"
  ON public.education FOR SELECT
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage education"
  ON public.education FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- certifications
CREATE POLICY "Public can view published certifications"
  ON public.certifications FOR SELECT
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage certifications"
  ON public.certifications FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- achievements
CREATE POLICY "Public can view published achievements"
  ON public.achievements FOR SELECT
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage achievements"
  ON public.achievements FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- publications
CREATE POLICY "Public can view published publications"
  ON public.publications FOR SELECT
  USING (is_published = true OR public.is_admin());

CREATE POLICY "Admins can manage publications"
  ON public.publications FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- resumes
CREATE POLICY "Public can view active resume"
  ON public.resumes FOR SELECT
  USING (is_active = true OR public.is_admin());

CREATE POLICY "Admins can manage resumes"
  ON public.resumes FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- contact_messages: Public can INSERT, only Admins can SELECT/UPDATE/DELETE
-- ------------------------------------------------------------------------------
CREATE POLICY "Public can submit contact messages"
  ON public.contact_messages FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can manage contact messages"
  ON public.contact_messages FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "Admins can update contact messages"
  ON public.contact_messages FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can delete contact messages"
  ON public.contact_messages FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ------------------------------------------------------------------------------
-- chatbot_knowledge: Admins manage; server routes (service role) or active read
-- ------------------------------------------------------------------------------
CREATE POLICY "Admins can manage chatbot knowledge"
  ON public.chatbot_knowledge FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Public can read active chatbot knowledge"
  ON public.chatbot_knowledge FOR SELECT
  USING (is_active = true OR public.is_admin());

-- ------------------------------------------------------------------------------
-- chatbot_conversations, chatbot_messages, job_evaluations:
-- Managed via server API routes (service role) and readable by admins
-- ------------------------------------------------------------------------------
CREATE POLICY "Admins can manage chatbot conversations"
  ON public.chatbot_conversations FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can manage chatbot messages"
  ON public.chatbot_messages FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "Admins can manage job evaluations"
  ON public.job_evaluations FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ------------------------------------------------------------------------------
-- site_settings: Public can read safe settings, Admins can manage
-- ------------------------------------------------------------------------------
CREATE POLICY "Public can read site settings"
  ON public.site_settings FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage site settings"
  ON public.site_settings FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
