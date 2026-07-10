"use client";

import { useState } from "react";
import { Loader2, Send, Sparkles, X } from "lucide-react";
import { Task } from "@/lib/types";

interface HistoryDay {
  date: string;
  completed: number;
  total: number;
  allCompleted: boolean;
}

interface ChatEntry {
  role: "user" | "assistant";
  text: string;
}

const SUGGESTIONS = [
  "How am I doing this week?",
  "What should I focus on today?",
  "Give me feedback on my streak.",
];

export default function AIAssistantSidebar({
  tasks,
  history,
  currentStreak,
  bestStreak,
  onClose,
}: {
  tasks: Task[];
  history: HistoryDay[];
  currentStreak: number;
  bestStreak: number;
  onClose: () => void;
}) {
  const [input, setInput] = useState("");
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [notConfigured, setNotConfigured] = useState(false);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    setEntries((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          tasks: tasks.map((t) => ({ name: t.name })),
          history,
          currentStreak,
          bestStreak,
        }),
      });
      const data = await res.json();
      if (data.configured === false) setNotConfigured(true);
      setEntries((prev) => [
        ...prev,
        { role: "assistant", text: data.reply ?? data.error ?? "Something went wrong." },
      ]);
    } catch {
      setEntries((prev) => [
        ...prev,
        { role: "assistant", text: "Couldn't reach the AI Assistant backend." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <aside className="flex h-full w-full flex-col border-l border-white/10 bg-[#0d0d12] sm:w-96">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
        <div className="flex items-center gap-2 text-amber-300">
          <Sparkles className="h-4 w-4" />
          <h2 className="text-sm font-semibold">AI Assistant</h2>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Close AI Assistant"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {notConfigured && (
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/[0.06] p-3 text-xs text-amber-200/80">
            No API key connected yet. Add <code className="text-amber-300">ANTHROPIC_API_KEY</code> or{" "}
            <code className="text-amber-300">OPENAI_API_KEY</code> to{" "}
            <code className="text-amber-300">founder-task-tracker/.env.local</code> and restart the dev
            server.
          </div>
        )}

        {entries.length === 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-xs text-white/40">
              Ask about your task history, get productivity feedback, or brainstorm next steps.
            </p>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-left text-xs text-white/60 transition-colors hover:border-white/20 hover:text-white"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {entries.map((entry, i) => (
          <div
            key={i}
            className={`max-w-[90%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
              entry.role === "user"
                ? "ml-auto bg-violet-500/20 text-white"
                : "bg-white/[0.05] text-white/85"
            }`}
          >
            {entry.text}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-white/40">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Thinking...
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex gap-2 border-t border-white/10 p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask the AI Assistant..."
          className="flex-1 rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm text-white placeholder:text-white/30 outline-none focus:border-amber-400/50"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex items-center justify-center rounded-lg bg-amber-500 px-3 py-2 text-black transition-colors hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Send"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </aside>
  );
}
