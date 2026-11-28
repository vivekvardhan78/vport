"use client";

import * as React from "react";
import Link from "next/link";
import { Eye, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { cn, slugify } from "@/lib/utils";
import type { Project, ProjectCategory, ProjectStatus } from "@/types/database";

const TABS = [
  "Basic Information",
  "Description",
  "Technical Details",
  "Technologies",
  "Media and Screenshots",
  "Results and Metrics",
  "Links and Resources",
  "SEO and Publishing",
] as const;

const CATEGORIES: ProjectCategory[] = [
  "AI/ML",
  "Generative AI",
  "Full Stack",
  "Data Science",
  "Data Engineering",
  "Research",
  "IoT",
];

const STATUSES: ProjectStatus[] = ["Completed", "In Progress", "Research", "Archived"];

interface ProjectEditorProps {
  project: Project | null;
  onSaved: () => void;
  onCancel: () => void;
}

export function ProjectEditor({ project, onSaved, onCancel }: ProjectEditorProps) {
  const [activeTab, setActiveTab] = React.useState(0);
  const [saving, setSaving] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);

  const [form, setForm] = React.useState({
    title: project?.title ?? "",
    slug: project?.slug ?? "",
    short_description: project?.short_description ?? "",
    category: (project?.category ?? "AI/ML") as ProjectCategory,
    project_status: (project?.project_status ?? "In Progress") as ProjectStatus,
    problem_statement: project?.problem_statement ?? "",
    solution_summary: project?.solution_summary ?? "",
    key_features: (project?.key_features ?? []).join("\n"),
    architecture_overview: project?.architecture_overview ?? "",
    results_metrics: (project?.results_metrics ?? []).join("\n"),
    thumbnail_url: project?.thumbnail_url ?? (null as string | null),
    video_demo_url: project?.video_demo_url ?? "",
    github_url: project?.github_url ?? "",
    live_demo_url: project?.live_demo_url ?? "",
    research_paper_url: project?.research_paper_url ?? "",
    is_featured: project?.is_featured ?? false,
    is_published: project?.is_published ?? false,
    display_order: project?.display_order ?? 0,
    seo_title: project?.seo_title ?? "",
    seo_description: project?.seo_description ?? "",
  });

  const [technologies, setTechnologies] = React.useState<string[]>(
    (project?.project_technologies ?? []).map((t) => t.name)
  );
  const [newTech, setNewTech] = React.useState("");

  const [galleryImages, setGalleryImages] = React.useState<
    Array<{ image_url: string; caption: string }>
  >(
    (project?.project_images ?? []).map((img) => ({
      image_url: img.image_url,
      caption: img.caption ?? "",
    }))
  );

  React.useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function updateField<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "title" && !project) {
        next.slug = slugify(String(value));
      }
      return next;
    });
    setDirty(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim() || !form.slug.trim() || !form.short_description.trim()) {
      toast.error("Title, slug, and short description are required (Basic Information tab).");
      setActiveTab(0);
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        title: form.title.trim(),
        slug: slugify(form.slug),
        short_description: form.short_description.trim(),
        category: form.category,
        project_status: form.project_status,
        problem_statement: form.problem_statement.trim() || null,
        solution_summary: form.solution_summary.trim() || null,
        key_features: form.key_features
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        architecture_overview: form.architecture_overview.trim() || null,
        results_metrics: form.results_metrics
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        thumbnail_url: form.thumbnail_url || null,
        video_demo_url: form.video_demo_url.trim() || null,
        github_url: form.github_url.trim() || null,
        live_demo_url: form.live_demo_url.trim() || null,
        research_paper_url: form.research_paper_url.trim() || null,
        is_featured: form.is_featured,
        is_published: form.is_published,
        display_order: Number(form.display_order) || 0,
        seo_title: form.seo_title.trim() || null,
        seo_description: form.seo_description.trim() || null,
      };

      let savedProjectId = project?.id;

      if (savedProjectId) {
        const { error } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", savedProjectId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("projects")
          .insert(payload)
          .select("id")
          .single();
        if (error) throw error;
        savedProjectId = data.id;
      }

      // Sync technologies
      await supabase.from("project_technologies").delete().eq("project_id", savedProjectId);
      if (technologies.length > 0) {
        const { error: techErr } = await supabase.from("project_technologies").insert(
          technologies.map((name, idx) => ({
            project_id: savedProjectId,
            name,
            display_order: idx + 1,
          }))
        );
        if (techErr) throw techErr;
      }

      // Sync gallery images
      await supabase.from("project_images").delete().eq("project_id", savedProjectId);
      if (galleryImages.length > 0) {
        const { error: imgErr } = await supabase.from("project_images").insert(
          galleryImages.map((img, idx) => ({
            project_id: savedProjectId,
            image_url: img.image_url,
            caption: img.caption || null,
            display_order: idx + 1,
          }))
        );
        if (imgErr) throw imgErr;
      }

      setDirty(false);
      toast.success(project ? "Project updated." : "Project created.");
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save project.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">
            {project ? `Edit: ${project.title}` : "New Project"}
          </h2>
          {dirty && (
            <p className="text-xs text-amber-600 dark:text-amber-400">Unsaved changes</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          {project?.is_published && (
            <Link href={`/projects/${form.slug}`} target="_blank">
              <Button type="button" variant="outline" size="sm" className="gap-1.5">
                <Eye className="h-3.5 w-3.5" />
                Preview Live
              </Button>
            </Link>
          )}
          <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={saving} className="gap-1.5">
            {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
            {saving ? "Saving..." : "Save Project"}
          </Button>
        </div>
      </div>

      {/* 8-Tab Bar */}
      <div className="flex flex-wrap gap-1.5 rounded-xl border border-border bg-secondary/40 p-1.5">
        {TABS.map((tab, idx) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(idx)}
            className={cn(
              "rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
              activeTab === idx
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {idx + 1}. {tab}
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          {activeTab === 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Project Title *</label>
                <Input
                  required
                  value={form.title}
                  onChange={(e) => updateField("title", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">URL Slug *</label>
                <Input
                  required
                  value={form.slug}
                  onChange={(e) => updateField("slug", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => updateField("category", e.target.value as ProjectCategory)}
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Project Status *</label>
                <select
                  value={form.project_status}
                  onChange={(e) => updateField("project_status", e.target.value as ProjectStatus)}
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-medium">Short Description *</label>
                <Textarea
                  required
                  rows={3}
                  value={form.short_description}
                  onChange={(e) => updateField("short_description", e.target.value)}
                />
              </div>
            </div>
          )}

          {activeTab === 1 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Problem Statement</label>
                <Textarea
                  rows={4}
                  value={form.problem_statement}
                  onChange={(e) => updateField("problem_statement", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Solution Summary</label>
                <Textarea
                  rows={4}
                  value={form.solution_summary}
                  onChange={(e) => updateField("solution_summary", e.target.value)}
                />
              </div>
            </div>
          )}

          {activeTab === 2 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Technical Architecture</label>
                <Textarea
                  rows={5}
                  value={form.architecture_overview}
                  onChange={(e) => updateField("architecture_overview", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Key Features (one per line)</label>
                <Textarea
                  rows={5}
                  value={form.key_features}
                  onChange={(e) => updateField("key_features", e.target.value)}
                />
              </div>
            </div>
          )}

          {activeTab === 3 && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Add technology (e.g., PyTorch, Next.js, ESP32)"
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      const t = newTech.trim();
                      if (t && !technologies.includes(t)) {
                        setTechnologies([...technologies, t]);
                        setNewTech("");
                        setDirty(true);
                      }
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const t = newTech.trim();
                    if (t && !technologies.includes(t)) {
                      setTechnologies([...technologies, t]);
                      setNewTech("");
                      setDirty(true);
                    }
                  }}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {technologies.map((tech) => (
                  <Badge key={tech} variant="secondary" className="gap-1.5 px-3 py-1">
                    {tech}
                    <button
                      type="button"
                      onClick={() => {
                        setTechnologies(technologies.filter((t) => t !== tech));
                        setDirty(true);
                      }}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {activeTab === 4 && (
            <div className="space-y-6">
              <FileUploadField
                bucket="project-images"
                label="Project Thumbnail"
                value={form.thumbnail_url}
                onChange={(url) => updateField("thumbnail_url", url)}
                accept="image/png,image/jpeg,image/webp,image/avif"
                previewType="image"
              />

              <div className="space-y-3 border-t border-border pt-4">
                <p className="text-xs font-medium">Additional Screenshots & Diagrams</p>
                {galleryImages.map((img, idx) => (
                  <div key={idx} className="flex items-center gap-3 rounded-lg border border-border p-2.5">
                    <span className="truncate text-xs flex-1">{img.image_url}</span>
                    <Input
                      placeholder="Caption"
                      className="max-w-xs h-8 text-xs"
                      value={img.caption}
                      onChange={(e) => {
                        const copy = [...galleryImages];
                        copy[idx].caption = e.target.value;
                        setGalleryImages(copy);
                        setDirty(true);
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => {
                        setGalleryImages(galleryImages.filter((_, i) => i !== idx));
                        setDirty(true);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}

                <FileUploadField
                  bucket="project-images"
                  label="Add Screenshot to Gallery"
                  value={null}
                  onChange={(url) => {
                    if (url) {
                      setGalleryImages([...galleryImages, { image_url: url, caption: "" }]);
                      setDirty(true);
                    }
                  }}
                  accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
                  previewType="image"
                />
              </div>
            </div>
          )}

          {activeTab === 5 && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium">
                Verified Results & Metrics (one per line — only enter real measured results)
              </label>
              <Textarea
                rows={6}
                value={form.results_metrics}
                onChange={(e) => updateField("results_metrics", e.target.value)}
              />
            </div>
          )}

          {activeTab === 6 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">GitHub Repository URL</label>
                <Input
                  type="url"
                  placeholder="https://github.com/..."
                  value={form.github_url}
                  onChange={(e) => updateField("github_url", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Live Demo URL</label>
                <Input
                  type="url"
                  placeholder="https://..."
                  value={form.live_demo_url}
                  onChange={(e) => updateField("live_demo_url", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Research Paper URL</label>
                <Input
                  type="url"
                  placeholder="https://..."
                  value={form.research_paper_url}
                  onChange={(e) => updateField("research_paper_url", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Video Demo URL</label>
                <Input
                  type="url"
                  placeholder="https://..."
                  value={form.video_demo_url}
                  onChange={(e) => updateField("video_demo_url", e.target.value)}
                />
              </div>
            </div>
          )}

          {activeTab === 7 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium">SEO Title</label>
                <Input
                  value={form.seo_title}
                  onChange={(e) => updateField("seo_title", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium">Display Order</label>
                <Input
                  type="number"
                  value={form.display_order}
                  onChange={(e) => updateField("display_order", Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label className="text-xs font-medium">SEO Description</label>
                <Textarea
                  rows={2}
                  value={form.seo_description}
                  onChange={(e) => updateField("seo_description", e.target.value)}
                />
              </div>
              <div className="flex items-center gap-6 sm:col-span-2">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => updateField("is_published", e.target.checked)}
                    className="h-4 w-4 rounded border-input"
                  />
                  Published on Public Portfolio
                </label>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => updateField("is_featured", e.target.checked)}
                    className="h-4 w-4 rounded border-input"
                  />
                  Featured Project
                </label>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </form>
  );
}
