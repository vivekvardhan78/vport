import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient, hasSupabaseEnv } from "@/lib/supabase/server";

const contactSchema = z.object({
  sender_name: z.string().trim().min(2, "Name must be at least 2 characters").max(120),
  sender_email: z.string().trim().email("Please enter a valid email address").max(200),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  subject: z.string().trim().min(2, "Subject is required").max(200),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(5000),
});

export async function POST(req: Request) {
  try {
    if (!hasSupabaseEnv()) {
      return NextResponse.json(
        { error: "Supabase is not configured yet. Please add environment variables." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact form input" },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { error } = await supabase.from("contact_messages").insert({
      sender_name: parsed.data.sender_name,
      sender_email: parsed.data.sender_email,
      company: parsed.data.company || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: "unread",
    });

    if (error) {
      console.error("Contact insert error:", error);
      return NextResponse.json(
        { error: "Failed to save your message. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}
