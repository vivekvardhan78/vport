import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-400">
        404 / Not Found
      </p>
      <h1 className="mt-2 font-heading text-4xl font-bold tracking-tight">
        Page Not Found
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The page or project you are looking for does not exist or has been moved.
      </p>
      <Link href="/" className="mt-6">
        <Button className="gap-2 rounded-xl">
          <ArrowLeft className="h-4 w-4" />
          Back to Portfolio
        </Button>
      </Link>
    </div>
  );
}
