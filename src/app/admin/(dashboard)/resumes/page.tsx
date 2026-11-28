"use client";

import * as React from "react";
import { CheckCircle2, FileText, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { formatBytes, formatDate } from "@/lib/utils";
import type { Resume } from "@/types/database";

export default function AdminResumesPage() {
  const [resumes, setResumes] = React.useState<Resume[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [form, setForm] = React.useState({
    title: "Software & AI Engineer Resume",
    version_label: "v1.0",
    file_url: null as string | null,
    file_name: "",
    file_size_bytes: 0,
    set_active: true,
  });

  const load = React.useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("resumes")
      .select("*")
      .order("created_at", { ascending: false });
    setResumes((data as Resume[]) ?? []);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!form.file_url) {
      toast.error("Please upload a PDF resume first.");
      return;
    }

    const supabase = createClient();
    if (form.set_active) {
      await supabase.from("resumes").update({ is_active: false }).neq("id", "00000000-0000-0000-0000-000000000000");
    }

    const { error } = await supabase.from("resumes").insert({
      title: form.title.trim(),
      version_label: form.version_label.trim(),
      file_url: form.file_url,
      file_name: form.file_name || "resume.pdf",
      file_size_bytes: form.file_size_bytes || null,
      is_active: form.set_active,
    });

    if (error) toast.error(error.message);
    else {
      toast.success("Resume version saved.");
      setForm({
        title: "Software & AI Engineer Resume",
        version_label: "",
        file_url: null,
        file_name: "",
        file_size_bytes: 0,
        set_active: true,
      });
      load();
    }
  }

  async function handleSetActive(id: string) {
    const supabase = createClient();
    await supabase.from("resumes").update({ is_active: false }).neq("id", id);
    const { error } = await supabase.from("resumes").update({ is_active: true }).eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Active downloadable resume updated.");
      load();
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this resume version?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("resumes").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Resume deleted.");
      load();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Resume Management</h1>
        <p className="text-sm text-muted-foreground">
          Upload PDF resume versions and choose which one is active on the public Hero section.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upload New Resume Version</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Resume Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <Input
              required
              placeholder="Version Label (e.g., v2.1 - AI Focus)"
              value={form.version_label}
              onChange={(e) => setForm({ ...form, version_label: e.target.value })}
            />
            <div className="sm:col-span-2">
              <FileUploadField
                bucket="resumes"
                label="Resume PDF (max 10 MB)"
                value={form.file_url}
                onChange={(url, meta) =>
                  setForm({
                    ...form,
                    file_url: url,
                    file_name: meta?.name ?? "resume.pdf",
                    file_size_bytes: meta?.size ?? 0,
                  })
                }
                accept="application/pdf"
                maxSizeMb={10}
                previewType="file"
              />
            </div>
            <label className="flex items-center gap-2 text-xs sm:col-span-2">
              <input
                type="checkbox"
                checked={form.set_active}
                onChange={(e) => setForm({ ...form, set_active: e.target.checked })}
              />
              Set as active downloadable resume immediately
            </label>
            <Button type="submit" className="gap-2 sm:w-fit">
              <Plus className="h-4 w-4" />
              Save Resume
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      ) : (
        <div className="space-y-3">
          {resumes.map((res) => (
            <Card key={res.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-primary" />
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{res.title}</p>
                      <Badge variant="outline">{res.version_label}</Badge>
                      {res.is_active && <Badge variant="success">Active</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {res.file_name} · {formatBytes(res.file_size_bytes)} ·{" "}
                      {formatDate(res.created_at)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!res.is_active && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5"
                      onClick={() => handleSetActive(res.id)}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Set Active
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() => handleDelete(res.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
