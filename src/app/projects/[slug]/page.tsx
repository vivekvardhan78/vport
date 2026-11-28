import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileText,
  Github,
  Layers,
  TrendingUp,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublishedProjectBySlug } from "@/lib/portfolio-data";

export const dynamic = "force-dynamic";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) {
    return { title: "Project Not Found" };
  }
  return {
    title: project.seo_title || project.title,
    description: project.seo_description || project.short_description,
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const images = [...(project.project_images ?? [])].sort(
    (a, b) => a.display_order - b.display_order
  );
  const technologies = [...(project.project_technologies ?? [])].sort(
    (a, b) => a.display_order - b.display_order
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/#projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Projects
          </Link>
          <div className="flex items-center gap-2">
            {project.github_url && (
              <a href={project.github_url} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm" className="gap-1.5">
                  <Github className="h-3.5 w-3.5" />
                  GitHub
                </Button>
              </a>
            )}
            {project.live_demo_url && (
              <a href={project.live_demo_url} target="_blank" rel="noopener noreferrer">
                <Button size="sm" className="gap-1.5">
                  <ExternalLink className="h-3.5 w-3.5" />
                  Live Demo
                </Button>
              </a>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">{project.category}</Badge>
            <Badge variant="outline">{project.project_status}</Badge>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
            {project.title}
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {project.short_description}
          </p>

          {technologies.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {technologies.map((tech) => (
                <span
                  key={tech.id}
                  className="rounded-md border border-border bg-secondary/70 px-2.5 py-1 font-mono text-xs text-foreground"
                >
                  {tech.name}
                </span>
              ))}
            </div>
          )}

          {project.research_paper_url && (
            <div className="pt-2">
              <a
                href={project.research_paper_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                <FileText className="h-4 w-4" />
                View Associated Research Paper
              </a>
            </div>
          )}
        </div>

        {/* Hero Thumbnail */}
        {project.thumbnail_url && (
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl border border-border bg-secondary">
            <Image
              src={project.thumbnail_url}
              alt={project.title}
              fill
              className="object-cover"
              priority
            />
          </div>
        )}

        {/* Problem & Solution */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Problem Statement</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
              {project.problem_statement || "Not specified."}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Solution Overview</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">
              {project.solution_summary || "Not specified."}
            </CardContent>
          </Card>
        </div>

        {/* Architecture */}
        {project.architecture_overview && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Layers className="h-4 w-4 text-primary" />
                Technical Architecture
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line font-mono">
              {project.architecture_overview}
            </CardContent>
          </Card>
        )}

        {/* Key Features & Results */}
        <div className="grid gap-6 md:grid-cols-2">
          {project.key_features.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Cpu className="h-4 w-4 text-primary" />
                  Key Features
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {project.key_features.map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {project.results_metrics.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  Results & Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {project.results_metrics.map((metric, idx) => (
                    <li key={idx} className="rounded-lg bg-secondary/60 px-3 py-2 font-mono text-xs text-foreground">
                      {metric}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Video Demo */}
        {project.video_demo_url && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Video Demonstration</CardTitle>
            </CardHeader>
            <CardContent>
              <a
                href={project.video_demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                <ExternalLink className="h-4 w-4" />
                Watch Project Demonstration
              </a>
            </CardContent>
          </Card>
        )}

        {/* Screenshots Gallery */}
        {images.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Screenshots & Diagrams</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {images.map((img) => (
                <Card key={img.id} className="overflow-hidden">
                  <div className="relative aspect-[16/10] w-full bg-secondary">
                    <Image
                      src={img.image_url}
                      alt={img.alt_text || img.caption || project.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  {img.caption && (
                    <CardContent className="p-3 text-xs text-muted-foreground">
                      {img.caption}
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
