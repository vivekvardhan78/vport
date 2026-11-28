"use client";

import * as React from "react";
import Image from "next/image";
import { FileText, Loader2, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export type StorageBucketName =
  | "profile-images"
  | "project-images"
  | "certificates"
  | "resumes"
  | "research-documents"
  | "knowledge-documents";

interface FileUploadFieldProps {
  bucket: StorageBucketName;
  label: string;
  value: string | null | undefined;
  onChange: (url: string | null, fileMeta?: { name: string; size: number; type: string }) => void;
  accept: string;
  maxSizeMb?: number;
  previewType?: "image" | "file";
}

export function FileUploadField({
  bucket,
  label,
  value,
  onChange,
  accept,
  maxSizeMb = 10,
  previewType = "image",
}: FileUploadFieldProps) {
  const [uploading, setUploading] = React.useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > maxSizeMb * 1024 * 1024) {
      toast.error(`File size must be under ${maxSizeMb} MB.`);
      return;
    }

    setUploading(true);
    try {
      const supabase = createClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const filePath = `${Date.now()}_${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(filePath, file, { upsert: false });

      if (uploadError) throw uploadError;

      const { data: publicData } = supabase.storage
        .from(bucket)
        .getPublicUrl(filePath);

      onChange(publicData.publicUrl, {
        name: file.name,
        size: file.size,
        type: file.type,
      });
      toast.success("File uploaded to Supabase Storage.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="text-xs font-medium">{label}</label>

      {value && previewType === "image" && (
        <div className="relative h-36 w-full max-w-xs overflow-hidden rounded-lg border border-border bg-secondary">
          <Image src={value} alt={label} fill className="object-cover" />
        </div>
      )}

      {value && previewType === "file" && (
        <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs">
          <a
            href={value}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 truncate text-primary hover:underline"
          >
            <FileText className="h-4 w-4 shrink-0" />
            <span className="truncate">{value.split("/").pop()}</span>
          </a>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-xs font-medium hover:bg-secondary">
          {uploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Upload className="h-3.5 w-3.5" />
          )}
          <span>{uploading ? "Uploading..." : value ? "Replace File" : "Upload File"}</span>
          <input
            type="file"
            accept={accept}
            disabled={uploading}
            className="hidden"
            onChange={handleFileChange}
          />
        </label>

        {value && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => onChange(null)}
            className="gap-1.5 text-xs text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Remove
          </Button>
        )}
      </div>
    </div>
  );
}
