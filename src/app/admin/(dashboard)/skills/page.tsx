"use client";

import * as React from "react";
import { Loader2, Plus, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/utils";
import type { Skill, SkillCategory, SkillProficiency } from "@/types/database";

export default function AdminSkillsPage() {
  const [categories, setCategories] = React.useState<SkillCategory[]>([]);
  const [skills, setSkills] = React.useState<Skill[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [newCatName, setNewCatName] = React.useState("");
  const [newSkill, setNewSkill] = React.useState({
    category_id: "",
    name: "",
    proficiency: "" as "" | SkillProficiency,
    proficiency_score: "",
    is_featured: false,
    display_order: 0,
  });

  const loadData = React.useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const [{ data: cats }, { data: sks }] = await Promise.all([
      supabase.from("skill_categories").select("*").order("display_order"),
      supabase.from("skills").select("*").order("display_order"),
    ]);
    const loadedCats = (cats as SkillCategory[]) ?? [];
    setCategories(loadedCats);
    setSkills((sks as Skill[]) ?? []);
    if (loadedCats.length > 0 && !newSkill.category_id) {
      setNewSkill((prev) => ({ ...prev, category_id: loadedCats[0].id }));
    }
    setLoading(false);
  }, [newSkill.category_id]);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const supabase = createClient();
    const { error } = await supabase.from("skill_categories").insert({
      name: newCatName.trim(),
      slug: slugify(newCatName),
      display_order: categories.length + 1,
      is_published: true,
    });
    if (error) {
      toast.error(error.message);
    } else {
      setNewCatName("");
      toast.success("Category added.");
      loadData();
    }
  }

  async function handleAddSkill(e: React.FormEvent) {
    e.preventDefault();
    if (!newSkill.name.trim() || !newSkill.category_id) return;
    const supabase = createClient();
    const { error } = await supabase.from("skills").insert({
      category_id: newSkill.category_id,
      name: newSkill.name.trim(),
      proficiency: newSkill.proficiency || null,
      proficiency_score: newSkill.proficiency_score
        ? Number(newSkill.proficiency_score)
        : null,
      is_featured: newSkill.is_featured,
      display_order: Number(newSkill.display_order) || skills.length + 1,
      is_published: true,
    });

    if (error) {
      toast.error(error.message);
    } else {
      setNewSkill((prev) => ({
        ...prev,
        name: "",
        proficiency: "",
        proficiency_score: "",
        is_featured: false,
      }));
      toast.success("Skill added.");
      loadData();
    }
  }

  async function handleToggleFeatured(skill: Skill) {
    const supabase = createClient();
    const { error } = await supabase
      .from("skills")
      .update({ is_featured: !skill.is_featured })
      .eq("id", skill.id);
    if (error) toast.error(error.message);
    else loadData();
  }

  async function handleDeleteSkill(id: string) {
    const supabase = createClient();
    const { error } = await supabase.from("skills").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Skill deleted.");
      loadData();
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading skills...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Skills & Categories</h1>
        <p className="text-sm text-muted-foreground">
          Add skills, assign categories, set display order, and feature key skills.
        </p>
      </div>

      {/* Add Skill Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add New Skill</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddSkill} className="grid gap-3 sm:grid-cols-6">
            <select
              value={newSkill.category_id}
              onChange={(e) => setNewSkill({ ...newSkill, category_id: e.target.value })}
              className="h-10 rounded-lg border border-input bg-background px-3 text-xs sm:col-span-2"
              required
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <Input
              placeholder="Skill name (e.g., Python)"
              value={newSkill.name}
              onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
              required
            />

            <select
              value={newSkill.proficiency}
              onChange={(e) =>
                setNewSkill({ ...newSkill, proficiency: e.target.value as "" | SkillProficiency })
              }
              className="h-10 rounded-lg border border-input bg-background px-3 text-xs"
            >
              <option value="">Proficiency (Optional)</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>

            <Input
              type="number"
              min={0}
              max={100}
              placeholder="Score 0-100 (Opt)"
              value={newSkill.proficiency_score}
              onChange={(e) => setNewSkill({ ...newSkill, proficiency_score: e.target.value })}
            />

            <Button type="submit" className="gap-1.5">
              <Plus className="h-4 w-4" />
              Add Skill
            </Button>

            <label className="flex items-center gap-2 text-xs sm:col-span-6">
              <input
                type="checkbox"
                checked={newSkill.is_featured}
                onChange={(e) => setNewSkill({ ...newSkill, is_featured: e.target.checked })}
              />
              Mark as Featured Skill
            </label>
          </form>
        </CardContent>
      </Card>

      {/* Add Category */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Skill Category</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddCategory} className="flex gap-3 max-w-md">
            <Input
              placeholder="New category name"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
            />
            <Button type="submit" variant="outline" className="gap-1.5">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Skills by Category */}
      <div className="grid gap-4 md:grid-cols-2">
        {categories.map((cat) => {
          const catSkills = skills.filter((s) => s.category_id === cat.id);
          return (
            <Card key={cat.id}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center justify-between">
                  <span>{cat.name}</span>
                  <Badge variant="outline">{catSkills.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {catSkills.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No skills in this category.</p>
                ) : (
                  catSkills.map((skill) => (
                    <div
                      key={skill.id}
                      className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{skill.name}</span>
                        {skill.proficiency && (
                          <Badge variant="secondary" className="text-[10px]">
                            {skill.proficiency}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          title="Toggle Featured"
                          onClick={() => handleToggleFeatured(skill)}
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              skill.is_featured ? "fill-primary text-primary" : "text-muted-foreground"
                            }`}
                          />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive"
                          onClick={() => handleDeleteSkill(skill.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
