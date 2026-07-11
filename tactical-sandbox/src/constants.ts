import type { MapConfig, TerrainType } from "./types";

export interface TerrainInfo {
  label: string;
  color: string;
  attackMod: number; // multiplier applied to attacker strength crossing this tile
  defenseMod: number; // multiplier applied to defender strength occupying this tile
  description: string;
}

export const TERRAIN_INFO: Record<TerrainType, TerrainInfo> = {
  plains: {
    label: "Plains",
    color: "#c7d68f",
    attackMod: 1.0,
    defenseMod: 1.0,
    description: "Standard open terrain. No combat modifiers either way.",
  },
  mountain: {
    label: "Mountains",
    color: "#8b7d6b",
    attackMod: 0.6,
    defenseMod: 1.6,
    description:
      "Rough, elevated terrain. Defenders dug in here gain a major defense bonus; attackers crossing suffer a heavy penalty (slow movement, exposed approach).",
  },
  river: {
    label: "River",
    color: "#4f9fdb",
    attackMod: 0.55,
    defenseMod: 1.1,
    description:
      "A water obstacle. Attackers forced to cross under fire suffer a severe attack penalty; defenders anchored on the far bank get a modest bonus.",
  },
  forest: {
    label: "Forest",
    color: "#3f7d43",
    attackMod: 0.85,
    defenseMod: 1.3,
    description:
      "Dense cover. Favors the defender with concealment and ambush potential; attackers advance more cautiously and lose some momentum.",
  },
};

export const TERRAIN_ORDER: TerrainType[] = ["plains", "mountain", "river", "forest"];

export const TILE_SIZE = 48;

export const DEFAULT_ROWS = 10;
export const DEFAULT_COLS = 14;

export function genId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function buildDefaultTerrain(rows: number, cols: number): TerrainType[][] {
  const grid: TerrainType[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => "plains" as TerrainType)
  );

  // A mountain range along the top-right
  for (let r = 0; r < 3; r++) {
    for (let c = cols - 5; c < cols; c++) {
      if (r + (cols - c) <= 5 && grid[r]?.[c] !== undefined) grid[r][c] = "mountain";
    }
  }

  // A river snaking diagonally through the middle
  for (let c = 0; c < cols; c++) {
    const r = Math.round(rows / 2 + Math.sin(c / 2.2) * 1.6);
    if (r >= 0 && r < rows) grid[r][c] = "river";
    if (r + 1 >= 0 && r + 1 < rows && c % 3 === 0) grid[r + 1][c] = "river";
  }

  // Forest patches bottom-left
  for (let r = rows - 4; r < rows; r++) {
    for (let c = 0; c < 5; c++) {
      if (r >= 0 && (r + c) % 2 === 0) grid[r][c] = "forest";
    }
  }

  return grid;
}

export function createDefaultMap(): MapConfig {
  return {
    id: genId(),
    name: "Default Sandbox Map",
    rows: DEFAULT_ROWS,
    cols: DEFAULT_COLS,
    terrain: buildDefaultTerrain(DEFAULT_ROWS, DEFAULT_COLS),
    labels: [
      { id: genId(), row: 1, col: DEFAULT_COLS - 3, text: "Northern Pass" },
      { id: genId(), row: DEFAULT_ROWS - 2, col: 2, text: "Old Wood" },
    ],
    forces: [
      { id: genId(), name: "1st Armor", side: "player", row: DEFAULT_ROWS - 1, col: 0, strength: 40 },
      { id: genId(), name: "2nd Infantry", side: "player", row: DEFAULT_ROWS - 1, col: 1, strength: 30 },
      { id: genId(), name: "Garrison Alpha", side: "ai", row: 2, col: DEFAULT_COLS - 2, strength: 35 },
      { id: genId(), name: "Reserve Corps", side: "ai", row: 5, col: DEFAULT_COLS - 4, strength: 25 },
    ],
    updatedAt: Date.now(),
  };
}
