import { TERRAIN_INFO, TERRAIN_ORDER } from "../constants";

export default function Legend() {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg p-3 text-sm">
      <h3 className="font-semibold text-slate-200 mb-2">Terrain Legend</h3>
      <div className="flex flex-col gap-2">
        {TERRAIN_ORDER.map((t) => {
          const info = TERRAIN_INFO[t];
          return (
            <div key={t} className="flex items-start gap-2">
              <span
                className="w-4 h-4 rounded-sm border border-black/30 mt-0.5 shrink-0"
                style={{ backgroundColor: info.color }}
              />
              <div>
                <div className="text-slate-200 font-medium">
                  {info.label}{" "}
                  <span className="text-slate-500 font-normal">
                    (atk x{info.attackMod.toFixed(2)}, def x{info.defenseMod.toFixed(2)})
                  </span>
                </div>
                <div className="text-slate-500 text-xs">{info.description}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
