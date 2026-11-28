-- ==============================================================================
-- 003_storage_buckets.sql
-- Supabase Storage Buckets & Access Policies
-- ==============================================================================

-- Create buckets with size limits and allowed MIME types
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('profile-images', 'profile-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('project-images', 'project-images', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']),
  ('certificates', 'certificates', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('resumes', 'resumes', true, 10485760, ARRAY['application/pdf']),
  ('research-documents', 'research-documents', true, 20971520, ARRAY['application/pdf']),
  ('knowledge-documents', 'knowledge-documents', false, 20971520, ARRAY['application/pdf', 'text/plain', 'text/markdown', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read policies for public portfolio buckets
CREATE POLICY "Public read access for portfolio media"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes', 'research-documents'));

-- Admin-only read for private knowledge-documents
CREATE POLICY "Admin read access for knowledge documents"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'knowledge-documents' AND public.is_admin());

-- Admin-only upload/update/delete across all portfolio buckets
CREATE POLICY "Admin upload access for portfolio buckets"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes', 'research-documents', 'knowledge-documents')
    AND public.is_admin()
  );

CREATE POLICY "Admin update access for portfolio buckets"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes', 'research-documents', 'knowledge-documents')
    AND public.is_admin()
  );

CREATE POLICY "Admin delete access for portfolio buckets"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('profile-images', 'project-images', 'certificates', 'resumes', 'research-documents', 'knowledge-documents')
    AND public.is_admin()
  );
