"use client";

import * as React from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import type { Profile, SocialLink } from "@/types/database";

export default function AdminProfilePage() {
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);

  const [profileId, setProfileId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState({
    full_name: "",
    headline: "",
    short_intro: "",
    current_focus: "",
    location: "",
    availability_status: "Open to Opportunities",
    is_available: true,
    email: "",
    phone: "",
    profile_image_url: "" as string | null,
    about_intro: "",
    career_objectives: "",
    technical_interests: "",
    specializations: "",
    education_summary: "",
    philosophy: "",
    is_published: true,
  });

  const [socialLinks, setSocialLinks] = React.useState<SocialLink[]>([]);
  const [newSocial, setNewSocial] = React.useState({
    platform: "GitHub",
    label: "",
    url: "",
  });

  React.useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [dirty]);

  React.useEffect(() => {
    async function load() {
      const supabase = createClient();
      const [{ data: prof }, { data: links }] = await Promise.all([
        supabase.from("profiles").select("*").limit(1).maybeSingle(),
        supabase.from("social_links").select("*").order("display_order"),
      ]);

      if (prof) {
        const p = prof as Profile;
        setProfileId(p.id);
        setForm({
          full_name: p.full_name,
          headline: p.headline,
          short_intro: p.short_intro,
          current_focus: p.current_focus ?? "",
          location: p.location ?? "",
          availability_status: p.availability_status,
          is_available: p.is_available,
          email: p.email ?? "",
          phone: p.phone ?? "",
          profile_image_url: p.profile_image_url,
          about_intro: p.about_intro ?? "",
          career_objectives: p.career_objectives ?? "",
          technical_interests: p.technical_interests.join(", "),
          specializations: p.specializations.join(", "),
          education_summary: p.education_summary ?? "",
          philosophy: p.philosophy ?? "",
          is_published: p.is_published,
        });
      }
      setSocialLinks((links as SocialLink[]) ?? []);
      setLoading(false);
    }
    load();
  }, []);

  function updateField<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setDirty(true);
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const supabase = createClient();
      const payload = {
        full_name: form.full_name.trim(),
        headline: form.headline.trim(),
        short_intro: form.short_intro.trim(),
        current_focus: form.current_focus.trim() || null,
        location: form.location.trim() || null,
        availability_status: form.availability_status.trim(),
        is_available: form.is_available,
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        profile_image_url: form.profile_image_url || null,
        about_intro: form.about_intro.trim() || null,
        career_objectives: form.career_objectives.trim() || null,
        technical_interests: form.technical_interests
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        specializations: form.specializations
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        education_summary: form.education_summary.trim() || null,
        philosophy: form.philosophy.trim() || null,
        is_published: form.is_published,
      };

      if (profileId) {
        const { error } = await supabase
          .from("profiles")
          .update(payload)
          .eq("id", profileId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("profiles")
          .insert(payload)
          .select("id")
          .single();
        if (error) throw error;
        setProfileId(data.id);
      }

      setDirty(false);
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handleAddSocial(e: React.FormEvent) {
    e.preventDefault();
    if (!newSocial.label.trim() || !newSocial.url.trim()) return;
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("social_links")
        .insert({
          profile_id: profileId,
          platform: newSocial.platform.trim(),
          label: newSocial.label.trim(),
          url: newSocial.url.trim(),
          display_order: socialLinks.length + 1,
          is_published: true,
        })
        .select("*")
        .single();
      if (error) throw error;
      setSocialLinks((prev) => [...prev, data as SocialLink]);
      setNewSocial({ platform: "GitHub", label: "", url: "" });
      toast.success("Social link added.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add social link.");
    }
  }

  async function handleDeleteSocial(id: string) {
    try {
      const supabase = createClient();
      const { error } = await supabase.from("social_links").delete().eq("id", id);
      if (error) throw error;
      setSocialLinks((prev) => prev.filter((s) => s.id !== id));
      toast.success("Social link deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete link.");
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading profile...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Profile & Social Links</h1>
          <p className="text-sm text-muted-foreground">
            Edit hero details, about section, availability, and external links.
          </p>
        </div>
        {dirty && (
          <span className="text-xs font-medium text-amber-600 dark:text-amber-400">
            Unsaved changes
          </span>
        )}
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Identity & Hero Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Full Name *</label>
              <Input
                required
                value={form.full_name}
                onChange={(e) => updateField("full_name", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Headline *</label>
              <Input
                required
                value={form.headline}
                onChange={(e) => updateField("headline", e.target.value)}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium">Short Introduction *</label>
              <Textarea
                required
                rows={3}
                value={form.short_intro}
                onChange={(e) => updateField("short_intro", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Current Professional Focus</label>
              <Input
                value={form.current_focus}
                onChange={(e) => updateField("current_focus", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Location</label>
              <Input
                value={form.location}
                onChange={(e) => updateField("location", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Availability Status</label>
              <Input
                value={form.availability_status}
                onChange={(e) => updateField("availability_status", e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 pt-6">
              <input
                id="is_available"
                type="checkbox"
                checked={form.is_available}
                onChange={(e) => updateField("is_available", e.target.checked)}
                className="h-4 w-4 rounded border-input"
              />
              <label htmlFor="is_available" className="text-xs font-medium">
                Actively Available for Opportunities
              </label>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Public Contact Email</label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => updateField("email", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Phone (Optional)</label>
              <Input
                value={form.phone}
                onChange={(e) => updateField("phone", e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <FileUploadField
                bucket="profile-images"
                label="Profile Image"
                value={form.profile_image_url}
                onChange={(url) => updateField("profile_image_url", url)}
                accept="image/png,image/jpeg,image/webp,image/avif"
                maxSizeMb={5}
                previewType="image"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">About Section</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium">Professional Introduction</label>
              <Textarea
                rows={4}
                value={form.about_intro}
                onChange={(e) => updateField("about_intro", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Career Objectives</label>
              <Textarea
                rows={3}
                value={form.career_objectives}
                onChange={(e) => updateField("career_objectives", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Personal Philosophy</label>
              <Textarea
                rows={3}
                value={form.philosophy}
                onChange={(e) => updateField("philosophy", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Specializations (comma-separated)</label>
              <Input
                value={form.specializations}
                onChange={(e) => updateField("specializations", e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-medium">Technical Interests (comma-separated)</label>
              <Input
                value={form.technical_interests}
                onChange={(e) => updateField("technical_interests", e.target.value)}
              />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-xs font-medium">Education Summary</label>
              <Textarea
                rows={2}
                value={form.education_summary}
                onChange={(e) => updateField("education_summary", e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <Button type="submit" disabled={saving} className="gap-2">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? "Saving..." : "Save Profile"}
        </Button>
      </form>

      {/* Social Links */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Social & Portfolio Links</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            {socialLinks.map((link) => (
              <div
                key={link.id}
                className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-semibold">{link.platform}</span> · {link.label}{" "}
                  <span className="text-muted-foreground">({link.url})</span>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive"
                  onClick={() => handleDeleteSocial(link.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddSocial} className="grid gap-3 border-t border-border pt-4 sm:grid-cols-4">
            <Input
              placeholder="Platform (GitHub, LinkedIn)"
              value={newSocial.platform}
              onChange={(e) => setNewSocial({ ...newSocial, platform: e.target.value })}
              required
            />
            <Input
              placeholder="Label (e.g., @username)"
              value={newSocial.label}
              onChange={(e) => setNewSocial({ ...newSocial, label: e.target.value })}
              required
            />
            <Input
              placeholder="https://..."
              type="url"
              value={newSocial.url}
              onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })}
              required
            />
            <Button type="submit" variant="outline" className="gap-1.5">
              <Plus className="h-4 w-4" />
              Add Link
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
