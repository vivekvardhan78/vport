# Intelligent AI Portfolio – Personal Portfolio & Recruiter Assistant

A production-ready full-stack personal portfolio built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Supabase** (PostgreSQL, pgvector, Auth, Storage, RLS), and an evidence-grounded **AI Recruiter Assistant** powered by the **Groq API** (`https://api.groq.com/openai/v1`, model `openai/gpt-oss-120b`).

## Key Features

- **Public Portfolio**: Editorial minimal design with Light & Dark themes, asymmetric Bento layouts, Hero with animated dot-grid, About, Categorized Technical Skills, Filterable Projects + dynamic `/projects/[slug]` case studies, Experience timeline, Education, Certifications & Achievements gallery, Research & Publications, and Contact form.
- **AI Recruiter Assistant**:
  - Floating chat widget with streaming markdown responses, suggested recruiter questions, copy & clear controls, and RAG over published portfolio data + `chatbot_knowledge`.
  - **Job Description Evaluator**: Paste a JD or upload PDF/DOCX/TXT, compute a transparent weighted compatibility score (configurable in Admin), distinguish **demonstrated** vs **claimed** vs **missing** skills, cite exact project/experience evidence, and never invent metrics or credentials.
- **Secure Admin Dashboard (`/admin`)**:
  - Protected by Supabase Auth + `admin_users` verification + Row Level Security (RLS).
  - Full CRUD for Profile & Social Links, Projects (8-tab rich editor with duplicate, publish/unpublish, preview), Skills & Categories, Experience, Education, Certifications, Achievements, Research, Resumes (active downloadable PDF), Chatbot Knowledge (with pgvector re-indexing), AI & Scoring Settings, and Contact Messages.

---

## 1. Environment Setup

Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

| Variable | Description | Scope |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL (e.g., `http://localhost:3000` or your Vercel URL) | Public |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key | Public |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (used for server-side logging & embedding re-indexing) | **Server-only** |
| `GROQ_API_KEY` | Groq API key for AI Recruiter Assistant & JD evaluation | **Server-only** |
| `GROQ_BASE_URL` | `https://api.groq.com/openai/v1` | **Server-only** |
| `AI_PROVIDER` | `groq` (default) or `openai` | **Server-only** |
| `AI_MODEL` | `openai/gpt-oss-120b` (default) | **Server-only** |
| `OPENAI_API_KEY` | Optional OpenAI API key for pgvector embeddings | **Server-only** |

> **Security Note:** Never prefix `SUPABASE_SERVICE_ROLE_KEY`, `GROQ_API_KEY`, or `OPENAI_API_KEY` with `NEXT_PUBLIC_`.

---

## 2. Supabase Database & Storage Setup

1. Create a new project in [Supabase](https://supabase.com).
2. Open the **SQL Editor** in your Supabase Dashboard and run the migration files in order:
   1. `supabase/migrations/001_initial_schema.sql` — Creates all 20 normalized tables, `pgvector` extension, indexes, triggers, and `match_chatbot_knowledge` RPC.
   2. `supabase/migrations/002_rls_policies.sql` — Enables RLS on all 20 tables and creates `is_admin()` + public/admin policies.
   3. `supabase/migrations/003_storage_buckets.sql` — Creates the 6 storage buckets (`profile-images`, `project-images`, `certificates`, `resumes`, `research-documents`, `knowledge-documents`) with MIME/size limits and RLS policies.
   4. `supabase/migrations/004_seed_data.sql` — Seeds default `site_settings`, initial `profiles` template, 9 `skill_categories`, and the 6 initial unpublished draft projects (`JALRAKSHAK`, `Biomedical NER Framework`, `CareerOS AI`, `ProjectGenesis AI`, `RR CLUTCHIQ`, `Climate and Energy Stock Analysis`).

---

## 3. Admin Account Setup

1. In your Supabase Dashboard, go to **Authentication → Users** and click **Add user** (create an email + password user).
2. Copy the created user's **User UID**.
3. Run the following SQL in the Supabase **SQL Editor**:

```sql
INSERT INTO public.admin_users (user_id, email, role, is_active)
VALUES ('YOUR-AUTH-USER-UUID', 'your-admin-email@example.com', 'super_admin', true);
```

4. Visit `/admin/login` and sign in with that email and password.

---

## 4. Local Development & Verification

```bash
npm install
npm run typecheck
npm run test
npm run build
npm run dev
```

---

## 5. Deploying to Vercel

1. Push your repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Add all environment variables from `.env.example` in **Vercel Project Settings → Environment Variables**.
4. Deploy. Update `NEXT_PUBLIC_SITE_URL` to your production Vercel URL.
