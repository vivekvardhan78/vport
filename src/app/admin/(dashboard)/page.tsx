import Link from "next/link";
import {
  Briefcase,
  FolderKanban,
  Mail,
  ShieldCheck,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdminSession } from "@/lib/admin/auth";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const { supabase } = await requireAdminSession();

  const [
    projectsRes,
    skillsRes,
    certsRes,
    expRes,
    messagesRes,
    evalsRes,
    recentMessagesRes,
    recentEvalsRes,
  ] = await Promise.all([
    supabase.from("projects").select("id, is_published"),
    supabase.from("skills").select("id, is_published"),
    supabase.from("certifications").select("id, is_published"),
    supabase.from("experiences").select("id, is_published"),
    supabase.from("contact_messages").select("id, status"),
    supabase.from("job_evaluations").select("id"),
    supabase
      .from("contact_messages")
      .select("id, sender_name, subject, status, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("job_evaluations")
      .select("id, target_role, compatibility_score, suitability_label, created_at")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const projects = projectsRes.data ?? [];
  const skills = skillsRes.data ?? [];
  const certs = certsRes.data ?? [];
  const exps = expRes.data ?? [];
  const msgs = messagesRes.data ?? [];
  const evals = evalsRes.data ?? [];

  const totalPublished =
    projects.filter((p) => p.is_published).length +
    skills.filter((s) => s.is_published).length +
    certs.filter((c) => c.is_published).length +
    exps.filter((e) => e.is_published).length;

  const unreadMsgs = msgs.filter((m) => m.status === "unread").length;

  const stats = [
    {
      label: "Total Projects",
      value: projects.length,
      sub: `${projects.filter((p) => p.is_published).length} published`,
      icon: FolderKanban,
      href: "/admin/projects",
    },
    {
      label: "Total Skills",
      value: skills.length,
      sub: `${skills.filter((s) => s.is_published).length} published`,
      icon: Wrench,
      href: "/admin/skills",
    },
    {
      label: "Certifications",
      value: certs.length,
      sub: `${certs.filter((c) => c.is_published).length} published`,
      icon: ShieldCheck,
      href: "/admin/certifications",
    },
    {
      label: "Experiences",
      value: exps.length,
      sub: `${exps.filter((e) => e.is_published).length} published`,
      icon: Briefcase,
      href: "/admin/experience",
    },
    {
      label: "Contact Messages",
      value: msgs.length,
      sub: `${unreadMsgs} unread`,
      icon: Mail,
      href: "/admin/messages",
    },
    {
      label: "Published Content",
      value: totalPublished,
      sub: `${evals.length} JD evaluations run`,
      icon: Sparkles,
      href: "/admin/knowledge",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard Overview</h1>
        <p className="text-sm text-muted-foreground">
          Manage all portfolio content, storage assets, and AI Recruiter Assistant configuration.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.label} href={stat.href}>
              <Card className="transition-colors hover:border-primary/40">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-xs font-medium text-muted-foreground">
                    {stat.label}
                  </CardTitle>
                  <Icon className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="mt-1 text-xs text-muted-foreground">{stat.sub}</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent Contact Messages</CardTitle>
            <Link href="/admin/messages" className="text-xs text-primary hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {(recentMessagesRes.data ?? []).length === 0 ? (
              <p className="text-xs text-muted-foreground">No messages yet.</p>
            ) : (
              (recentMessagesRes.data ?? []).map((msg) => (
                <div
                  key={msg.id}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{msg.subject}</p>
                    <p className="text-muted-foreground">
                      {msg.sender_name} · {formatDate(msg.created_at)}
                    </p>
                  </div>
                  <Badge variant={msg.status === "unread" ? "default" : "secondary"}>
                    {msg.status}
                  </Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent JD Evaluations</CardTitle>
            <Link href="/admin/settings" className="text-xs text-primary hover:underline">
              Configure weights
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {(recentEvalsRes.data ?? []).length === 0 ? (
              <p className="text-xs text-muted-foreground">No JD evaluations run yet.</p>
            ) : (
              (recentEvalsRes.data ?? []).map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{ev.target_role || "Target Role"}</p>
                    <p className="text-muted-foreground">{formatDate(ev.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-semibold">
                      {ev.compatibility_score}/100
                    </span>
                    <Badge variant="outline">{ev.suitability_label}</Badge>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
