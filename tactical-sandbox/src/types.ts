export type TerrainType = "plains" | "mountain" | "river" | "forest";

export type Side = "player" | "ai";

export interface TileCoord {
  row: number;
  col: number;
}

export interface Force {
  id: string;
  name: string;
  side: Side;
  row: number;
  col: number;
  strength: number; // 1-100 abstract combat power
}

export interface RegionLabel {
  id: string;
  row: number;
  col: number;
  text: string;
}

export interface MapConfig {
  id: string;
  name: string;
  rows: number;
  cols: number;
  terrain: TerrainType[][]; // [row][col]
  labels: RegionLabel[];
  forces: Force[];
  updatedAt: number;
}

export type PlanLineType = "attack" | "defense";

export interface PlanLine {
  id: string;
  type: PlanLineType;
  label: string;
  points: TileCoord[]; // ordered waypoints, at least 2
  strength: number; // abstract combat power committed to this axis / line
}

export interface BattlePlan {
  id: string;
  name: string;
  mapId: string;
  arrows: PlanLine[];
  defenseLines: PlanLine[];
  createdAt: number;
  updatedAt: number;
}

export interface ArrowSimResult {
  arrowId: string;
  label: string;
  path: TileCoord[];
  terrainCrossed: TerrainType[];
  attackTerrainMultiplier: number;
  defenseTerrainMultiplier: number;
  effectiveAttack: number;
  effectiveDefense: number;
  ratio: number;
  successProbability: number;
  outcome: "breakthrough" | "costly stalemate" | "repelled";
  attackerCasualtyPct: number;
  defenderCasualtyPct: number;
  narrative: string;
  defenderId: string | null;
  sharedFocusCount: number;
}

export interface SimResult {
  id: string;
  planId: string;
  planName: string;
  mapId: string;
  timestamp: number;
  arrowResults: ArrowSimResult[];
  overallOutcome: "Player Victory" | "Player Defeated" | "Inconclusive";
  overallSuccessRate: number;
  summary: string;
}

export type EditorMode =
  | "view"
  | "paint-terrain"
  | "draw-attack"
  | "draw-defense"
  | "place-player-force"
  | "place-ai-force"
  | "add-label"
  | "erase";
