import { useState } from "react";
import MapCanvas from "./components/MapCanvas";
import Toolbar from "./components/Toolbar";
import EditPanel from "./components/EditPanel";
import Legend from "./components/Legend";
import SimulationPanel from "./components/SimulationPanel";
import AIAssistantPanel from "./components/AIAssistantPanel";

type Tab = "edit" | "plan" | "ai";

const TABS: { id: Tab; label: string }[] = [
  { id: "edit", label: "Edit Map" },
  { id: "plan", label: "Plan & Battle" },
  { id: "ai", label: "AI Assistant" },
];

export default function App() {
  const [tab, setTab] = useState<Tab>("plan");

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 px-4 py-3 flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-lg font-bold tracking-tight">Tactical Strategy Sandbox</h1>
          <p className="text-xs text-slate-500">
            Draw a plan, run the local battle simulator, saved automatically to this browser.
          </p>
        </div>
      </header>

      <div className="flex-1 min-h-0 flex flex-col lg:flex-row gap-3 p-3">
        <div className="flex flex-col gap-3 lg:w-2/3 min-h-0">
          <Toolbar />
          <div className="flex-1 min-h-0">
            <MapCanvas />
          </div>
        </div>

        <div className="lg:w-1/3 flex flex-col gap-3 min-h-0">
          <Legend />
          <div className="flex-1 min-h-0 flex flex-col bg-slate-900 border border-slate-800 rounded-lg overflow-hidden">
            <div className="flex border-b border-slate-800 shrink-0">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex-1 py-2 text-sm font-medium transition-colors ${
                    tab === t.id
                      ? "bg-slate-800 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              {tab === "edit" && <EditPanel />}
              {tab === "plan" && <SimulationPanel />}
              {tab === "ai" && <AIAssistantPanel />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
