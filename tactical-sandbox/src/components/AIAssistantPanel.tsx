import { useEffect, useState } from "react";
import { useStore } from "../store/useStore";

interface StatusResponse {
  openaiConfigured: boolean;
  anthropicConfigured: boolean;
}

function buildDefaultPrompt(): string {
  const { currentMap, currentPlan, lastSimResult } = useStore.getState();
  const lines: string[] = [];
  lines.push(`Map: "${currentMap.name}" (${currentMap.rows}x${currentMap.cols} tiles).`);
  lines.push(`Plan: "${currentPlan.name}".`);

  if (currentPlan.arrows.length > 0) {
    lines.push("Attack arrows:");
    currentPlan.arrows.forEach((a) => {
      lines.push(
        `  - ${a.label}: strength ${a.strength}, from (row ${a.points[0].row}, col ${a.points[0].col}) to (row ${
          a.points[a.points.length - 1].row
        }, col ${a.points[a.points.length - 1].col})`
      );
    });
  } else {
    lines.push("No attack arrows drawn yet.");
  }

  if (currentPlan.defenseLines.length > 0) {
    lines.push("Defense lines:");
    currentPlan.defenseLines.forEach((d) => {
      lines.push(`  - ${d.label}: strength ${d.strength}`);
    });
  }

  lines.push(
    `Forces on map: ${currentMap.forces
      .map((f) => `${f.name} (${f.side}, strength ${f.strength})`)
      .join("; ")}`
  );

  if (lastSimResult) {
    lines.push(`Most recent local simulation result: ${lastSimResult.summary}`);
  }

  return lines.join("\n");
}

export default function AIAssistantPanel() {
  const [prompt, setPrompt] = useState(buildDefaultPrompt);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [provider, setProvider] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<StatusResponse | null>(null);

  useEffect(() => {
    fetch("/api/strategy-assistant/status")
      .then((r) => r.json())
      .then(setStatus)
      .catch(() => setStatus(null));
  }, []);

  async function handleAnalyze() {
    setLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const res = await fetch("/api/strategy-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Request failed");
      setAnalysis(json.analysis);
      setProvider(json.provider);
    } catch (err: any) {
      setError(err?.message || "Something went wrong contacting the AI assistant.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      <div>
        <h3 className="font-semibold text-slate-200 mb-1">AI Strategy Assistant</h3>
        <p className="text-xs text-slate-500">
          Sends your plan description to ChatGPT or Claude for professional tactical analysis and
          counter-proposals. This calls a local proxy endpoint — your API keys never leave the server.
        </p>
        {status && (
          <p className="text-xs mt-1">
            {status.anthropicConfigured
              ? "🟢 Anthropic (Claude) key detected — will be used."
              : status.openaiConfigured
              ? "🟢 OpenAI key detected — will be used."
              : "🟡 No API key configured — using built-in mock analyst. See .env.example."}
          </p>
        )}
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-slate-400 flex items-center justify-between">
          Plan description (editable)
          <button
            onClick={() => setPrompt(buildDefaultPrompt())}
            className="text-xs text-blue-400 hover:text-blue-300"
          >
            Regenerate from current plan
          </button>
        </span>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={10}
          className="bg-slate-800 border border-slate-700 rounded px-2 py-1.5 text-slate-100 text-xs font-mono"
        />
      </label>

      <button
        onClick={handleAnalyze}
        disabled={loading}
        className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 rounded-lg font-semibold text-white"
      >
        {loading ? "Analyzing…" : "Get Analysis"}
      </button>

      {error && (
        <p className="text-xs text-red-400 bg-red-950/40 border border-red-900 rounded p-2">{error}</p>
      )}

      {analysis && (
        <div className="border border-slate-800 rounded-lg p-3 bg-slate-800/40">
          {provider && (
            <p className="text-xs text-slate-500 mb-1 uppercase tracking-wide">via {provider}</p>
          )}
          <p className="text-slate-200 whitespace-pre-wrap text-sm">{analysis}</p>
        </div>
      )}
    </div>
  );
}
