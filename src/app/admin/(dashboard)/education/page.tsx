"use client";

import * as React from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import type { Education } from "@/types/database";

export default function AdminEducationPage() {
  const [items, setItems] = React.useState<Education[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [form, setForm] = React.useState({
    institution: "",
    degree: "",
    branch: "",
    start_year: new Date().getFullYear() - 4,
    end_year: new Date().getFullYear(),
    is_current: false,
    grade: "",
    relevant_coursework: "",
  });

  const load = React.useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("education")
      .select("*")
      .order("display_order");
    setItems((data as Education[]) ?? []);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.from("education").insert({
      institution: form.institution.trim(),
      degree: form.degree.trim(),
      branch: form.branch.trim() || null,
      start_year: Number(form.start_year),
      end_year: form.is_current ? null : Number(form.end_year),
      is_current: form.is_current,
      grade: form.grade.trim() || null,
      relevant_coursework: form.relevant_coursework
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      display_order: items.length + 1,
      is_published: true,
    });

    if (error) toast.error(error.message);
    else {
      toast.success("Education added.");
      setForm({
        institution: "",
        degree: "",
        branch: "",
        start_year: new Date().getFullYear() - 4,
        end_year: new Date().getFullYear(),
        is_current: false,
        grade: "",
        relevant_coursework: "",
      });
      load();
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this education record?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("education").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Deleted.");
      load();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Education</h1>
        <p className="text-sm text-muted-foreground">
          Add, edit, and remove academic degrees and relevant coursework.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Education Record</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Institution *"
              value={form.institution}
              onChange={(e) => setForm({ ...form, institution: e.target.value })}
            />
            <Input
              required
              placeholder="Degree (e.g., B.Tech) *"
              value={form.degree}
              onChange={(e) => setForm({ ...form, degree: e.target.value })}
            />
            <Input
              placeholder="Branch / Major (e.g., AI & Data Science)"
              value={form.branch}
              onChange={(e) => setForm({ ...form, branch: e.target.value })}
            />
            <Input
              placeholder="CGPA / Percentage"
              value={form.grade}
              onChange={(e) => setForm({ ...form, grade: e.target.value })}
            />
            <Input
              required
              type="number"
              placeholder="Start Year"
              value={form.start_year}
              onChange={(e) => setForm({ ...form, start_year: Number(e.target.value) })}
            />
            <Input
              type="number"
              disabled={form.is_current}
              placeholder="End Year"
              value={form.end_year}
              onChange={(e) => setForm({ ...form, end_year: Number(e.target.value) })}
            />
            <label className="flex items-center gap-2 text-xs sm:col-span-2">
              <input
                type="checkbox"
                checked={form.is_current}
                onChange={(e) => setForm({ ...form, is_current: e.target.checked })}
              />
              Currently pursuing
            </label>
            <Textarea
              rows={2}
              className="sm:col-span-2"
              placeholder="Relevant coursework (comma-separated)"
              value={form.relevant_coursework}
              onChange={(e) => setForm({ ...form, relevant_coursework: e.target.value })}
            />
            <Button type="submit" className="gap-2 sm:w-fit">
              <Plus className="h-4 w-4" />
              Add Education
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      ) : (
        <div className="space-y-3">
          {items.map((edu) => (
            <Card key={edu.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="font-semibold">
                    {edu.degree} {edu.branch ? `· ${edu.branch}` : ""}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {edu.institution} ({edu.start_year}–{edu.is_current ? "Present" : edu.end_year})
                    {edu.grade ? ` · ${edu.grade}` : ""}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => handleDelete(edu.id)}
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
