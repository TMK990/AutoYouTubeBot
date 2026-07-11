import { useStore } from "../store/useStore";
import { TERRAIN_INFO, TERRAIN_ORDER } from "../constants";
import type { EditorMode } from "../types";

const MODE_BUTTONS: { mode: EditorMode; label: string; hint: string }[] = [
  { mode: "view", label: "Select / Move", hint: "Drag forces to reposition them." },
  { mode: "paint-terrain", label: "Paint Terrain", hint: "Click or drag over tiles to change terrain." },
  { mode: "draw-attack", label: "Draw Attack Arrow", hint: "Click-drag from origin to target to draw an axis of advance." },
  { mode: "draw-defense", label: "Draw Defense Line", hint: "Click-drag to mark a defensive boundary." },
  { mode: "place-player-force", label: "Place Player Force", hint: "Click a tile to place your force there." },
  { mode: "place-ai-force", label: "Place AI Force", hint: "Click a tile to place an opposing force there." },
  { mode: "add-label", label: "Add Region Label", hint: "Click a tile to name that location." },
  { mode: "erase", label: "Erase", hint: "Click any arrow, line, force, or label to delete it." },
];

export default function Toolbar() {
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const drawDraft = useStore((s) => s.drawDraft);
  const setDrawDraft = useStore((s) => s.setDrawDraft);
  const placementDraft = useStore((s) => s.placementDraft);
  const setPlacementDraft = useStore((s) => s.setPlacementDraft);
  const selectedTerrain = useStore((s) => s.selectedTerrain);
  const setSelectedTerrain = useStore((s) => s.setSelectedTerrain);

  const activeHint = MODE_BUTTONS.find((m) => m.mode === mode)?.hint;

  return (
    <div className="flex flex-col gap-2 bg-slate-900 border border-slate-800 rounded-lg p-3">
      <div className="flex flex-wrap gap-2">
        {MODE_BUTTONS.map((m) => (
          <button
            key={m.mode}
            onClick={() => setMode(m.mode)}
            className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
              mode === m.mode
                ? "bg-blue-600 border-blue-500 text-white"
                : "bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/*
        Fixed-height slot for the hint + contextual controls: several modes add an
        extra row of inputs here, and letting the toolbar grow/shrink on mode switch
        shifts the map underneath the user's cursor. Reserving space keeps it stable.
      */}
      <div className="min-h-[62px]">
        {activeHint && <p className="text-xs text-slate-400">{activeHint}</p>}

        {mode === "paint-terrain" && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {TERRAIN_ORDER.map((t) => (
              <button
                key={t}
                onClick={() => setSelectedTerrain(t)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded border text-xs ${
                  selectedTerrain === t
                    ? "border-blue-500 bg-blue-950/50 text-white"
                    : "border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                <span
                  className="w-3 h-3 rounded-sm border border-black/30"
                  style={{ backgroundColor: TERRAIN_INFO[t].color }}
                />
                {TERRAIN_INFO[t].label}
              </button>
            ))}
          </div>
        )}

        {(mode === "draw-attack" || mode === "draw-defense") && (
          <div className="flex items-center gap-3 pt-1 text-sm">
            <label className="flex items-center gap-1.5 text-slate-300">
              Label
              <input
                value={drawDraft.label}
                onChange={(e) => setDrawDraft({ label: e.target.value })}
                className="w-28 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100"
              />
            </label>
            <label className="flex items-center gap-1.5 text-slate-300">
              Strength
              <input
                type="number"
                min={1}
                max={200}
                value={drawDraft.strength}
                onChange={(e) => setDrawDraft({ strength: Number(e.target.value) || 1 })}
                className="w-20 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100"
              />
            </label>
          </div>
        )}

        {(mode === "place-player-force" || mode === "place-ai-force") && (
          <div className="flex items-center gap-3 pt-1 text-sm">
            <label className="flex items-center gap-1.5 text-slate-300">
              Name
              <input
                value={placementDraft.name}
                onChange={(e) => setPlacementDraft({ name: e.target.value })}
                className="w-32 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100"
              />
            </label>
            <label className="flex items-center gap-1.5 text-slate-300">
              Strength
              <input
                type="number"
                min={1}
                max={200}
                value={placementDraft.strength}
                onChange={(e) => setPlacementDraft({ strength: Number(e.target.value) || 1 })}
                className="w-20 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100"
              />
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
