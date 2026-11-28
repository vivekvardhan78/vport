import { NextResponse } from "next/server";
import { z } from "zod";
import { getPublishedPortfolio } from "@/lib/portfolio-data";
import {
  AiProviderError,
  getEnvAiConfig,
  hasAiCredentials,
  streamChatCompletion,
  type ChatMessageInput,
} from "@/lib/ai/provider";
import {
  buildRecruiterSystemPrompt,
  buildVerifiedPortfolioContext,
  retrieveChatbotKnowledge,
} from "@/lib/ai/rag";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasSupabaseEnv } from "@/lib/supabase/server";

const chatRequestSchema = z.object({
  sessionId: z.string().min(4).max(128),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      })
    )
    .min(1)
    .max(20),
});

// Simple in-memory sliding-window rate limiter per IP
const rateLimitMap = new Map<string, number[]>();

function checkRateLimit(key: string, maxPerMinute: number): boolean {
  const now = Date.now();
  const windowStart = now - 60_000;
  const timestamps = (rateLimitMap.get(key) ?? []).filter((t) => t > windowStart);
  if (timestamps.length >= maxPerMinute) {
    rateLimitMap.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  rateLimitMap.set(key, timestamps);
  return true;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = chatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid chat request" },
        { status: 400 }
      );
    }

    const portfolio = await getPublishedPortfolio();
    const settings = portfolio.settings;
    const rateLimit = settings?.rate_limit_per_minute ?? 20;

    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      parsed.data.sessionId;
    if (!checkRateLimit(ip, rateLimit)) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait a moment before sending another question." },
        { status: 429 }
      );
    }

    const aiConfig = getEnvAiConfig({
      provider: settings?.ai_provider,
      model: settings?.ai_model,
    });

    if (!hasAiCredentials(aiConfig.provider)) {
      return NextResponse.json(
        {
          error: `AI provider (${aiConfig.provider}) API key is not configured on the server.`,
        },
        { status: 503 }
      );
    }

    const latestUserMsg = parsed.data.messages[parsed.data.messages.length - 1].content;
    const knowledgeSources = await retrieveChatbotKnowledge(
      latestUserMsg,
      aiConfig.provider,
      5
    );
    const verifiedContext = buildVerifiedPortfolioContext(portfolio, knowledgeSources);
    const systemPrompt = buildRecruiterSystemPrompt(
      verifiedContext,
      settings?.ai_system_instructions,
      settings?.ai_response_length ?? "balanced"
    );

    const llmMessages: ChatMessageInput[] = [
      { role: "system", content: systemPrompt },
      ...parsed.data.messages,
    ];

    const stream = await streamChatCompletion(llmMessages, aiConfig);

    // Best-effort conversation logging on server if service role is configured
    if (hasSupabaseEnv() && process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const admin = createAdminClient();
        const { data: conv } = await admin
          .from("chatbot_conversations")
          .select("id")
          .eq("session_id", parsed.data.sessionId)
          .limit(1)
          .maybeSingle();

        let convId = conv?.id;
        if (!convId) {
          const { data: newConv } = await admin
            .from("chatbot_conversations")
            .insert({ session_id: parsed.data.sessionId })
            .select("id")
            .single();
          convId = newConv?.id;
        }

        if (convId) {
          await admin.from("chatbot_messages").insert({
            conversation_id: convId,
            role: "user",
            content: latestUserMsg,
            sources: knowledgeSources.map((s) => ({ id: s.id, title: s.title, source_type: s.source_type })),
          });
        }
      } catch (logErr) {
        console.warn("Chat logging skipped:", logErr);
      }
    }

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (error) {
    console.error("Chat API error:", error);
    if (error instanceof AiProviderError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate response" },
      { status: 500 }
    );
  }
}
