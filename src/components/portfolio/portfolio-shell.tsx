"use client";

import * as React from "react";
import { Navbar } from "@/components/portfolio/navbar";
import { HeroSection } from "@/components/portfolio/hero-section";
import { AboutSection } from "@/components/portfolio/about-section";
import { SkillsSection } from "@/components/portfolio/skills-section";
import { ProjectsSection } from "@/components/portfolio/projects-section";
import { ExperienceEducationSection } from "@/components/portfolio/experience-education-section";
import { CertificationsResearchSection } from "@/components/portfolio/certifications-research-section";
import { ContactSection } from "@/components/portfolio/contact-section";
import { Footer } from "@/components/portfolio/footer";
import { AnimatedBackground } from "@/components/portfolio/animated-background";
import { AiRecruiterAssistant } from "@/components/chatbot/ai-recruiter-assistant";
import type { PortfolioBundle } from "@/types/database";

interface PortfolioShellProps {
  data: PortfolioBundle;
}

export function PortfolioShell({ data }: PortfolioShellProps) {
  const [assistantOpen, setAssistantOpen] = React.useState(false);

  return (
    <div className="relative flex min-h-screen flex-col">
      <AnimatedBackground />
      <Navbar
        candidateName={data.profile?.full_name || "Intelligent AI Portfolio"}
        onOpenAssistant={() => setAssistantOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          profile={data.profile}
          socialLinks={data.socialLinks}
          activeResume={data.activeResume}
          onOpenAssistant={() => setAssistantOpen(true)}
        />

        <AboutSection profile={data.profile} />

        <SkillsSection categories={data.skillCategories} />

        <ProjectsSection projects={data.projects} />

        <ExperienceEducationSection
          experiences={data.experiences}
          education={data.education}
        />

        <CertificationsResearchSection
          certifications={data.certifications}
          achievements={data.achievements}
          publications={data.publications}
        />

        <ContactSection profile={data.profile} socialLinks={data.socialLinks} />
      </main>

      <Footer profile={data.profile} socialLinks={data.socialLinks} />

      <AiRecruiterAssistant
        open={assistantOpen}
        onOpenChange={setAssistantOpen}
        candidateName={data.profile?.full_name || "the candidate"}
        enableJdEvaluation={data.settings?.enable_jd_evaluation ?? true}
      />
    </div>
  );
}
