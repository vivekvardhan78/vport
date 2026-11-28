"use client";

import * as React from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import type { EmploymentType, Experience } from "@/types/database";

const TYPES: EmploymentType[] = [
  "Internship",
  "Full-time",
  "Part-time",
  "Contract",
  "Freelance",
  "Research",
];

export default function AdminExperiencePage() {
  const [items, setItems] = React.useState<Experience[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [form, setForm] = React.useState({
    company: "",
    job_title: "",
    employment_type: "Internship" as EmploymentType,
    location: "",
    start_date: "",
    end_date: "",
    is_current: false,
    responsibilities: "",
    technologies: "",
    achievements: "",
    proof_url: "",
  });

  const load = React.useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("experiences")
      .select("*")
      .order("display_order");
    setItems((data as Experience[]) ?? []);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.from("experiences").insert({
      company: form.company.trim(),
      job_title: form.job_title.trim(),
      employment_type: form.employment_type,
      location: form.location.trim() || null,
      start_date: form.start_date,
      end_date: form.is_current ? null : form.end_date || null,
      is_current: form.is_current,
      responsibilities: form.responsibilities
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      technologies: form.technologies
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      achievements: form.achievements
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      proof_url: form.proof_url.trim() || null,
      display_order: items.length + 1,
      is_published: true,
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Experience added.");
      setForm({
        company: "",
        job_title: "",
        employment_type: "Internship",
        location: "",
        start_date: "",
        end_date: "",
        is_current: false,
        responsibilities: "",
        technologies: "",
        achievements: "",
        proof_url: "",
      });
      load();
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this experience record?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("experiences").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Deleted.");
      load();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Experience</h1>
        <p className="text-sm text-muted-foreground">
          Manage internships, full-time roles, and research positions.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Experience</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Job Title *"
              value={form.job_title}
              onChange={(e) => setForm({ ...form, job_title: e.target.value })}
            />
            <Input
              required
              placeholder="Company / Organization *"
              value={form.company}
              onChange={(e) => setForm({ ...form, company: e.target.value })}
            />
            <select
              value={form.employment_type}
              onChange={(e) =>
                setForm({ ...form, employment_type: e.target.value as EmploymentType })
              }
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <Input
              placeholder="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
            <div className="space-y-1">
              <label className="text-xs font-medium">Start Date *</label>
              <Input
                required
                type="date"
                value={form.start_date}
                onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">End Date</label>
              <Input
                type="date"
                disabled={form.is_current}
                value={form.end_date}
                onChange={(e) => setForm({ ...form, end_date: e.target.value })}
              />
            </div>
            <label className="flex items-center gap-2 text-xs sm:col-span-2">
              <input
                type="checkbox"
                checked={form.is_current}
                onChange={(e) => setForm({ ...form, is_current: e.target.checked })}
              />
              Currently working here
            </label>
            <Textarea
              rows={3}
              placeholder="Responsibilities (one per line)"
              value={form.responsibilities}
              onChange={(e) => setForm({ ...form, responsibilities: e.target.value })}
            />
            <Textarea
              rows={3}
              placeholder="Achievements (one per line)"
              value={form.achievements}
              onChange={(e) => setForm({ ...form, achievements: e.target.value })}
            />
            <Input
              placeholder="Technologies (comma-separated)"
              value={form.technologies}
              onChange={(e) => setForm({ ...form, technologies: e.target.value })}
            />
            <Input
              type="url"
              placeholder="Certificate / Proof URL"
              value={form.proof_url}
              onChange={(e) => setForm({ ...form, proof_url: e.target.value })}
            />
            <Button type="submit" className="gap-2 sm:w-fit">
              <Plus className="h-4 w-4" />
              Add Experience
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      ) : (
        <div className="space-y-3">
          {items.map((exp) => (
            <Card key={exp.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{exp.job_title}</p>
                    <Badge variant="outline">{exp.employment_type}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {exp.company} · {formatDate(exp.start_date)} –{" "}
                    {exp.is_current ? "Present" : formatDate(exp.end_date)}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => handleDelete(exp.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
