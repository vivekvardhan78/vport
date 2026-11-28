"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BookOpen,
  Bot,
  Briefcase,
  ExternalLink,
  FileText,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Settings,
  ShieldCheck,
  User,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Profile & Links", href: "/admin/profile", icon: User },
  { label: "Projects", href: "/admin/projects", icon: FolderKanban },
  { label: "Skills", href: "/admin/skills", icon: Wrench },
  { label: "Experience", href: "/admin/experience", icon: Briefcase },
  { label: "Education", href: "/admin/education", icon: GraduationCap },
  { label: "Certifications", href: "/admin/certifications", icon: ShieldCheck },
  { label: "Achievements", href: "/admin/achievements", icon: Award },
  { label: "Research", href: "/admin/research", icon: BookOpen },
  { label: "Resumes", href: "/admin/resumes", icon: FileText },
  { label: "Chatbot Knowledge", href: "/admin/knowledge", icon: Bot },
  { label: "AI & Site Settings", href: "/admin/settings", icon: Settings },
  { label: "Contact Messages", href: "/admin/messages", icon: Mail },
];

export function AdminSidebar({ userEmail }: { userEmail: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [pendingHref, setPendingHref] = React.useState<string | null>(null);

  React.useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  async function handleSignOut() {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      toast.success("Signed out.");
      router.push("/admin/login");
      router.refresh();
    } catch {
      toast.error("Failed to sign out.");
    }
  }

  const navContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div>
            <p className="text-sm font-semibold tracking-tight">Portfolio Admin</p>
            <p className="truncate max-w-[170px] text-[11px] text-muted-foreground">
              {userEmail}
            </p>
          </div>
          <ThemeToggle />
        </div>

        <nav className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            const currentMatch =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            const active = pendingHref ? pendingHref === item.href : currentMatch;
            const isLoadingThis = pendingHref === item.href && !currentMatch;

            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={true}
                onClick={() => {
                  if (!currentMatch) setPendingHref(item.href);
                  setMobileOpen(false);
                }}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-all active:scale-[0.98]",
                  active
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {isLoadingThis && <Loader2 className="h-3.5 w-3.5 animate-spin opacity-80" />}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-border pt-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
        >
          <span>View Public Site</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSignOut}
          className="w-full justify-start gap-2 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-background px-4 lg:hidden">
        <span className="text-sm font-semibold">Portfolio Admin</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle admin menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden">
          <aside className="h-full w-64 border-r border-border bg-card">
            {navContent}
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-border bg-card lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>
    </>
  );
}
