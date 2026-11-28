"use client";

import { motion } from "framer-motion";
import { Briefcase, ExternalLink, GraduationCap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { Education, Experience } from "@/types/database";

interface ExperienceEducationSectionProps {
  experiences: Experience[];
  education: Education[];
}

export function ExperienceEducationSection({
  experiences,
  education,
}: ExperienceEducationSectionProps) {
  return (
    <section id="experience" className="border-t border-border/50 bg-card/20">
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-12">
          {/* Experience Timeline */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-400">
                04 / Experience
              </p>
              <h2 className="mt-1.5 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
                Work & Internships
              </h2>
            </div>

            {experiences.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  No experience records published yet. Add them in the Admin Dashboard.
                </CardContent>
              </Card>
            ) : (
              <div className="relative space-y-6 border-l border-indigo-500/25 pl-6">
                {experiences.map((exp, idx) => (
                  <motion.div
                    key={exp.id}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                    className="relative"
                  >
                    <span className="absolute -left-[31px] top-5 flex h-3 w-3 items-center justify-center rounded-full border-2 border-indigo-400 bg-background shadow-[0_0_10px_rgba(129,140,248,0.65)]" />
                    <Card className="border-border/70 bg-card/75 backdrop-blur-sm transition-colors hover:border-indigo-500/35">
                      <CardHeader className="pb-3">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <CardTitle className="font-heading text-lg">{exp.job_title}</CardTitle>
                            <p className="mt-0.5 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                              <Briefcase className="h-3.5 w-3.5 text-indigo-400" />
                              {exp.company}
                              {exp.location ? ` · ${exp.location}` : ""}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-1">
                            <Badge variant="secondary" className="border border-indigo-500/20 bg-indigo-500/10 text-indigo-300">
                              {exp.employment_type}
                            </Badge>
                            <span className="font-mono text-xs text-muted-foreground">
                              {formatDate(exp.start_date)} –{" "}
                              {exp.is_current ? "Present" : formatDate(exp.end_date)}
                            </span>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3 text-sm text-muted-foreground">
                        {exp.responsibilities.length > 0 && (
                          <ul className="list-disc space-y-1.5 pl-4">
                            {exp.responsibilities.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        )}

                        {exp.achievements.length > 0 && (
                          <div className="rounded-lg border border-indigo-500/15 bg-secondary/50 p-3">
                            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-foreground">
                              Key Achievements
                            </p>
                            <ul className="list-disc space-y-1 pl-4 text-xs">
                              {exp.achievements.map((ach, i) => (
                                <li key={i}>{ach}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <div className="flex flex-wrap gap-1.5">
                            {exp.technologies.map((tech) => (
                              <span
                                key={tech}
                                className="rounded-md border border-border/80 bg-secondary/60 px-2 py-0.5 font-mono text-[11px] text-foreground/90"
                              >
                                {tech}
                              </span>
                            ))}
                          </div>
                          {exp.proof_url && (
                            <a
                              href={exp.proof_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:underline"
                            >
                              Certificate / Proof
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Education Column */}
          <div className="space-y-6 lg:col-span-5">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-400">
                05 / Academics
              </p>
              <h2 className="mt-1.5 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
                Education
              </h2>
            </div>

            {education.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  No education records published yet. Add them in the Admin Dashboard.
                </CardContent>
              </Card>
            ) : (
              <div className="relative space-y-4 border-l border-indigo-500/25 pl-6">
                {education.map((edu, idx) => (
                  <motion.div
                    key={edu.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                    className="relative"
                  >
                    <span className="absolute -left-[31px] top-5 flex h-3 w-3 items-center justify-center rounded-full border-2 border-violet-400 bg-background shadow-[0_0_10px_rgba(167,139,250,0.65)]" />
                    <Card className="border-border/70 bg-card/75 backdrop-blur-sm">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5">
                            <div className="mt-0.5 rounded-lg border border-indigo-500/20 bg-indigo-500/10 p-2 text-indigo-400">
                              <GraduationCap className="h-4 w-4" />
                            </div>
                            <div>
                              <CardTitle className="font-heading text-base">{edu.degree}</CardTitle>
                              {edu.branch && (
                                <p className="text-xs font-medium text-indigo-400">{edu.branch}</p>
                              )}
                              <p className="mt-0.5 text-sm text-muted-foreground">
                                {edu.institution}
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 font-mono text-xs text-muted-foreground">
                            {edu.start_year} – {edu.is_current ? "Present" : edu.end_year ?? ""}
                          </span>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3 text-sm">
                        {edu.grade && (
                          <p className="font-mono text-xs text-foreground">
                            Score / CGPA: <span className="font-semibold text-indigo-300">{edu.grade}</span>
                          </p>
                        )}
                        {edu.relevant_coursework.length > 0 && (
                          <div>
                            <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                              Relevant Coursework
                            </p>
                            <div className="flex flex-wrap gap-1.5">
                              {edu.relevant_coursework.map((course) => (
                                <Badge key={course} variant="outline" className="text-[11px]">
                                  {course}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
