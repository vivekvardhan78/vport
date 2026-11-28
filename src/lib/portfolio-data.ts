import { createClient, hasSupabaseEnv } from "@/lib/supabase/server";
import type {
  Achievement,
  Certification,
  Education,
  Experience,
  PortfolioBundle,
  Profile,
  Project,
  Publication,
  Resume,
  SiteSettings,
  SkillCategory,
  SocialLink,
} from "@/types/database";

const EMPTY_BUNDLE: PortfolioBundle = {
  profile: null,
  socialLinks: [],
  skillCategories: [],
  projects: [],
  experiences: [],
  education: [],
  certifications: [],
  achievements: [],
  publications: [],
  activeResume: null,
  settings: null,
};

export async function getPublishedPortfolio(): Promise<PortfolioBundle> {
  if (!hasSupabaseEnv()) {
    return EMPTY_BUNDLE;
  }

  try {
    const supabase = await createClient();

    const [
      profileRes,
      socialRes,
      categoriesRes,
      skillsRes,
      projectsRes,
      experiencesRes,
      educationRes,
      certificationsRes,
      achievementsRes,
      publicationsRes,
      resumeRes,
      settingsRes,
    ] = await Promise.all([
      supabase.from("profiles").select("*").eq("is_published", true).limit(1).maybeSingle(),
      supabase.from("social_links").select("*").eq("is_published", true).order("display_order", { ascending: true }),
      supabase.from("skill_categories").select("*").eq("is_published", true).order("display_order", { ascending: true }),
      supabase.from("skills").select("*").eq("is_published", true).order("display_order", { ascending: true }),
      supabase
        .from("projects")
        .select("*, project_images(*), project_technologies(*)")
        .eq("is_published", true)
        .order("display_order", { ascending: true }),
      supabase.from("experiences").select("*").eq("is_published", true).order("display_order", { ascending: true }),
      supabase.from("education").select("*").eq("is_published", true).order("display_order", { ascending: true }),
      supabase.from("certifications").select("*").eq("is_published", true).order("display_order", { ascending: true }),
      supabase.from("achievements").select("*").eq("is_published", true).order("display_order", { ascending: true }),
      supabase.from("publications").select("*").eq("is_published", true).order("display_order", { ascending: true }),
      supabase.from("resumes").select("*").eq("is_active", true).limit(1).maybeSingle(),
      supabase.from("site_settings").select("*").limit(1).maybeSingle(),
    ]);

    const rawCategories = (categoriesRes.data ?? []) as SkillCategory[];
    const rawSkills = skillsRes.data ?? [];

    const skillCategories: SkillCategory[] = rawCategories.map((cat) => ({
      ...cat,
      skills: rawSkills.filter((s) => s.category_id === cat.id),
    }));

    return {
      profile: (profileRes.data as Profile | null) ?? null,
      socialLinks: (socialRes.data as SocialLink[]) ?? [],
      skillCategories,
      projects: (projectsRes.data as Project[]) ?? [],
      experiences: (experiencesRes.data as Experience[]) ?? [],
      education: (educationRes.data as Education[]) ?? [],
      certifications: (certificationsRes.data as Certification[]) ?? [],
      achievements: (achievementsRes.data as Achievement[]) ?? [],
      publications: (publicationsRes.data as Publication[]) ?? [],
      activeResume: (resumeRes.data as Resume | null) ?? null,
      settings: (settingsRes.data as SiteSettings | null) ?? null,
    };
  } catch (error) {
    console.error("Failed to fetch published portfolio:", error);
    return EMPTY_BUNDLE;
  }
}

export async function getPublishedProjectBySlug(slug: string): Promise<Project | null> {
  if (!hasSupabaseEnv()) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*, project_images(*), project_technologies(*)")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error) {
      console.error("Error fetching project by slug:", error);
      return null;
    }

    return data as Project | null;
  } catch {
    return null;
  }
}

export async function getAllPublishedProjectSlugs(): Promise<string[]> {
  if (!hasSupabaseEnv()) return [];
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("projects")
      .select("slug")
      .eq("is_published", true);
    return (data ?? []).map((p) => p.slug);
  } catch {
    return [];
  }
}
