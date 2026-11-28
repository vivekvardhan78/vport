import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { generateEmbedding } from "@/lib/ai/provider";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        {
          error:
            "OPENAI_API_KEY is not configured for vector embeddings. Note: Groq handles chat/JD inference, while keyword RAG works automatically without embeddings.",
        },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const { data: docs, error } = await admin
      .from("chatbot_knowledge")
      .select("id, title, content")
      .eq("is_active", true);

    if (error) throw error;

    let indexedCount = 0;
    for (const doc of docs ?? []) {
      const embedding = await generateEmbedding(`${doc.title}\n\n${doc.content}`);
      if (embedding) {
        await admin
          .from("chatbot_knowledge")
          .update({
            embedding,
            last_indexed_at: new Date().toISOString(),
          })
          .eq("id", doc.id);
        indexedCount++;
      }
    }

    return NextResponse.json({
      success: true,
      indexedCount,
      total: (docs ?? []).length,
    });
  } catch (err) {
    console.error("Re-index error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to re-index embeddings" },
      { status: 500 }
    );
  }
}
