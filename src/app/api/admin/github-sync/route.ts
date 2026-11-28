import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/admin/auth";
import { slugify } from "@/lib/utils";
import type { ProjectCategory } from "@/types/database";

const syncSchema = z.object({
  username: z.string().trim().min(1, "GitHub username is required").max(80),
  publishSynced: z.boolean().optional().default(true),
  includeForks: z.boolean().optional().default(false),
});

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  homepage: string | null;
  language: string | null;
  topics?: string[];
  fork: boolean;
  stargazers_count: number;
  updated_at: string;
}

function inferCategory(repo: GitHubRepo): ProjectCategory {
  const haystack = `${repo.name} ${repo.description ?? ""} ${(repo.topics ?? []).join(" ")} ${
    repo.language ?? ""
  }`.toLowerCase();

  if (/(llm|rag|gpt|gemini|groq|langchain|agent|generative|chatbot)/.test(haystack)) {
    return "Generative AI";
  }
  if (/(iot|esp32|arduino|sensor|hardware)/.test(haystack)) {
    return "IoT";
  }
  if (/(research|ner|biobert|paper|nlp|transformer)/.test(haystack)) {
    return "Research";
  }
  if (/(data|pandas|numpy|analytics|eda|visualization|climate|cricket)/.test(haystack)) {
    return "Data Science";
  }
  if (/(ml|scikit|pytorch|tensorflow|model|prediction|ai)/.test(haystack)) {
    return "AI/ML";
  }
  return "Full Stack";
}

function formatRepoTitle(name: string): string {
  return name
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export async function POST(req: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = syncSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid input" },
        { status: 400 }
      );
    }

    const { username, publishSynced, includeForks } = parsed.data;
    const cleanUser = username.replace(/^https?:\/\/(www\.)?github\.com\//i, "").replace(/\/.*$/, "").trim();

    const ghRes = await fetch(
      `https://api.github.com/users/${encodeURIComponent(cleanUser)}/repos?sort=updated&per_page=50`,
      {
        headers: {
          Accept: "application/vnd.github+json",
          "User-Agent": "Intelligent-AI-Portfolio",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );

    if (!ghRes.ok) {
      return NextResponse.json(
        { error: `GitHub API returned ${ghRes.status} for user "${cleanUser}".` },
        { status: ghRes.status === 404 ? 404 : 502 }
      );
    }

    const repos = (await ghRes.json()) as GitHubRepo[];
    const filteredRepos = repos.filter((r) => (includeForks ? true : !r.fork));

    const { supabase } = session;
    const { data: existingProjects } = await supabase
      .from("projects")
      .select("id, slug, github_url");

    const existingBySlug = new Map(
      (existingProjects ?? []).map((p) => [p.slug.toLowerCase(), p.id])
    );
    const existingByUrl = new Map(
      (existingProjects ?? [])
        .filter((p) => p.github_url)
        .map((p) => [String(p.github_url).toLowerCase().replace(/\/$/, ""), p.id])
    );

    let inserted = 0;
    let overwritten = 0;
    const baseOrder = existingProjects?.length ?? 0;

    // Process repositories in parallel batches of 6 for lag-free syncing
    const BATCH_SIZE = 6;
    for (let start = 0; start < filteredRepos.length; start += BATCH_SIZE) {
      const batch = filteredRepos.slice(start, start + BATCH_SIZE);
      await Promise.all(
        batch.map(async (repo, batchIdx) => {
          const globalIdx = start + batchIdx;
          const slug = slugify(repo.name);
          const normalizedUrl = repo.html_url.toLowerCase().replace(/\/$/, "");
          const existingId =
            existingByUrl.get(normalizedUrl) || existingBySlug.get(slug);

          const description =
            repo.description?.trim() ||
            `${formatRepoTitle(repo.name)}${repo.language ? ` built with ${repo.language}` : ""}.`;

          const techSet = new Set<string>();
          if (repo.language) techSet.add(repo.language);
          for (const topic of repo.topics ?? []) {
            techSet.add(topic);
          }

          const payload = {
            title: formatRepoTitle(repo.name),
            slug,
            short_description: description,
            category: inferCategory(repo),
            solution_summary: description,
            github_url: repo.html_url,
            live_demo_url: repo.homepage?.trim() || null,
            project_status: "Completed" as const,
            is_published: publishSynced,
          };

          let projectId = existingId;
          if (existingId) {
            const { error: updateErr } = await supabase
              .from("projects")
              .update(payload)
              .eq("id", existingId);
            if (updateErr) throw updateErr;
            overwritten++;
          } else {
            const { data: insertedRow, error: insertErr } = await supabase
              .from("projects")
              .insert({
                ...payload,
                display_order: baseOrder + globalIdx + 1,
              })
              .select("id")
              .single();
            if (insertErr) throw insertErr;
            projectId = insertedRow.id;
            inserted++;
          }

          if (projectId && techSet.size > 0) {
            await supabase.from("project_technologies").delete().eq("project_id", projectId);
            await supabase.from("project_technologies").insert(
              Array.from(techSet)
                .slice(0, 10)
                .map((name, idx) => ({
                  project_id: projectId,
                  name,
                  display_order: idx + 1,
                }))
            );
          }
        })
      );
    }

    return NextResponse.json({
      success: true,
      totalSynced: filteredRepos.length,
      inserted,
      overwritten,
    });
  } catch (err) {
    console.error("GitHub sync error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to sync GitHub repositories" },
      { status: 500 }
    );
  }
}
