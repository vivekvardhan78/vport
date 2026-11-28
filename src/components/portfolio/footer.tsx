import Link from "next/link";
import type { Profile, SocialLink } from "@/types/database";

interface FooterProps {
  profile: Profile | null;
  socialLinks: SocialLink[];
}

export function Footer({ profile, socialLinks }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card/50">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="text-sm font-semibold text-foreground">
            {profile?.full_name || "Intelligent AI Portfolio"}
          </p>
          <p className="text-xs text-muted-foreground">
            {profile?.headline || "Personal Portfolio & Evidence-Grounded AI Recruiter Assistant"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
          {socialLinks.map((link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
          <Link href="/admin" className="transition-colors hover:text-foreground">
            Admin Portal
          </Link>
          <span>© {year}</span>
        </div>
      </div>
    </footer>
  );
}
