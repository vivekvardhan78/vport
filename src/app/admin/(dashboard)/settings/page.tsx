"use client";

import * as React from "react";
import { Loader2, Save, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import type { SiteSettings } from "@/types/database";

export default function AdminSettingsPage() {
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [settingsId, setSettingsId] = React.useState<string | null>(null);

  const [form, setForm] = React.useState({
    site_title: "Intelligent AI Portfolio",
    site_description: "",
    accent_color: "#2563EB",
    ai_provider: "openai" as "gemini" | "openai",
    ai_model: "openai/gpt-oss-120b",
    ai_system_instructions: "",
    ai_response_length: "balanced" as "concise" | "balanced" | "detailed",
    enable_jd_evaluation: true,
    rate_limit_per_minute: 20,
    required_skills: 40,
    relevant_projects: 25,
    relevant_experience: 15,
    education: 10,
    preferred_skills: 10,
  });

  React.useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase.from("site_settings").select("*").limit(1).maybeSingle();
      if (data) {
        const s = data as SiteSettings;
        setSettingsId(s.id);
        setForm({
          site_title: s.site_title,
          site_description: s.site_description,
          accent_color: s.accent_color,
          ai_provider: "openai",
          ai_model: s.ai_model?.toLowerCase().includes("gemini")
            ? "openai/gpt-oss-120b"
            : s.ai_model,
          ai_system_instructions: s.ai_system_instructions,
          ai_response_length: s.ai_response_length,
          enable_jd_evaluation: s.enable_jd_evaluation,
          rate_limit_per_minute: s.rate_limit_per_minute,
          required_skills: s.scoring_weights.required_skills,
          relevant_projects: s.scoring_weights.relevant_projects,
          relevant_experience: s.scoring_weights.relevant_experience,
          education: s.scoring_weights.education,
          preferred_skills: s.scoring_weights.preferred_skills,
        });
      }
      setLoading(false);
    }
    load();
  }, []);

  const weightSum =
    Number(form.required_skills) +
    Number(form.relevant_projects) +
    Number(form.relevant_experience) +
    Number(form.education) +
    Number(form.preferred_skills);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (weightSum !== 100) {
      toast.error(`Scoring weights must sum to 100% (currently ${weightSum}%).`);
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        site_title: form.site_title.trim(),
        site_description: form.site_description.trim(),
        accent_color: form.accent_color,
        ai_provider: form.ai_provider,
        ai_model: form.ai_model.trim(),
        ai_system_instructions: form.ai_system_instructions.trim(),
        ai_response_length: form.ai_response_length,
        enable_jd_evaluation: form.enable_jd_evaluation,
        rate_limit_per_minute: Number(form.rate_limit_per_minute) || 20,
        scoring_weights: {
          required_skills: Number(form.required_skills),
          relevant_projects: Number(form.relevant_projects),
          relevant_experience: Number(form.relevant_experience),
          education: Number(form.education),
          preferred_skills: Number(form.preferred_skills),
        },
      };

      if (settingsId) {
        const { error } = await supabase
          .from("site_settings")
          .update(payload)
          .eq("id", settingsId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("site_settings")
          .insert(payload)
          .select("id")
          .single();
        if (error) throw error;
        setSettingsId(data.id);
      }

      toast.success("AI & site settings saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading settings...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">AI & Site Configuration</h1>
        <p className="text-sm text-muted-foreground">
          Configure LLM provider, model, system instructions, rate limits, and JD scoring weights.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">AI Provider & Behavior</CardTitle>
            <CardDescription className="flex items-center gap-1.5 text-xs">
              <ShieldAlert className="h-3.5 w-3.5 text-primary" />
              API keys are stored exclusively in server environment variables and are never displayed here.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">AI Provider</label>
              <select
                value={form.ai_provider}
                onChange={(e) =>
                  setForm({ ...form, ai_provider: e.target.value as "gemini" | "openai" })
                }
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                <option value="openai">Groq API (OpenAI-Compatible)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Model Name</label>
              <Input
                value={form.ai_model}
                onChange={(e) => setForm({ ...form, ai_model: e.target.value })}
                placeholder="openai/gpt-oss-120b"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Response Length</label>
              <select
                value={form.ai_response_length}
                onChange={(e) =>
                  setForm({
                    ...form,
                    ai_response_length: e.target.value as "concise" | "balanced" | "detailed",
                  })
                }
                className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
              >
                <option value="concise">Concise</option>
                <option value="balanced">Balanced</option>
                <option value="detailed">Detailed</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Rate Limit (requests / minute)</label>
              <Input
                type="number"
                min={1}
                max={120}
                value={form.rate_limit_per_minute}
                onChange={(e) =>
                  setForm({ ...form, rate_limit_per_minute: Number(e.target.value) })
                }
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium">Additional System Instructions</label>
              <Textarea
                rows={4}
                value={form.ai_system_instructions}
                onChange={(e) => setForm({ ...form, ai_system_instructions: e.target.value })}
              />
            </div>
            <label className="flex items-center gap-2 text-xs sm:col-span-2">
              <input
                type="checkbox"
                checked={form.enable_jd_evaluation}
                onChange={(e) =>
                  setForm({ ...form, enable_jd_evaluation: e.target.checked })
                }
              />
              Enable Job Description Evaluation Module
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              JD Evaluation Scoring Weights (Total: {weightSum}%)
            </CardTitle>
            <CardDescription className="text-xs">
              Transparent deterministic weights used to calculate compatibility scores. Must total 100%.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-5">
            <div className="space-y-1">
              <label className="text-xs font-medium">Required Skills (%)</label>
              <Input
                type="number"
                value={form.required_skills}
                onChange={(e) => setForm({ ...form, required_skills: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Projects (%)</label>
              <Input
                type="number"
                value={form.relevant_projects}
                onChange={(e) => setForm({ ...form, relevant_projects: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Experience (%)</label>
              <Input
                type="number"
                value={form.relevant_experience}
                onChange={(e) =>
                  setForm({ ...form, relevant_experience: Number(e.target.value) })
                }
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Education (%)</label>
              <Input
                type="number"
                value={form.education}
                onChange={(e) => setForm({ ...form, education: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium">Preferred Skills (%)</label>
              <Input
                type="number"
                value={form.preferred_skills}
                onChange={(e) => setForm({ ...form, preferred_skills: Number(e.target.value) })}
              />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={saving} className="gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </form>
    </div>
  );
}
