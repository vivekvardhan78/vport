"use client";

import { motion } from "framer-motion";
import { Compass, GraduationCap, Lightbulb, Target, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Profile } from "@/types/database";

interface AboutSectionProps {
  profile: Profile | null;
}

export function AboutSection({ profile }: AboutSectionProps) {
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-400">01 / Profile</p>
          <h2 className="mt-1.5 font-heading text-3xl font-bold tracking-tight sm:text-4xl">About Me</h2>
        </div>
        <p className="max-w-md text-sm text-muted-foreground">
          Background, technical direction, and engineering philosophy.
        </p>
      </div>

      {/* Asymmetric Bento Grid */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.45 }}
        className="grid gap-4 md:grid-cols-12"
      >
        <Card className="md:col-span-7">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <User className="h-4 w-4 text-primary" />
              Professional Introduction
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm leading-relaxed text-muted-foreground">
            <p>
              {profile?.about_intro ||
                "No professional introduction added yet. Add this in the Admin Dashboard under Profile Management."}
            </p>
            {profile?.philosophy && (
              <blockquote className="border-l-2 border-primary/50 pl-4 italic text-foreground">
                “{profile.philosophy}”
              </blockquote>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Target className="h-4 w-4 text-primary" />
              Career Objectives
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-muted-foreground">
            {profile?.career_objectives ||
              "Career objectives can be configured from the Admin Dashboard."}
          </CardContent>
        </Card>

        <Card className="md:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Compass className="h-4 w-4 text-primary" />
              Specializations
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {profile?.specializations?.length ? (
              profile.specializations.map((item) => (
                <Badge key={item} variant="secondary">
                  {item}
                </Badge>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">Not specified yet.</p>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Lightbulb className="h-4 w-4 text-primary" />
              Technical Interests
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {profile?.technical_interests?.length ? (
              profile.technical_interests.map((item) => (
                <Badge key={item} variant="outline">
                  {item}
                </Badge>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">Not specified yet.</p>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <GraduationCap className="h-4 w-4 text-primary" />
              Education Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm leading-relaxed text-muted-foreground">
            {profile?.education_summary ||
              "Add your education summary in the Admin Dashboard."}
          </CardContent>
        </Card>
      </motion.div>
    </section>
  );
}
