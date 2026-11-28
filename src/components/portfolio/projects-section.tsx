"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, FileText, FolderKanban, Github } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { Project, ProjectCategory } from "@/types/database";

const CATEGORIES: Array<"All" | ProjectCategory> = [
  "All",
  "AI/ML",
  "Generative AI",
  "Full Stack",
  "Data Science",
  "Data Engineering",
  "Research",
  "IoT",
];

interface ProjectsSectionProps {
  projects: Project[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = React.useState<"All" | ProjectCategory>("All");

  const filtered =
    activeCategory === "All"
      ? projects
      : projects.filter((p) => p.category === activeCategory);

  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-400">
            03 / Selected Work
          </p>
          <h2 className="mt-1.5 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Projects
          </h2>
        </div>
        <p className="max-w-md text-sm text-muted-foreground">
          Production AI applications, data analytics systems, and full-stack platforms.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="mb-8 flex flex-wrap gap-2">
        {CATEGORIES.map((category) => {
          const isActive = activeCategory === category;
          return (
            <Button
              key={category}
              variant={isActive ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveCategory(category)}
              className={
                isActive
                  ? "rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-sm"
                  : "rounded-xl border-border/70 bg-card/50 hover:border-indigo-500/40"
              }
            >
              {category}
            </Button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <FolderKanban className="mb-3 h-8 w-8 text-muted-foreground/60" />
            <p className="text-sm font-medium text-foreground">
              {projects.length === 0
                ? "No published projects yet"
                : `No projects in ${activeCategory}`}
            </p>
            <p className="mt-1 max-w-sm text-xs text-muted-foreground">
              {projects.length === 0
                ? "Publish your projects or sync from GitHub in the Admin Dashboard."
                : "Try selecting another category filter above."}
            </p>
          </CardContent>
        </Card>
      ) : (
        /* Asymmetric Bento Grid */
        <div className="grid gap-5 md:grid-cols-6">
          {filtered.map((project, idx) => {
            // Varied Bento spans: first featured project spans 4 cols, second spans 2, or 3/3
            const isHeroBento = project.is_featured && idx === 0 && filtered.length >= 2;
            const colSpanClass = isHeroBento
              ? "md:col-span-4"
              : idx === 1 && filtered[0]?.is_featured
              ? "md:col-span-2"
              : idx % 5 === 3 && filtered.length > 4
              ? "md:col-span-4"
              : "md:col-span-3 lg:col-span-2";

            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
                className={colSpanClass}
              >
                <Card className="group flex h-full flex-col overflow-hidden border-border/70 bg-card/75 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/45 hover:shadow-xl hover:shadow-indigo-950/25">
                  <Link
                    href={`/projects/${project.slug}`}
                    className={`relative block overflow-hidden bg-secondary/40 ${
                      isHeroBento ? "aspect-[21/9]" : "aspect-[16/9]"
                    }`}
                  >
                    {project.thumbnail_url ? (
                      <Image
                        src={project.thumbnail_url}
                        alt={project.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-indigo-950/80 via-slate-900/90 to-violet-950/70 p-6">
                        <div className="bg-fine-grid absolute inset-0 opacity-60" />
                        <span className="relative text-center font-heading text-xl font-semibold tracking-tight text-indigo-200/80 sm:text-2xl">
                          {project.title}
                        </span>
                      </div>
                    )}
                    <div className="absolute left-3 top-3 flex items-center gap-2">
                      <Badge className="border-indigo-500/30 bg-background/85 text-foreground backdrop-blur-md">
                        {project.category}
                      </Badge>
                      <Badge variant="outline" className="bg-background/85 backdrop-blur-md">
                        {project.project_status}
                      </Badge>
                    </div>
                  </Link>

                  <CardHeader className="pb-2">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-start justify-between gap-2 group-hover:text-indigo-400"
                    >
                      <CardTitle className="font-heading text-lg font-semibold leading-snug">
                        {project.title}
                      </CardTitle>
                      <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-indigo-400" />
                    </Link>
                  </CardHeader>

                  <CardContent className="flex-1 space-y-4">
                    <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {project.short_description}
                    </p>

                    {project.project_technologies && project.project_technologies.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {project.project_technologies.slice(0, 6).map((tech) => (
                          <span
                            key={tech.id}
                            className="rounded-md border border-border/80 bg-secondary/60 px-2 py-0.5 font-mono text-[11px] text-secondary-foreground"
                          >
                            {tech.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </CardContent>

                  <CardFooter className="flex items-center justify-between border-t border-border/50 pt-3.5">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="text-xs font-medium text-indigo-400 transition-colors hover:text-indigo-300"
                    >
                      View Case Study →
                    </Link>

                    <div className="flex items-center gap-1.5">
                      {project.github_url && (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} GitHub`}
                          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        >
                          <Github className="h-4 w-4" />
                        </a>
                      )}
                      {project.live_demo_url && (
                        <a
                          href={project.live_demo_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} Live Demo`}
                          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      )}
                      {project.research_paper_url && (
                        <a
                          href={project.research_paper_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${project.title} Research Paper`}
                          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                        >
                          <FileText className="h-4 w-4" />
                        </a>
                      )}
                    </div>
                  </CardFooter>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
