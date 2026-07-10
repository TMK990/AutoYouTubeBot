import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";

export const dynamic = "force-dynamic";

interface TaskSnapshot {
  date: string;
  completed: number;
  total: number;
  allCompleted: boolean;
}

interface AssistantRequestBody {
  message: string;
  tasks?: { name: string }[];
  history?: TaskSnapshot[];
  currentStreak?: number;
  bestStreak?: number;
}

function buildContext(body: AssistantRequestBody): string {
  const taskList = (body.tasks ?? []).map((t) => `- ${t.name}`).join("\n") || "(no tasks defined)";
  const historyLines =
    (body.history ?? [])
      .map((d) => `${d.date}: ${d.completed}/${d.total} tasks${d.allCompleted ? " (complete)" : ""}`)
      .join("\n") || "(no history yet)";

  return `You are a productivity coach embedded in a founder's daily task tracker app.

Current streak: ${body.currentStreak ?? 0} days (best: ${body.bestStreak ?? 0})

Today's task list:
${taskList}

Recent history (most recent first):
${historyLines}

Give concise, specific, encouraging feedback. Reference the actual data above when relevant.`;
}

async function callAnthropic(apiKey: string, system: string, message: string) {
  const client = new Anthropic({ apiKey });
  const model = process.env.ANTHROPIC_MODEL || "claude-opus-4-8";
  const response = await client.messages.create({
    model,
    max_tokens: 1024,
    system,
    messages: [{ role: "user", content: message }],
  });
  const textBlock = response.content.find((b) => b.type === "text");
  return textBlock && textBlock.type === "text" ? textBlock.text : "";
}

async function callOpenAI(apiKey: string, system: string, message: string) {
  const client = new OpenAI({ apiKey });
  const model = process.env.OPENAI_MODEL || "gpt-4o-mini";
  const response = await client.chat.completions.create({
    model,
    max_tokens: 1024,
    messages: [
      { role: "system", content: system },
      { role: "user", content: message },
    ],
  });
  return response.choices[0]?.message?.content ?? "";
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as AssistantRequestBody;

  if (!body.message || !body.message.trim()) {
    return NextResponse.json({ error: "message is required" }, { status: 400 });
  }

  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;
  const preferredProvider = process.env.AI_PROVIDER;

  const provider =
    preferredProvider === "anthropic" && anthropicKey
      ? "anthropic"
      : preferredProvider === "openai" && openaiKey
        ? "openai"
        : anthropicKey
          ? "anthropic"
          : openaiKey
            ? "openai"
            : null;

  if (!provider) {
    return NextResponse.json({
      reply:
        "The AI Assistant isn't connected yet. Add an ANTHROPIC_API_KEY or OPENAI_API_KEY to founder-task-tracker/.env.local and restart the dev server to enable it.",
      configured: false,
    });
  }

  const system = buildContext(body);

  try {
    const reply =
      provider === "anthropic"
        ? await callAnthropic(anthropicKey as string, system, body.message)
        : await callOpenAI(openaiKey as string, system, body.message);

    return NextResponse.json({ reply, configured: true, provider });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { error: `AI request failed: ${message}`, configured: true, provider },
      { status: 502 }
    );
  }
}
