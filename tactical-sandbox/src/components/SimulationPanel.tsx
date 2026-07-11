import { useState } from "react";
import { useStore } from "../store/useStore";
import type { SimResult } from "../types";

function OutcomeBadge({ outcome }: { outcome: string }) {
  const color =
    outcome === "Player Victory" || outcome === "breakthrough"
      ? "bg-emerald-600"
      : outcome === "Player Defeated" || outcome === "repelled"
      ? "bg-red-600"
      : "bg-amber-600";
  return <span className={`px-2 py-0.5 rounded text-xs font-semibold text-white ${color}`}>{outcome}</span>;
}

function ResultDetail({ result }: { result: SimResult }) {
  return (
    <div className="border border-slate-800 rounded-lg p-3 bg-slate-800/40">
      <div className="flex items-center justify-between mb-2">
        <OutcomeBadge outcome={result.overallOutcome} />
        <span className="text-xs text-slate-500">{new Date(result.timestamp).toLocaleString()}</span>
      </div>
      <p className="text-sm text-slate-200 mb-3">{result.summary}</p>
      <div className="flex flex-col gap-2">
        {result.arrowResults.map((r) => (
          <div key={r.arrowId} className="text-xs bg-slate-900 border border-slate-800 rounded p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium text-slate-200">{r.label}</span>
              <OutcomeBadge outcome={r.outcome} />
            </div>
            <p className="text-slate-400">{r.narrative}</p>
            <div className="flex gap-3 mt-1 text-slate-500">
              <span>Success {Math.round(r.successProbability * 100)}%</span>
              <span>Attacker losses {Math.round(r.attackerCasualtyPct * 100)}%</span>
              <span>Defender losses {Math.round(r.defenderCasualtyPct * 100)}%</span>
            </div>
          </div>
        ))}
        {result.arrowResults.length === 0 && (
          <p className="text-xs text-slate-500">No attack arrows were drawn for this plan.</p>
        )}
      </div>
    </div>
  );
}

export default function SimulationPanel() {
  const currentPlan = useStore((s) => s.currentPlan);
  const plans = useStore((s) => s.plans);
  const renameCurrentPlan = useStore((s) => s.renameCurrentPlan);
  const newPlan = useStore((s) => s.newPlan);
  const savePlan = useStore((s) => s.savePlan);
  const loadPlan = useStore((s) => s.loadPlan);
  const deletePlan = useStore((s) => s.deletePlan);
  const removeLine = useStore((s) => s.removeLine);
  const runSimulation = useStore((s) => s.runSimulation);
  const simHistory = useStore((s) => s.simHistory);
  const clearHistory = useStore((s) => s.clearHistory);

  const [activeResult, setActiveResult] = useState<SimResult | null>(null);

  function handleExecute() {
    const result = runSimulation();
    setActiveResult(result);
  }

  return (
    <div className="flex flex-col gap-4 text-sm">
      <section>
        <h3 className="font-semibold text-slate-200 mb-2">Battle Plan</h3>
        <div className="flex items-center gap-2 mb-2">
          <input
            value={currentPlan.name}
            onChange={(e) => renameCurrentPlan(e.target.value)}
            className="flex-1 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100"
          />
          <button
            onClick={() => savePlan()}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded text-white"
          >
            Save
          </button>
          <button
            onClick={() => newPlan()}
            className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded hover:bg-slate-700 text-slate-100"
          >
            New
          </button>
        </div>

        {plans.length > 0 && (
          <div className="flex flex-col gap-1 max-h-32 overflow-y-auto pr-1 mb-3">
            {plans.map((p) => (
              <div
                key={p.id}
                className={`flex items-center gap-2 rounded px-2 py-1 border ${
                  p.id === currentPlan.id ? "border-blue-600 bg-blue-950/40" : "border-slate-800 bg-slate-800/40"
                }`}
              >
                <span className="flex-1 truncate text-slate-200">{p.name}</span>
                <button
                  onClick={() => loadPlan(p.id)}
                  className="text-xs px-2 py-0.5 bg-slate-700 rounded hover:bg-slate-600"
                >
                  Load
                </button>
                <button
                  onClick={() => deletePlan(p.id)}
                  className="text-xs px-2 py-0.5 text-red-400 hover:text-red-300"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <p className="text-xs text-slate-500 uppercase tracking-wide">
            Attack arrows ({currentPlan.arrows.length})
          </p>
          {currentPlan.arrows.map((a) => (
            <div key={a.id} className="flex items-center justify-between bg-slate-800/40 rounded px-2 py-1">
              <span className="text-blue-300">
                {a.label} (str {a.strength})
              </span>
              <button
                onClick={() => removeLine(a.id, "attack")}
                className="text-red-400 hover:text-red-300 text-xs"
              >
                ✕
              </button>
            </div>
          ))}
          <p className="text-xs text-slate-500 uppercase tracking-wide mt-2">
            Defense lines ({currentPlan.defenseLines.length})
          </p>
          {currentPlan.defenseLines.map((d) => (
            <div key={d.id} className="flex items-center justify-between bg-slate-800/40 rounded px-2 py-1">
              <span className="text-red-300">
                {d.label} (str {d.strength})
              </span>
              <button
                onClick={() => removeLine(d.id, "defense")}
                className="text-red-400 hover:text-red-300 text-xs"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </section>

      <button
        onClick={handleExecute}
        className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-semibold text-white"
      >
        Execute Sim
      </button>

      {activeResult && (
        <section>
          <h3 className="font-semibold text-slate-200 mb-2">Latest Result</h3>
          <ResultDetail result={activeResult} />
        </section>
      )}

      <section>
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-semibold text-slate-200">Simulation History ({simHistory.length})</h3>
          {simHistory.length > 0 && (
            <button onClick={clearHistory} className="text-xs text-red-400 hover:text-red-300">
              Clear
            </button>
          )}
        </div>
        <div className="flex flex-col gap-2 max-h-80 overflow-y-auto pr-1">
          {simHistory.map((r) => (
            <button
              key={r.id}
              onClick={() => setActiveResult(r)}
              className="text-left bg-slate-800/40 border border-slate-800 rounded px-2 py-1.5 hover:border-slate-600"
            >
              <div className="flex items-center justify-between">
                <span className="text-slate-200 truncate">{r.planName}</span>
                <OutcomeBadge outcome={r.overallOutcome} />
              </div>
              <span className="text-xs text-slate-500">{new Date(r.timestamp).toLocaleString()}</span>
            </button>
          ))}
          {simHistory.length === 0 && (
            <p className="text-xs text-slate-500">No simulations run yet.</p>
          )}
        </div>
      </section>
    </div>
  );
}
