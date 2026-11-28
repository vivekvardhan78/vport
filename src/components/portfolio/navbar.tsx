"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "About", href: "/#about" },
  { label: "Skills", href: "/#skills" },
  { label: "Projects", href: "/#projects" },
  { label: "Experience", href: "/#experience" },
  { label: "Research", href: "/#research" },
  { label: "Contact", href: "/#contact" },
];

interface NavbarProps {
  candidateName?: string;
  onOpenAssistant?: () => void;
}

export function Navbar({ candidateName = "Vandana Vivek Vardhan", onOpenAssistant }: NavbarProps) {
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full px-3 pt-3 sm:px-6">
      <div
        className={cn(
          "mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl border px-4 transition-all duration-300",
          scrolled
            ? "border-border/80 bg-background/80 shadow-lg shadow-indigo-950/10 backdrop-blur-xl"
            : "border-border/50 bg-background/60 backdrop-blur-md"
        )}
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 text-sm font-semibold tracking-tight text-foreground"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white shadow-sm">
            {candidateName.slice(0, 1).toUpperCase()}
          </span>
          <span className="hidden font-heading tracking-tight sm:inline">
            {candidateName}
          </span>
        </Link>

        <nav aria-label="Primary Navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary/80 hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {onOpenAssistant && (
            <Button
              size="sm"
              onClick={onOpenAssistant}
              className="hidden rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 text-xs font-medium text-white shadow-md shadow-indigo-500/20 transition-all hover:from-indigo-400 hover:to-violet-500 hover:shadow-indigo-500/35 sm:inline-flex"
            >
              <span>AI Recruiter Assistant</span>
            </Button>
          )}
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 md:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-6xl rounded-2xl border border-border bg-card/95 p-3 shadow-xl backdrop-blur-xl md:hidden">
          <nav className="flex flex-col space-y-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
            {onOpenAssistant && (
              <div className="mt-2 border-t border-border pt-2">
                <Button
                  size="sm"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAssistant();
                  }}
                  className="w-full bg-gradient-to-r from-indigo-500 to-violet-600 text-white"
                >
                  AI Recruiter Assistant
                </Button>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
