"use client";

import * as React from "react";
import { Archive, Check, Loader2, Mail, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils";
import type { ContactMessage } from "@/types/database";

export default function AdminMessagesPage() {
  const [messages, setMessages] = React.useState<ContactMessage[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [filter, setFilter] = React.useState<"all" | "unread" | "read" | "archived">("all");

  const load = React.useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });
    setMessages((data as ContactMessage[]) ?? []);
    setLoading(false);
  }, []);

  React.useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id: string, status: ContactMessage["status"]) {
    const supabase = createClient();
    const { error } = await supabase
      .from("contact_messages")
      .update({ status })
      .eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success(`Marked as ${status}.`);
      load();
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this message permanently?")) return;
    const supabase = createClient();
    const { error } = await supabase.from("contact_messages").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Message deleted.");
      load();
    }
  }

  const visible =
    filter === "all" ? messages : messages.filter((m) => m.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Contact Messages</h1>
          <p className="text-sm text-muted-foreground">
            Review inquiries submitted through the public portfolio contact form.
          </p>
        </div>

        <div className="flex gap-1.5">
          {(["all", "unread", "read", "archived"] as const).map((f) => (
            <Button
              key={f}
              variant={filter === f ? "default" : "outline"}
              size="sm"
              onClick={() => setFilter(f)}
              className="capitalize"
            >
              {f}
            </Button>
          ))}
        </div>
      </div>

      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      ) : visible.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center py-12 text-center text-sm text-muted-foreground">
            <Mail className="mb-2 h-6 w-6 opacity-50" />
            No messages in this view.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {visible.map((msg) => (
            <Card key={msg.id}>
              <CardContent className="space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold">{msg.subject}</p>
                      <Badge variant={msg.status === "unread" ? "default" : "secondary"}>
                        {msg.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      From {msg.sender_name} ({msg.sender_email})
                      {msg.company ? ` · ${msg.company}` : ""} · {formatDate(msg.created_at)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    {msg.status !== "read" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Mark as read"
                        onClick={() => updateStatus(msg.id, "read")}
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                    )}
                    {msg.status !== "archived" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Archive"
                        onClick={() => updateStatus(msg.id, "archived")}
                      >
                        <Archive className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      title="Delete"
                      className="text-destructive"
                      onClick={() => handleDelete(msg.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="whitespace-pre-line rounded-lg bg-secondary/40 p-3 text-xs leading-relaxed">
                  {msg.message}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
