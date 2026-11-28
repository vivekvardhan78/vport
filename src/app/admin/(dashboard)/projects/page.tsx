"use client";

import * as React from "react";
import {
  Copy,
  Edit,
  Eye,
  EyeOff,
  Github,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ProjectEditor } from "@/components/admin/project-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import type { Project } from "@/types/database";

const PAGE_SIZE = 8;

export default function AdminProjectsPage() {
  const [projects, setProjects] = React.useState<Project[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [editingProject, setEditingProject] = React.useState<Project | null | undefined>(
    undefined
  );
  const [search, setSearch] = React.useState("");
  const [sortBy, setSortBy] = React.useState<"display_order" | "title" | "updated_at">(
    "display_order"
  );
  const [page, setPage] = React.useState(1);
  const [githubUser, setGithubUser] = React.useState("vivekvardhan78");
  const [syncingGithub, setSyncingGithub] = React.useState(false);

  const loadProjects = React.useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*, project_images(*), project_technologies(*)")
      .order("display_order", { ascending: true });

    if (error) {
      toast.error("Failed to load projects.");
    } else {
      setProjects((data as Project[]) ?? []);
    }
    setLoading(false);
  }, []);

  React.useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  async function handleTogglePublish(project: Project) {
    const supabase = createClient();
    const { error } = await supabase
      .from("projects")
      .update({ is_published: !project.is_published })
      .eq("id", project.id);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success(project.is_published ? "Moved to drafts." : "Published to portfolio.");
      loadProjects();
    }
  }

  async function handleDuplicate(project: Project) {
    const supabase = createClient();
    const suffix = Math.floor(Math.random() * 900 + 100);
    const { error } = await supabase.from("projects").insert({
      title: `${project.title} (Copy)`,
      slug: `${project.slug}-copy-${suffix}`,
      short_description: project.short_description,
      category: project.category,
      project_status: project.project_status,
      problem_statement: project.problem_statement,
      solution_summary: project.solution_summary,
      key_features: project.key_features,
      architecture_overview: project.architecture_overview,
      results_metrics: project.results_metrics,
      is_featured: false,
      is_published: false,
      display_order: projects.length + 1,
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Project duplicated as draft.");
      loadProjects();
    }
  }

  async function handleDelete(project: Project) {
    if (!window.confirm(`Delete "${project.title}" permanently?`)) return;
    const supabase = createClient();
    const { error } = await supabase.from("projects").delete().eq("id", project.id);
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Project deleted.");
      loadProjects();
    }
  }

  async function handleGithubSync(e: React.FormEvent) {
    e.preventDefault();
    if (!githubUser.trim()) return;
    setSyncingGithub(true);
    try {
      const res = await fetch("/api/admin/github-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: githubUser.trim(), publishSynced: true }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "GitHub sync failed");
      toast.success(
        `Synced ${data.totalSynced} repos (${data.inserted} added, ${data.overwritten} overwritten).`
      );
      loadProjects();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to sync GitHub.");
    } finally {
      setSyncingGithub(false);
    }
  }

  if (editingProject !== undefined) {
    return (
      <ProjectEditor
        project={editingProject}
        onSaved={() => {
          setEditingProject(undefined);
          loadProjects();
        }}
        onCancel={() => setEditingProject(undefined)}
      />
    );
  }

  const filtered = projects
    .filter(
      (p) =>
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "title") return a.title.localeCompare(b.title);
      if (sortBy === "updated_at") return b.updated_at.localeCompare(a.updated_at);
      return a.display_order - b.display_order;
    });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="text-sm text-muted-foreground">
            Manage draft and published projects, screenshots, architecture, and links.
          </p>
        </div>
        <Button onClick={() => setEditingProject(null)} className="gap-2">
          <Plus className="h-4 w-4" />
          New Project
        </Button>
      </div>

      {/* Sync from GitHub */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-2.5">
            <Github className="h-5 w-5 text-primary" />
            <div>
              <p className="text-xs font-semibold">Sync Projects from GitHub</p>
              <p className="text-[11px] text-muted-foreground">
                Imports public repositories & descriptions. Existing duplicates are overwritten.
              </p>
            </div>
          </div>
          <form onSubmit={handleGithubSync} className="flex items-center gap-2">
            <Input
              value={githubUser}
              onChange={(e) => setGithubUser(e.target.value)}
              placeholder="GitHub username"
              className="h-9 w-48 text-xs"
            />
            <Button type="submit" size="sm" variant="outline" disabled={syncingGithub} className="gap-1.5">
              <RefreshCw className={`h-3.5 w-3.5 ${syncingGithub ? "animate-spin" : ""}`} />
              {syncingGithub ? "Syncing..." : "Sync Repos"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search projects by title or category..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) =>
            setSortBy(e.target.value as "display_order" | "title" | "updated_at")
          }
          className="h-10 rounded-lg border border-input bg-background px-3 text-xs"
        >
          <option value="display_order">Sort: Display Order</option>
          <option value="title">Sort: Title (A–Z)</option>
          <option value="updated_at">Sort: Recently Updated</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          Loading projects...
        </div>
      ) : paginated.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center text-sm text-muted-foreground">
            No matching projects found.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {paginated.map((project) => (
            <Card key={project.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{project.title}</p>
                    <Badge variant="outline">{project.category}</Badge>
                    <Badge variant={project.is_published ? "success" : "secondary"}>
                      {project.is_published ? "Published" : "Draft"}
                    </Badge>
                    {project.is_featured && <Badge variant="default">Featured</Badge>}
                  </div>
                  <p className="line-clamp-1 text-xs text-muted-foreground">
                    {project.short_description}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    title={project.is_published ? "Unpublish" : "Publish"}
                    onClick={() => handleTogglePublish(project)}
                  >
                    {project.is_published ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Duplicate"
                    onClick={() => handleDuplicate(project)}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Edit"
                    onClick={() => setEditingProject(project)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Delete"
                    className="text-destructive hover:bg-destructive/10"
                    onClick={() => handleDelete(project)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
