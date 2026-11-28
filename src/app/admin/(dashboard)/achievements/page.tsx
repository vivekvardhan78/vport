"use client";

import * as React from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import type { Achievement, AchievementCategory } from "@/types/database";

const CATEGORIES: AchievementCategory[] = [
  "Hackathon",
  "Research",
  "Competition",
  "Award",
  "Leadership",
  "Other",
];

export default function AdminAchievementsPage() {
  const [items, setItems] = React.useState<Achievement[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [form, setForm] = React.useState({
    title: "",
    category: "Hackathon" as AchievementCategory,
    issuer_or_event: "",
    achieved_date: "",
    description: "",
    proof_url: "",
  });

  const load = React.useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("achievements")
      .select("*")
      .order("display_order");
    setItems((data as Achievement[]) ?? []);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.from("achievements").insert({
      title: form.title.trim(),
      category: form.category,
      issuer_or_event: form.issuer_or_event.trim() || null,
      achieved_date: form.achieved_date || null,
      description: form.description.trim() || null,
      proof_url: form.proof_url.trim() || null,
      display_order: items.length + 1,
      is_published: true,
    });

    if (error) toast.error(error.message);
    else {
      toast.success("Achievement added.");
      setForm({
        title: "",
        category: "Hackathon",
        issuer_or_event: "",
        achieved_date: "",
        description: "",
        proof_url: "",
      });
      load();
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this achievement?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("achievements").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Deleted.");
      load();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Achievements</h1>
        <p className="text-sm text-muted-foreground">
          Manage hackathons, research awards, competitions, and leadership roles.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Achievement</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Achievement Title *"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value as AchievementCategory })
              }
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <Input
              placeholder="Event / Issuer"
              value={form.issuer_or_event}
              onChange={(e) => setForm({ ...form, issuer_or_event: e.target.value })}
            />
            <Input
              type="date"
              value={form.achieved_date}
              onChange={(e) => setForm({ ...form, achieved_date: e.target.value })}
            />
            <Textarea
              rows={2}
              className="sm:col-span-2"
              placeholder="Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
            <Input
              type="url"
              className="sm:col-span-2"
              placeholder="Proof URL (Optional)"
              value={form.proof_url}
              onChange={(e) => setForm({ ...form, proof_url: e.target.value })}
            />
            <Button type="submit" className="gap-2 sm:w-fit">
              <Plus className="h-4 w-4" />
              Add Achievement
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      ) : (
        <div className="space-y-3">
          {items.map((ach) => (
            <Card key={ach.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold">{ach.title}</p>
                    <Badge variant="outline">{ach.category}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{ach.issuer_or_event}</p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => handleDelete(ach.id)}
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
