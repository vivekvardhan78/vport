"use client";

import * as React from "react";
import { CheckCircle2, Github, Linkedin, Mail, Send } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import type { Profile, SocialLink } from "@/types/database";

interface ContactSectionProps {
  profile: Profile | null;
  socialLinks: SocialLink[];
}

export function ContactSection({ profile, socialLinks }: ContactSectionProps) {
  const [form, setForm] = React.useState({
    sender_name: "",
    sender_email: "",
    company: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const githubLink = socialLinks.find((s) => s.platform.toLowerCase().includes("github"));
  const linkedinLink = socialLinks.find((s) => s.platform.toLowerCase().includes("linkedin"));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send message");
      }
      setSubmitted(true);
      setForm({ sender_name: "", sender_email: "", company: "", subject: "", message: "" });
      toast.success("Message sent! Thank you for reaching out.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not send message.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-400">
            08 / Connect
          </p>
          <h2 className="mt-1.5 font-heading text-3xl font-bold tracking-tight sm:text-4xl">Get in Touch</h2>
        </div>
        <p className="max-w-md text-sm text-muted-foreground">
          Direct inquiries for engineering roles, research collaborations, or technical discussions.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Availability & Channels</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="mb-1.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Status
                </p>
                <Badge variant={profile?.is_available ?? true ? "success" : "secondary"}>
                  {profile?.availability_status || "Open to Opportunities"}
                </Badge>
              </div>

              {profile?.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-secondary"
                >
                  <Mail className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="font-medium text-foreground">{profile.email}</p>
                  </div>
                </a>
              )}

              {linkedinLink && (
                <a
                  href={linkedinLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-secondary"
                >
                  <Linkedin className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">LinkedIn</p>
                    <p className="font-medium text-foreground">{linkedinLink.label}</p>
                  </div>
                </a>
              )}

              {githubLink && (
                <a
                  href={githubLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-secondary"
                >
                  <Github className="h-4 w-4 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">GitHub</p>
                    <p className="font-medium text-foreground">{githubLink.label}</p>
                  </div>
                </a>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Send a Message</CardTitle>
            </CardHeader>
            <CardContent>
              {submitted ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <CheckCircle2 className="mb-3 h-10 w-10 text-emerald-500" />
                  <h3 className="text-lg font-semibold">Message Received</h3>
                  <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                    Your message has been saved securely. You can send another inquiry anytime.
                  </p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => setSubmitted(false)}
                  >
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label htmlFor="sender_name" className="text-xs font-medium">
                        Full Name *
                      </label>
                      <Input
                        id="sender_name"
                        required
                        placeholder="Jane Recruiter"
                        value={form.sender_name}
                        onChange={(e) => setForm({ ...form, sender_name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="sender_email" className="text-xs font-medium">
                        Email Address *
                      </label>
                      <Input
                        id="sender_email"
                        type="email"
                        required
                        placeholder="jane@company.com"
                        value={form.sender_email}
                        onChange={(e) => setForm({ ...form, sender_email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label htmlFor="company" className="text-xs font-medium">
                        Company / Organization
                      </label>
                      <Input
                        id="company"
                        placeholder="Optional"
                        value={form.company}
                        onChange={(e) => setForm({ ...form, company: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label htmlFor="subject" className="text-xs font-medium">
                        Subject *
                      </label>
                      <Input
                        id="subject"
                        required
                        placeholder="AI Engineer Opportunity"
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="message" className="text-xs font-medium">
                      Message *
                    </label>
                    <Textarea
                      id="message"
                      required
                      rows={4}
                      placeholder="Share role details, timeline, or questions..."
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
                  </div>

                  <Button type="submit" disabled={submitting} className="w-full gap-2 sm:w-auto">
                    <Send className="h-4 w-4" />
                    {submitting ? "Sending..." : "Send Message"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
