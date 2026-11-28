"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Download,
  Github,
  Linkedin,
  MapPin,
} from "lucide-react";
import { HeroAiVisual } from "@/components/portfolio/hero-ai-visual";
import { Button } from "@/components/ui/button";
import type { Profile, Resume, SocialLink } from "@/types/database";

interface HeroSectionProps {
  profile: Profile | null;
  socialLinks: SocialLink[];
  activeResume: Resume | null;
  onOpenAssistant?: () => void;
}

export function HeroSection({
  profile,
  socialLinks,
  activeResume,
  onOpenAssistant,
}: HeroSectionProps) {
  const githubLink = socialLinks.find((s) =>
    s.platform.toLowerCase().includes("github")
  );
  const linkedinLink = socialLinks.find((s) =>
    s.platform.toLowerCase().includes("linkedin")
  );

  const candidateName = profile?.full_name || "Vandana Vivek Vardhan";
  const headline =
    profile?.headline ||
    "Data Scientist | Machine Learning Engineer | Generative AI Engineer";
  const shortIntro =
    profile?.short_intro ||
    "Computer Science and Engineering (Data Science) undergraduate with experience in Generative AI, LLM application development, RAG, AI agents, Machine Learning, and Full-Stack Development.";
  const currentFocus =
    profile?.current_focus ||
    "Generative AI | RAG Systems | AI Agents | Production ML Applications";

  return (
    <section className="relative overflow-hidden border-b border-border/50">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Column: Introduction & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="space-y-6 lg:col-span-7"
          >
            {/* Availability & Location */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-400">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                </span>
                {profile?.availability_status || "Open to AI / ML & Data Science Roles"}
              </span>

              {profile?.location && (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-indigo-400" />
                  {profile.location}
                </span>
              )}
            </div>

            {/* Dominant Name & Editorial Role Subtitle */}
            <div className="space-y-3">
              <h1 className="font-heading text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                {candidateName}
              </h1>
              <p className="bg-gradient-to-r from-indigo-400 via-violet-400 to-sky-400 bg-clip-text font-heading text-lg font-medium tracking-tight text-transparent sm:text-2xl">
                {headline}
              </p>
            </div>

            {/* Summary & Recognition */}
            <div className="space-y-3">
              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
                {shortIntro}
              </p>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-300">
                <Award className="h-4 w-4 shrink-0 text-indigo-400" />
                <span>Smart India Hackathon 2025 National Level Finalist</span>
              </div>
            </div>

            {/* Current Focus Block */}
            <div className="rounded-xl border border-indigo-500/20 bg-card/70 px-4 py-3 backdrop-blur-sm">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-indigo-400">
                Current Focus
              </p>
              <p className="mt-1 text-xs font-medium text-foreground sm:text-sm">
                {currentFocus}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link href="#projects">
                <Button
                  size="lg"
                  className="gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25 transition-all hover:-translate-y-0.5 hover:from-indigo-400 hover:to-violet-500 hover:shadow-indigo-500/40"
                >
                  Explore Projects
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>

              {activeResume ? (
                <a
                  href={activeResume.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={activeResume.file_name}
                >
                  <Button
                    variant="outline"
                    size="lg"
                    className="gap-2 rounded-xl border-border/80 bg-card/60 backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-indigo-400/50 hover:bg-secondary/80"
                  >
                    <Download className="h-4 w-4" />
                    Download Resume
                  </Button>
                </a>
              ) : (
                <Button
                  variant="outline"
                  size="lg"
                  disabled
                  className="gap-2 rounded-xl"
                >
                  <Download className="h-4 w-4" />
                  Resume Pending
                </Button>
              )}

              {onOpenAssistant && (
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={onOpenAssistant}
                  className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-300 transition-all hover:-translate-y-0.5 hover:bg-indigo-500/20 hover:text-indigo-200"
                >
                  Ask AI Recruiter Assistant
                </Button>
              )}
            </div>

            {/* Social Links */}
            {(githubLink || linkedinLink) && (
              <div className="flex items-center gap-5 pt-2">
                {githubLink && (
                  <a
                    href={githubLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub</span>
                  </a>
                )}
                {linkedinLink && (
                  <a
                    href={linkedinLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Linkedin className="h-4 w-4" />
                    <span>LinkedIn</span>
                  </a>
                )}
              </div>
            )}
          </motion.div>

          {/* Right Column: Futuristic AI Engineering Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="flex justify-center lg:col-span-5 lg:justify-end"
          >
            <HeroAiVisual
              profileImageUrl={profile?.profile_image_url}
              candidateName={candidateName}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
