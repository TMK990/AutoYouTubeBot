import { useState } from "react";
import { useStore } from "../store/useStore";

export default function EditPanel() {
  const currentMap = useStore((s) => s.currentMap);
  const maps = useStore((s) => s.maps);
  const renameCurrentMap = useStore((s) => s.renameCurrentMap);
  const resizeMap = useStore((s) => s.resizeMap);
  const saveCurrentMapAs = useStore((s) => s.saveCurrentMapAs);
  const loadMap = useStore((s) => s.loadMap);
  const newBlankMap = useStore((s) => s.newBlankMap);
  const deleteSavedMap = useStore((s) => s.deleteSavedMap);
  const updateLabel = useStore((s) => s.updateLabel);
  const removeLabel = useStore((s) => s.removeLabel);
  const updateForce = useStore((s) => s.updateForce);
  const removeForce = useStore((s) => s.removeForce);

  const [rows, setRows] = useState(currentMap.rows);
  const [cols, setCols] = useState(currentMap.cols);
  const [saveName, setSaveName] = useState(`${currentMap.name} copy`);

  return (
    <div className="flex flex-col gap-4 text-sm">
      <section>
        <h3 className="font-semibold text-slate-200 mb-2">Map Layout</h3>
        <label className="flex flex-col gap-1 mb-2">
          <span className="text-slate-400">Map name</span>
          <input
            value={currentMap.name}
            onChange={(e) => renameCurrentMap(e.target.value)}
            className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100"
          />
        </label>
        <div className="flex items-end gap-2">
          <label className="flex flex-col gap-1">
            <span className="text-slate-400">Rows</span>
            <input
              type="number"
              min={4}
              max={30}
              value={rows}
              onChange={(e) => setRows(Number(e.target.value) || 4)}
              className="w-16 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-slate-400">Cols</span>
            <input
              type="number"
              min={4}
              max={30}
              value={cols}
              onChange={(e) => setCols(Number(e.target.value) || 4)}
              className="w-16 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100"
            />
          </label>
          <button
            onClick={() => resizeMap(rows, cols)}
            className="px-3 py-1.5 bg-slate-800 border border-slate-700 rounded hover:bg-slate-700 text-slate-100"
          >
            Resize
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Resizing preserves existing terrain where it still fits and fills new tiles with Plains.
          Forces and labels that fall outside the new size are removed.
        </p>
      </section>

      <section>
        <h3 className="font-semibold text-slate-200 mb-2">Region Labels</h3>
        {currentMap.labels.length === 0 && (
          <p className="text-xs text-slate-500">
            No labels yet. Use the "Add Region Label" tool and click the map.
          </p>
        )}
        <div className="flex flex-col gap-1.5">
          {currentMap.labels.map((label) => (
            <div key={label.id} className="flex items-center gap-2">
              <input
                value={label.text}
                onChange={(e) => updateLabel(label.id, e.target.value)}
                className="flex-1 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100"
              />
              <span className="text-xs text-slate-500 w-14">
                r{label.row},c{label.col}
              </span>
              <button
                onClick={() => removeLabel(label.id)}
                className="text-red-400 hover:text-red-300 text-xs px-1"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="font-semibold text-slate-200 mb-2">
          Starting Forces ({currentMap.forces.length})
        </h3>
        <div className="flex flex-col gap-1.5 max-h-60 overflow-y-auto pr-1">
          {currentMap.forces.map((force) => (
            <div
              key={force.id}
              className="flex items-center gap-2 bg-slate-800/50 border border-slate-800 rounded px-2 py-1.5"
            >
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  force.side === "player" ? "bg-blue-500" : "bg-red-500"
                }`}
              />
              <input
                value={force.name}
                onChange={(e) => updateForce(force.id, { name: e.target.value })}
                className="flex-1 min-w-0 bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-slate-100 text-xs"
              />
              <input
                type="number"
                min={1}
                max={200}
                value={force.strength}
                onChange={(e) => updateForce(force.id, { strength: Number(e.target.value) || 1 })}
                className="w-14 bg-slate-900 border border-slate-700 rounded px-1.5 py-1 text-slate-100 text-xs"
              />
              <button
                onClick={() => removeForce(force.id)}
                className="text-red-400 hover:text-red-300 text-xs px-1"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate-500 mt-1">
          Use "Place Player Force" / "Place AI Force" tools to add more. Switch to "Select / Move" to
          drag existing forces on the map.
        </p>
      </section>

      <section>
        <h3 className="font-semibold text-slate-200 mb-2">Save / Load Map</h3>
        <div className="flex items-center gap-2 mb-2">
          <input
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            className="flex-1 bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-100"
          />
          <button
            onClick={() => saveCurrentMapAs(saveName || "Untitled Map")}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded text-white"
          >
            Save As
          </button>
        </div>
        <button
          onClick={newBlankMap}
          className="w-full mb-2 px-3 py-1.5 bg-slate-800 border border-slate-700 rounded hover:bg-slate-700 text-slate-100"
        >
          + New Blank Map
        </button>
        <div className="flex flex-col gap-1 max-h-40 overflow-y-auto pr-1">
          {maps.map((m) => (
            <div
              key={m.id}
              className={`flex items-center gap-2 rounded px-2 py-1 border ${
                m.id === currentMap.id ? "border-blue-600 bg-blue-950/40" : "border-slate-800 bg-slate-800/40"
              }`}
            >
              <span className="flex-1 truncate text-slate-200">{m.name}</span>
              <button
                onClick={() => loadMap(m.id)}
                className="text-xs px-2 py-0.5 bg-slate-700 rounded hover:bg-slate-600"
              >
                Load
              </button>
              <button
                onClick={() => deleteSavedMap(m.id)}
                disabled={m.id === currentMap.id}
                className="text-xs px-2 py-0.5 text-red-400 hover:text-red-300 disabled:opacity-30"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
