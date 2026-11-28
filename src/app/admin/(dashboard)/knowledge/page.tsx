"use client";

import * as React from "react";
import { Loader2, Plus, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import type { ChatbotKnowledge } from "@/types/database";

const SOURCE_TYPES: Array<ChatbotKnowledge["source_type"]> = [
  "document",
  "faq",
  "resume",
  "project_doc",
  "candidate_note",
];

export default function AdminKnowledgePage() {
  const [items, setItems] = React.useState<ChatbotKnowledge[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [reindexing, setReindexing] = React.useState(false);

  const [form, setForm] = React.useState({
    title: "",
    source_type: "document" as ChatbotKnowledge["source_type"],
    content: "",
    file_url: null as string | null,
  });

  const load = React.useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("chatbot_knowledge")
      .select("id, title, source_type, content, file_url, metadata, is_active, last_indexed_at, created_at, updated_at")
      .order("created_at", { ascending: false });
    setItems((data as ChatbotKnowledge[]) ?? []);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.from("chatbot_knowledge").insert({
      title: form.title.trim(),
      source_type: form.source_type,
      content: form.content.trim(),
      file_url: form.file_url,
      is_active: true,
    });

    if (error) toast.error(error.message);
    else {
      toast.success("Knowledge entry added. Click Re-index Embeddings to vectorize.");
      setForm({ title: "", source_type: "document", content: "", file_url: null });
      load();
    }
  }

  async function handleReindex() {
    setReindexing(true);
    try {
      const res = await fetch("/api/admin/reindex", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Re-index failed");
      toast.success(`Indexed ${data.indexedCount} of ${data.total} active knowledge entries.`);
      load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Re-index failed.");
    } finally {
      setReindexing(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this knowledge entry?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("chatbot_knowledge").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Deleted.");
      load();
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Chatbot Knowledge Base</h1>
          <p className="text-sm text-muted-foreground">
            Manage verified documents, FAQs, and project notes used by the AI Recruiter Assistant.
          </p>
        </div>
        <Button onClick={handleReindex} disabled={reindexing} variant="outline" className="gap-2">
          <RefreshCw className={`h-4 w-4 ${reindexing ? "animate-spin" : ""}`} />
          {reindexing ? "Re-indexing..." : "Re-index Embeddings"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Knowledge Entry</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Title (e.g., BioMedBERT Thesis Summary or FAQ)"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <select
              value={form.source_type}
              onChange={(e) =>
                setForm({
                  ...form,
                  source_type: e.target.value as ChatbotKnowledge["source_type"],
                })
              }
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
            >
              {SOURCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <Textarea
              required
              rows={5}
              className="sm:col-span-2"
              placeholder="Verified content, FAQ answer, or technical documentation..."
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
            />
            <div className="sm:col-span-2">
              <FileUploadField
                bucket="knowledge-documents"
                label="Attach Source Document (Optional PDF/DOCX/MD)"
                value={form.file_url}
                onChange={(url) => setForm({ ...form, file_url: url })}
                accept=".pdf,.docx,.txt,.md"
                maxSizeMb={20}
                previewType="file"
              />
            </div>
            <Button type="submit" className="gap-2 sm:w-fit">
              <Plus className="h-4 w-4" />
              Add Knowledge
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex items-start justify-between gap-4 p-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{item.title}</p>
                    <Badge variant="outline">{item.source_type}</Badge>
                    {item.last_indexed_at ? (
                      <Badge variant="success">Indexed {formatDate(item.last_indexed_at)}</Badge>
                    ) : (
                      <Badge variant="warning">Pending Index</Badge>
                    )}
                  </div>
                  <p className="line-clamp-2 text-xs text-muted-foreground">{item.content}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive shrink-0"
                  onClick={() => handleDelete(item.id)}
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
