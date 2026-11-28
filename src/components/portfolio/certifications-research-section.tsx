"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Award, BookOpen, ExternalLink, FileText, Github, ShieldCheck, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import type { Achievement, Certification, Publication } from "@/types/database";

interface CertificationsResearchSectionProps {
  certifications: Certification[];
  achievements: Achievement[];
  publications: Publication[];
}

export function CertificationsResearchSection({
  certifications,
  achievements,
  publications,
}: CertificationsResearchSectionProps) {
  return (
    <>
      {/* Certifications & Achievements */}
      <section id="certifications" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-400">
              06 / Credentials
            </p>
            <h2 className="mt-1.5 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
              Certifications & Achievements
            </h2>
          </div>
          <p className="max-w-md text-sm text-muted-foreground">
            Verified credentials, national-level hackathons, and technical milestones.
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Certifications Gallery */}
          <div className="space-y-4 lg:col-span-7">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-indigo-400" />
              Certifications
            </h3>

            {certifications.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  No certifications published yet.
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {certifications.map((cert) => (
                  <Card
                    key={cert.id}
                    className="flex flex-col overflow-hidden border-border/70 bg-card/75 backdrop-blur-sm transition-colors hover:border-indigo-500/35"
                  >
                    {cert.certificate_file_url && cert.certificate_file_type === "image" && (
                      <div className="relative aspect-[16/10] w-full border-b border-border bg-secondary">
                        <Image
                          src={cert.certificate_file_url}
                          alt={cert.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                    <CardHeader className="pb-2">
                      <CardTitle className="font-heading text-base">{cert.name}</CardTitle>
                      <p className="text-xs font-medium text-indigo-400">
                        {cert.issuing_organization}
                      </p>
                    </CardHeader>
                    <CardContent className="flex-1 space-y-1 text-xs text-muted-foreground">
                      {cert.issue_date && <p>Issued: {formatDate(cert.issue_date)}</p>}
                      {cert.credential_id && (
                        <p className="font-mono text-[11px]">ID: {cert.credential_id}</p>
                      )}
                    </CardContent>
                    {(cert.credential_url || cert.certificate_file_url) && (
                      <CardFooter className="flex items-center gap-3 border-t border-border/50 pt-3">
                        {cert.credential_url && (
                          <a
                            href={cert.credential_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:underline"
                          >
                            Verify
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        {cert.certificate_file_url && (
                          <a
                            href={cert.certificate_file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
                          >
                            <FileText className="h-3 w-3" />
                            View File
                          </a>
                        )}
                      </CardFooter>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Achievements */}
          <div className="space-y-4 lg:col-span-5">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Trophy className="h-4 w-4 text-indigo-400" />
              Awards, Hackathons & Leadership
            </h3>

            {achievements.length === 0 ? (
              <Card className="border-dashed">
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  No achievements published yet.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {achievements.map((ach) => (
                  <Card
                    key={ach.id}
                    className="border-border/70 bg-card/75 backdrop-blur-sm transition-colors hover:border-indigo-500/35"
                  >
                    <CardContent className="space-y-1.5 p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Award className="h-4 w-4 shrink-0 text-indigo-400" />
                          <p className="text-sm font-semibold">{ach.title}</p>
                        </div>
                        <Badge variant="outline" className="text-[11px]">
                          {ach.category}
                        </Badge>
                      </div>
                      {(ach.issuer_or_event || ach.achieved_date) && (
                        <p className="text-xs text-muted-foreground">
                          {ach.issuer_or_event}
                          {ach.achieved_date ? ` · ${formatDate(ach.achieved_date)}` : ""}
                        </p>
                      )}
                      {ach.description && (
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {ach.description}
                        </p>
                      )}
                      {ach.proof_url && (
                        <a
                          href={ach.proof_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:underline"
                        >
                          View Proof
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Research & Publications Timeline */}
      <section id="research" className="border-t border-border/50 bg-card/20">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-400">
                07 / Research
              </p>
              <h2 className="mt-1.5 font-heading text-3xl font-bold tracking-tight sm:text-4xl">
                Research & Publications
              </h2>
            </div>
            <p className="max-w-md text-sm text-muted-foreground">
              Methodologies, datasets, evaluation metrics, and open-source research artifacts.
            </p>
          </div>

          {publications.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-12 text-center text-sm text-muted-foreground">
                No research publications published yet. Add them in the Admin Dashboard.
              </CardContent>
            </Card>
          ) : (
            <div className="relative space-y-6 border-l border-indigo-500/25 pl-6">
              {publications.map((pub, idx) => (
                <motion.div
                  key={pub.id}
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="relative"
                >
                  <span className="absolute -left-[31px] top-6 flex h-3 w-3 items-center justify-center rounded-full border-2 border-indigo-400 bg-background shadow-[0_0_10px_rgba(129,140,248,0.65)]" />
                  <Card className="border-border/70 bg-card/75 backdrop-blur-sm">
                    <CardHeader>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <Badge className="border-indigo-500/30 bg-indigo-500/15 text-indigo-300">
                          {pub.publication_status}
                        </Badge>
                        {pub.venue && (
                          <span className="font-mono text-xs text-muted-foreground">{pub.venue}</span>
                        )}
                      </div>
                      <CardTitle className="flex items-start gap-2 font-heading text-lg leading-snug">
                        <BookOpen className="mt-1 h-4 w-4 shrink-0 text-indigo-400" />
                        <span>{pub.title}</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm text-muted-foreground">
                      {pub.abstract && <p className="leading-relaxed">{pub.abstract}</p>}

                      {pub.methodology && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
                            Methodology
                          </p>
                          <p className="mt-1 text-xs leading-relaxed">{pub.methodology}</p>
                        </div>
                      )}

                      {pub.models_and_datasets.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {pub.models_and_datasets.map((item) => (
                            <Badge key={item} variant="secondary" className="text-[11px]">
                              {item}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {pub.evaluation_metrics.length > 0 && (
                        <div className="rounded-lg bg-secondary/50 p-3">
                          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-foreground">
                            Evaluation Metrics
                          </p>
                          <ul className="list-disc space-y-0.5 pl-4 text-xs">
                            {pub.evaluation_metrics.map((m, i) => (
                              <li key={i}>{m}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                    {(pub.paper_url || pub.document_url || pub.github_url) && (
                      <CardFooter className="flex flex-wrap items-center gap-4 border-t border-border/50 pt-4">
                        {pub.paper_url && (
                          <a
                            href={pub.paper_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-400 hover:underline"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Read Paper
                          </a>
                        )}
                        {pub.document_url && (
                          <a
                            href={pub.document_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground hover:underline"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            PDF Document
                          </a>
                        )}
                        {pub.github_url && (
                          <a
                            href={pub.github_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                          >
                            <Github className="h-3.5 w-3.5" />
                            Repository
                          </a>
                        )}
                      </CardFooter>
                    )}
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
