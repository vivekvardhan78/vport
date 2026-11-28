"use client";

import { motion } from "framer-motion";
import {
  BrainCircuit,
  Cloud,
  Code2,
  Database,
  Layout,
  LineChart,
  Server,
  Star,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { SkillCategory } from "@/types/database";

interface SkillsSectionProps {
  categories: SkillCategory[];
}

function getCategoryIcon(slug: string) {
  if (slug.includes("language")) return Code2;
  if (slug.includes("frontend")) return Layout;
  if (slug.includes("backend")) return Server;
  if (slug.includes("database")) return Database;
  if (slug.includes("generative") || slug.includes("llm")) return BrainCircuit;
  if (slug.includes("machine")) return LineChart;
  if (slug.includes("artificial")) return BrainCircuit;
  if (slug.includes("cloud")) return Cloud;
  return Wrench;
}

export function SkillsSection({ categories }: SkillsSectionProps) {
  const nonEmptyCategories = categories.filter((c) => (c.skills?.length ?? 0) > 0);
  const featuredSkills = categories.flatMap((c) =>
    (c.skills ?? []).filter((s) => s.is_featured)
  );

  return (
    <section id="skills" className="border-t border-border/50 bg-card/20">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-400">
              02 / Capabilities
            </p>
            <h2 className="mt-1.5 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Technical Skills
            </h2>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            Core engineering stack across Generative AI, Machine Learning, and Full-Stack systems.
          </p>
        </div>

        {featuredSkills.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4 }}
            className="mb-8 rounded-xl border border-indigo-500/25 bg-gradient-to-r from-indigo-500/10 via-violet-500/5 to-transparent p-5"
          >
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">
              <Star className="h-3.5 w-3.5 fill-current" />
              Core Stack Highlights
            </div>
            <div className="flex flex-wrap gap-2">
              {featuredSkills.map((skill) => (
                <Badge
                  key={skill.id}
                  variant="default"
                  className="border border-indigo-500/30 bg-indigo-500/15 px-3 py-1 text-xs text-indigo-300"
                >
                  {skill.name}
                </Badge>
              ))}
            </div>
          </motion.div>
        )}

        {nonEmptyCategories.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center text-sm text-muted-foreground">
              No skills published yet. Add skills and assign categories in the Admin Dashboard.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {nonEmptyCategories.map((category, idx) => {
              const Icon = getCategoryIcon(category.slug);
              return (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                >
                  <Card className="h-full border-border/70 bg-card/70 backdrop-blur-sm transition-all duration-300 hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-950/20">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2.5 text-base font-semibold">
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-500/20 bg-indigo-500/10 text-indigo-400">
                          <Icon className="h-4 w-4" />
                        </span>
                        <span>{category.name}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-1.5">
                        {(category.skills ?? []).map((skill) => (
                          <span
                            key={skill.id}
                            className="inline-flex items-center gap-1 rounded-lg border border-border/80 bg-secondary/60 px-2.5 py-1 text-xs font-medium text-foreground/90 transition-colors hover:border-indigo-500/40 hover:bg-indigo-500/10"
                          >
                            {skill.is_featured && (
                              <Star className="h-2.5 w-2.5 fill-indigo-400 text-indigo-400" />
                            )}
                            {skill.name}
                          </span>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
