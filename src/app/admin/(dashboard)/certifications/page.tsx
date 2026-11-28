"use client";

import * as React from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import type { Certification } from "@/types/database";

export default function AdminCertificationsPage() {
  const [items, setItems] = React.useState<Certification[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [form, setForm] = React.useState({
    name: "",
    issuing_organization: "",
    issue_date: "",
    credential_id: "",
    credential_url: "",
    certificate_file_url: null as string | null,
    certificate_file_type: null as "image" | "pdf" | null,
  });

  const load = React.useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("certifications")
      .select("*")
      .order("display_order");
    setItems((data as Certification[]) ?? []);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.from("certifications").insert({
      name: form.name.trim(),
      issuing_organization: form.issuing_organization.trim(),
      issue_date: form.issue_date || null,
      credential_id: form.credential_id.trim() || null,
      credential_url: form.credential_url.trim() || null,
      certificate_file_url: form.certificate_file_url,
      certificate_file_type: form.certificate_file_type,
      display_order: items.length + 1,
      is_published: true,
    });

    if (error) toast.error(error.message);
    else {
      toast.success("Certification added.");
      setForm({
        name: "",
        issuing_organization: "",
        issue_date: "",
        credential_id: "",
        credential_url: "",
        certificate_file_url: null,
        certificate_file_type: null,
      });
      load();
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this certification?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("certifications").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Deleted.");
      load();
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Certifications</h1>
        <p className="text-sm text-muted-foreground">
          Upload certificate images or PDFs and manage credential verification links.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Certification</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Certification Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              required
              placeholder="Issuing Organization *"
              value={form.issuing_organization}
              onChange={(e) =>
                setForm({ ...form, issuing_organization: e.target.value })
              }
            />
            <div className="space-y-1">
              <label className="text-xs font-medium">Issue Date</label>
              <Input
                type="date"
                value={form.issue_date}
                onChange={(e) => setForm({ ...form, issue_date: e.target.value })}
              />
            </div>
            <Input
              placeholder="Credential ID"
              value={form.credential_id}
              onChange={(e) => setForm({ ...form, credential_id: e.target.value })}
            />
            <Input
              type="url"
              className="sm:col-span-2"
              placeholder="Credential Verification URL"
              value={form.credential_url}
              onChange={(e) => setForm({ ...form, credential_url: e.target.value })}
            />
            <div className="sm:col-span-2">
              <FileUploadField
                bucket="certificates"
                label="Certificate File (Image or PDF)"
                value={form.certificate_file_url}
                onChange={(url, meta) =>
                  setForm({
                    ...form,
                    certificate_file_url: url,
                    certificate_file_type: url
                      ? meta?.type === "application/pdf"
                        ? "pdf"
                        : "image"
                      : null,
                  })
                }
                accept="image/png,image/jpeg,image/webp,application/pdf"
                previewType={form.certificate_file_type === "pdf" ? "file" : "image"}
              />
            </div>
            <Button type="submit" className="gap-2 sm:w-fit">
              <Plus className="h-4 w-4" />
              Add Certification
            </Button>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      ) : (
        <div className="space-y-3">
          {items.map((cert) => (
            <Card key={cert.id}>
              <CardContent className="flex items-center justify-between p-4">
                <div>
                  <p className="font-semibold">{cert.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {cert.issuing_organization}
                    {cert.issue_date ? ` · ${formatDate(cert.issue_date)}` : ""}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => handleDelete(cert.id)}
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
