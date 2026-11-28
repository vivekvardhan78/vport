"use client";

import * as React from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import type { Publication, PublicationStatus } from "@/types/database";

const STATUSES: PublicationStatus[] = [
  "Published",
  "Accepted",
  "Under Review",
  "Preprint",
  "Draft",
];

export default function AdminResearchPage() {
  const [items, setItems] = React.useState<Publication[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [form, setForm] = React.useState({
    title: "",
    abstract: "",
    methodology: "",
    models_and_datasets: "",
    evaluation_metrics: "",
    publication_status: "Draft" as PublicationStatus,
    venue: "",
    paper_url: "",
    document_url: null as string | null,
    github_url: "",
  });

  const load = React.useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("publications")
      .select("*")
      .order("display_order");
    setItems((data as Publication[]) ?? []);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.from("publications").insert({
      title: form.title.trim(),
      abstract: form.abstract.trim() || null,
      methodology: form.methodology.trim() || null,
      models_and_datasets: form.models_and_datasets
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      evaluation_metrics: form.evaluation_metrics
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      publication_status: form.publication_status,
      venue: form.venue.trim() || null,
      paper_url: form.paper_url.trim() || null,
      document_url: form.document_url,
      github_url: form.github_url.trim() || null,
      display_order: items.length + 1,
      is_published: true,
    });

    if (error) toast.error(error.message);
    else {
      toast.success("Publication added.");
      setForm({
        title: "",
        abstract: "",
        methodology: "",
        models_and_datasets: "",
        evaluation_metrics: "",
        publication_status: "Draft",
        venue: "",
        paper_url: "",
        document_url: null,
        github_url: "",
      });
      load();
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this publication?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("publications").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Deleted.");
      load();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Research & Publications</h1>
        <p className="text-sm text-muted-foreground">
          Manage research papers, abstracts, models, datasets, and evaluation metrics.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Research / Publication</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              className="sm:col-span-2"
              placeholder="Research Title *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <select
              value={form.publication_status}
              onChange={(e) =>
                setForm({ ...form, publication_status: e.target.value as PublicationStatus })
              }
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <Input
              placeholder="Venue / Journal / Conference"
              value={form.venue}
              onChange={(e) => setForm({ ...form, venue: e.target.value })}
            />
            <Textarea
              rows={3}
              className="sm:col-span-2"
              placeholder="Abstract"
              value={form.abstract}
              onChange={(e) => setForm({ ...form, abstract: e.target.value })}
            />
            <Textarea
              rows={2}
              className="sm:col-span-2"
              placeholder="Methodology"
              value={form.methodology}
              onChange={(e) => setForm({ ...form, methodology: e.target.value })}
            />
            <Input
              placeholder="Models & Datasets (comma-separated)"
              value={form.models_and_datasets}
              onChange={(e) =>
                setForm({ ...form, models_and_datasets: e.target.value })
              }
            />
            <Textarea
              rows={2}
              placeholder="Evaluation Metrics (one per line)"
              value={form.evaluation_metrics}
              onChange={(e) =>
                setForm({ ...form, evaluation_metrics: e.target.value })
              }
            />
            <Input
              type="url"
              placeholder="External Paper URL"
              value={form.paper_url}
              onChange={(e) => setForm({ ...form, paper_url: e.target.value })}
            />
            <Input
              type="url"
              placeholder="GitHub Repository URL"
              value={form.github_url}
              onChange={(e) => setForm({ ...form, github_url: e.target.value })}
            />
            <div className="sm:col-span-2">
              <FileUploadField
                bucket="research-documents"
                label="Research PDF Document"
                value={form.document_url}
                onChange={(url) => setForm({ ...form, document_url: url })}
                accept="application/pdf"
                maxSizeMb={20}
                previewType="file"
              />
            </div>
            <Button type="submit" className="gap-2 sm:w-fit">
              <Plus className="h-4 w-4" />
              Add Publication
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      ) : (
        <div className="space-y-3">
          {items.map((pub) => (
            <Card key={pub.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{pub.title}</p>
                    <Badge variant="outline">{pub.publication_status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{pub.venue}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => handleDelete(pub.id)}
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
