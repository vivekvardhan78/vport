"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  AlertCircle,
  Bot,
  Check,
  Copy,
  Download,
  FileSpreadsheet,
  FileText,
  FileUp,
  Loader2,
  Maximize2,
  MessageSquare,
  Minimize2,
  Send,
  Trash2,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { buildTailoredResumeHtml } from "@/lib/ai/resume-html";
import { cn } from "@/lib/utils";
import type { TailoredResumePayload } from "@/app/api/generate-resume/route";
import type { JobEvaluationResult } from "@/types/database";

const SUGGESTED_QUESTIONS = [
  "Is this candidate suitable for an AI Engineer role?",
  "What are the candidate's strongest technical skills?",
  "Does this candidate have LLM development experience?",
  "Explain the candidate's best AI projects.",
  "Is this candidate suitable for a Data Scientist role?",
  "What are the candidate's skill gaps?",
  "What makes this candidate different?",
  "Does the candidate have relevant internship experience?",
];

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface AiRecruiterAssistantProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  candidateName: string;
  enableJdEvaluation?: boolean;
}

export function AiRecruiterAssistant({
  open,
  onOpenChange,
  candidateName,
  enableJdEvaluation = true,
}: AiRecruiterAssistantProps) {
  const [activeTab, setActiveTab] = React.useState<"chat" | "jd">("chat");
  const [isHalfScreen, setIsHalfScreen] = React.useState(false);
  const [sessionId] = React.useState(() =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `sess_${Date.now()}`
  );

  // Chat state
  const [messages, setMessages] = React.useState<ChatMsg[]>([]);
  const [input, setInput] = React.useState("");
  const [isStreaming, setIsStreaming] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);

  // JD Evaluation state
  const [targetRole, setTargetRole] = React.useState("");
  const [jdText, setJdText] = React.useState("");
  const [jdFile, setJdFile] = React.useState<File | null>(null);
  const [isEvaluating, setIsEvaluating] = React.useState(false);
  const [isGeneratingResume, setIsGeneratingResume] = React.useState(false);
  const [tailoredResume, setTailoredResume] = React.useState<TailoredResumePayload | null>(null);
  const [evaluationData, setEvaluationData] = React.useState<{
    targetRole: string;
    evaluation: JobEvaluationResult;
  } | null>(null);

  React.useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    const userMsg: ChatMsg = {
      id: `u_${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setIsStreaming(true);

    const assistantId = `a_${Date.now()}`;
    setMessages((prev) => [...prev, { id: assistantId, role: "assistant", content: "" }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || "Failed to get response from AI Recruiter Assistant.");
      }

      if (!res.body) {
        throw new Error("Empty response stream.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m))
        );
      }

      if (!accumulated.trim()) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? { ...m, content: "Not available in the published portfolio." }
              : m
          )
        );
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, content: `⚠️ ${msg}` } : m))
      );
    } finally {
      setIsStreaming(false);
    }
  }

  async function handleEvaluateJd(e: React.FormEvent) {
    e.preventDefault();
    if (!jdText.trim() && !jdFile) {
      toast.error("Please paste a job description or upload a PDF/DOCX file.");
      return;
    }

    setIsEvaluating(true);
    try {
      let res: Response;
      if (jdFile) {
        const formData = new FormData();
        formData.append("file", jdFile);
        formData.append("jobDescription", jdText);
        formData.append("targetRole", targetRole);
        res = await fetch("/api/evaluate-jd", { method: "POST", body: formData });
      } else {
        res = await fetch("/api/evaluate-jd", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ jobDescription: jdText, targetRole }),
        });
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to evaluate job description.");
      }

      setEvaluationData(data);
      toast.success("Job description evaluated against verified portfolio data.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Evaluation failed.");
    } finally {
      setIsEvaluating(false);
    }
  }

  async function handleGenerateTailoredResume() {
    if (!jdText.trim() && !targetRole.trim()) {
      toast.error("Enter a target role or job description first.");
      return;
    }
    setIsGeneratingResume(true);
    try {
      const res = await fetch("/api/generate-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          targetRole: targetRole.trim(),
          jobDescription: jdText.trim() || `Target Role: ${targetRole.trim()}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate tailored resume.");
      }
      setTailoredResume(data.resume as TailoredResumePayload);
      toast.success("Tailored resume generated from verified portfolio data.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not generate resume.");
    } finally {
      setIsGeneratingResume(false);
    }
  }

  function handleDownloadDoc(resume: TailoredResumePayload) {
    const html = buildTailoredResumeHtml(resume);
    const blob = new Blob([html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${resume.fullName.replace(/\s+/g, "_")}_Tailored_Resume.doc`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handlePrintPdf(resume: TailoredResumePayload) {
    const html = buildTailoredResumeHtml(resume);
    const win = window.open("", "_blank", "width=900,height=750");
    if (!win) {
      toast.error("Popup blocked. Please allow popups to print or save as PDF.");
      return;
    }
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
    }, 250);
  }

  function handleCopy(id: string, content: string) {
    navigator.clipboard.writeText(content);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <>
      {/* Highlighted Floating Launcher Button */}
      <motion.button
        suppressHydrationWarning
        type="button"
        aria-label="Open AI Recruiter Assistant"
        onClick={() => onOpenChange(!open)}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
        className={cn(
          "fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-full border border-indigo-400/40 bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 ring-4 ring-indigo-500/20 transition-all hover:from-indigo-400 hover:to-violet-500 hover:shadow-xl hover:ring-indigo-500/35",
          open && "hidden sm:flex"
        )}
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-white" />
        </span>
        <span>AI Recruiter Assistant</span>
      </motion.button>

      {/* Floating Chat Drawer / Half-Screen Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className={cn(
              "fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl transition-all duration-300",
              isHalfScreen
                ? "bottom-4 right-4 h-[90vh] w-[calc(100vw-2rem)] sm:bottom-5 sm:right-5 sm:w-[50vw] sm:min-w-[520px] sm:max-w-[780px]"
                : "bottom-4 right-4 h-[min(85vh,680px)] w-[calc(100vw-2rem)] max-w-[460px] sm:bottom-20 sm:right-5"
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Bot className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold leading-none">
                    AI Recruiter Assistant
                  </h2>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Evidence-grounded evaluation for {candidateName}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {activeTab === "chat" && messages.length > 0 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    title="Clear conversation"
                    onClick={() => setMessages([])}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  className="hidden h-8 w-8 sm:inline-flex"
                  title={isHalfScreen ? "Compact view" : "Half-screen view"}
                  aria-label={isHalfScreen ? "Switch to compact view" : "Switch to half-screen view"}
                  onClick={() => setIsHalfScreen((prev) => !prev)}
                >
                  {isHalfScreen ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  aria-label="Close AI Recruiter Assistant"
                  onClick={() => onOpenChange(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Mode Tabs */}
            {enableJdEvaluation && (
              <div className="grid grid-cols-2 border-b border-border bg-secondary/40 p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("chat")}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors",
                    activeTab === "chat"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  Ask Questions
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("jd")}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition-colors",
                    activeTab === "jd"
                      ? "bg-card text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  Evaluate JD
                </button>
              </div>
            )}

            {/* Chat Tab */}
            {activeTab === "chat" ? (
              <>
                <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
                  {messages.length === 0 ? (
                    <div className="space-y-4">
                      <div className="rounded-xl border border-border bg-secondary/40 p-3.5 text-xs leading-relaxed text-muted-foreground">
                        Ask anything about{" "}
                        <span className="font-medium text-foreground">{candidateName}</span>’s
                        verified skills, projects, research, or role suitability. Every answer
                        cites published portfolio evidence and clearly flags missing data.
                      </div>

                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                          Suggested Questions
                        </p>
                        <div className={cn("grid gap-1.5", isHalfScreen && "sm:grid-cols-2")}>
                          {SUGGESTED_QUESTIONS.map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => sendMessage(q)}
                              className="rounded-lg border border-border bg-background px-3 py-2 text-left text-xs text-foreground transition-colors hover:border-primary/40 hover:bg-secondary/60"
                            >
                              {q}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={cn(
                          "flex w-full gap-2.5",
                          msg.role === "user" ? "justify-end" : "justify-start"
                        )}
                      >
                        {msg.role === "assistant" && (
                          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-primary/10 text-primary">
                            <Bot className="h-3.5 w-3.5" />
                          </div>
                        )}

                        <div
                          className={cn(
                            "flex max-w-[85%] flex-col gap-1",
                            msg.role === "user" ? "items-end" : "items-start"
                          )}
                        >
                          <div
                            className={cn(
                              "rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed shadow-sm",
                              msg.role === "user"
                                ? "rounded-tr-sm bg-primary text-primary-foreground"
                                : "rounded-tl-sm border border-border bg-secondary/45 text-foreground"
                            )}
                          >
                            {msg.role === "assistant" ? (
                              msg.content ? (
                                <div className="prose prose-sm dark:prose-invert max-w-none break-words text-[13px] leading-relaxed [&_h1]:text-sm [&_h2]:text-sm [&_h3]:text-xs [&_h3]:font-semibold [&_p]:my-1.5 [&_ul]:my-1.5 [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-4 [&_li]:my-0.5 [&_table]:my-2 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-border [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_td]:border [&_td]:border-border [&_td]:px-2 [&_td]:py-1">
                                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {msg.content}
                                  </ReactMarkdown>
                                </div>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  Analyzing verified portfolio...
                                </span>
                              )
                            ) : (
                              <span className="whitespace-pre-wrap">{msg.content}</span>
                            )}
                          </div>

                          {msg.role === "assistant" && msg.content && !isStreaming && (
                            <button
                              type="button"
                              onClick={() => handleCopy(msg.id, msg.content)}
                              className="inline-flex items-center gap-1 px-1 text-[10px] text-muted-foreground hover:text-foreground"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-500" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  Copy reply
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        {msg.role === "user" && (
                          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                            <User className="h-3.5 w-3.5" />
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    sendMessage(input);
                  }}
                  className="flex items-center gap-2 border-t border-border bg-card p-3"
                >
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask about role fit, projects, or skills..."
                    disabled={isStreaming}
                    className="h-9 text-xs"
                  />
                  <Button
                    type="submit"
                    size="icon"
                    className="h-9 w-9 shrink-0"
                    disabled={isStreaming || !input.trim()}
                    aria-label="Send message"
                  >
                    {isStreaming ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                  </Button>
                </form>
              </>
            ) : (
              /* JD Evaluation Tab */
              <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
                <form onSubmit={handleEvaluateJd} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Target Role (Optional)</label>
                    <Input
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g., AI Engineer, ML Engineer, Full-Stack Developer"
                      className="h-9 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium">Paste Job Description</label>
                    <Textarea
                      value={jdText}
                      onChange={(e) => setJdText(e.target.value)}
                      rows={4}
                      placeholder="Paste required skills, responsibilities, and qualifications..."
                      className="text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium">Or Upload JD (PDF, DOCX, TXT)</label>
                    <label className="flex cursor-pointer items-center justify-between rounded-lg border border-dashed border-border bg-secondary/30 px-3 py-2 text-xs text-muted-foreground hover:border-primary/40">
                      <span className="flex items-center gap-2 truncate">
                        <FileUp className="h-4 w-4 shrink-0 text-primary" />
                        {jdFile ? jdFile.name : "Choose PDF or DOCX file (max 5 MB)"}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.docx,.txt,.md"
                        className="hidden"
                        onChange={(e) => setJdFile(e.target.files?.[0] ?? null)}
                      />
                    </label>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button type="submit" disabled={isEvaluating} className="w-full gap-2 text-xs" size="sm">
                      {isEvaluating ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Evaluating...
                        </>
                      ) : (
                        "Analyze Compatibility"
                      )}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isGeneratingResume}
                      onClick={handleGenerateTailoredResume}
                      className="w-full gap-2 text-xs"
                      size="sm"
                    >
                      {isGeneratingResume ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Tailoring...
                        </>
                      ) : (
                        <>
                          <FileText className="h-3.5 w-3.5" />
                          Generate JD Resume
                        </>
                      )}
                    </Button>
                  </div>
                </form>

                {tailoredResume && (
                  <div className="space-y-3 rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-3.5 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-foreground">
                          Tailored Resume Ready
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {tailoredResume.headline} · Verified portfolio facts only
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="default"
                          className="h-7 gap-1 px-2.5 text-[11px]"
                          onClick={() => handlePrintPdf(tailoredResume)}
                        >
                          <Download className="h-3 w-3" />
                          Save PDF
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 gap-1 px-2.5 text-[11px]"
                          onClick={() => handleDownloadDoc(tailoredResume)}
                        >
                          <FileText className="h-3 w-3" />
                          Word (.doc)
                        </Button>
                      </div>
                    </div>
                    <p className="line-clamp-3 text-[11px] leading-relaxed text-muted-foreground">
                      {tailoredResume.tailoredSummary}
                    </p>
                  </div>
                )}

                {evaluationData && (
                  <div className="space-y-4 border-t border-border pt-4 text-xs">
                    <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 p-3.5">
                      <div>
                        <p className="text-[11px] text-muted-foreground">{evaluationData.targetRole}</p>
                        <p className="text-lg font-bold text-foreground">
                          {evaluationData.evaluation.compatibility_score}/100
                        </p>
                      </div>
                      <Badge
                        variant={
                          evaluationData.evaluation.compatibility_score >= 65 ? "success" : "warning"
                        }
                      >
                        {evaluationData.evaluation.suitability_label}
                      </Badge>
                    </div>

                    <div className="space-y-1.5 rounded-lg border border-border p-3">
                      <p className="font-semibold text-foreground">Weighted Breakdown</p>
                      {Object.entries(evaluationData.evaluation.score_breakdown).map(([key, val]) => (
                        <div key={key} className="flex items-center justify-between text-[11px]">
                          <span className="capitalize text-muted-foreground">
                            {key.replace("_", " ")} ({val.weight}%)
                          </span>
                          <span className="font-mono font-medium">
                            {val.score}/100 → +{val.weighted}
                          </span>
                        </div>
                      ))}
                    </div>

                    {evaluationData.evaluation.required_skills_matching.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="font-semibold text-foreground">Required Skills</p>
                        <div className="space-y-1">
                          {evaluationData.evaluation.required_skills_matching.map((item, i) => (
                            <div
                              key={i}
                              className="flex items-start justify-between gap-2 rounded-md border border-border/70 px-2.5 py-1.5"
                            >
                              <div>
                                <p className="font-medium text-foreground">{item.skill}</p>
                                <p className="text-[11px] text-muted-foreground">{item.evidence}</p>
                              </div>
                              <Badge
                                variant={
                                  item.status === "demonstrated"
                                    ? "success"
                                    : item.status === "claimed"
                                    ? "warning"
                                    : "destructive"
                                }
                                className="shrink-0 text-[10px]"
                              >
                                {item.status}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {evaluationData.evaluation.preferred_skills_matching.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="font-semibold text-foreground">Preferred Skills</p>
                        <div className="flex flex-wrap gap-1.5">
                          {evaluationData.evaluation.preferred_skills_matching.map((item, i) => (
                            <Badge
                              key={i}
                              variant={item.status === "missing" ? "outline" : "secondary"}
                              className="text-[10px]"
                            >
                              {item.skill} ({item.status})
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {evaluationData.evaluation.relevant_project_evidence.length > 0 && (
                      <div className="space-y-1">
                        <p className="font-semibold text-foreground">Project Evidence</p>
                        <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
                          {evaluationData.evaluation.relevant_project_evidence.map((p, i) => (
                            <li key={i}>
                              <span className="font-medium text-foreground">{p.project}:</span>{" "}
                              {p.relevance}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {evaluationData.evaluation.relevant_experience.length > 0 && (
                      <div className="space-y-1">
                        <p className="font-semibold text-foreground">Relevant Experience</p>
                        <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
                          {evaluationData.evaluation.relevant_experience.map((e, i) => (
                            <li key={i}>
                              <span className="font-medium text-foreground">
                                {e.role} @ {e.company}:
                              </span>{" "}
                              {e.relevance}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div>
                      <p className="font-semibold text-foreground">Educational Relevance</p>
                      <p className="text-muted-foreground">
                        {evaluationData.evaluation.educational_relevance}
                      </p>
                    </div>

                    {evaluationData.evaluation.missing_skills.length > 0 && (
                      <div>
                        <p className="font-semibold text-foreground">Missing Skills</p>
                        <p className="text-destructive">
                          {evaluationData.evaluation.missing_skills.join(", ")}
                        </p>
                      </div>
                    )}

                    {evaluationData.evaluation.potential_concerns.length > 0 && (
                      <div>
                        <p className="font-semibold text-foreground">Potential Concerns</p>
                        <ul className="list-disc space-y-1 pl-4 text-muted-foreground">
                          {evaluationData.evaluation.potential_concerns.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="space-y-1.5 rounded-lg border border-primary/20 bg-primary/5 p-3">
                      <p className="font-semibold text-primary">Recommendation</p>
                      <p className="text-foreground">{evaluationData.evaluation.interview_recommendation}</p>
                      <p className="flex items-start gap-1.5 pt-1 text-[10px] text-muted-foreground">
                        <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                        {evaluationData.evaluation.disclaimer}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
