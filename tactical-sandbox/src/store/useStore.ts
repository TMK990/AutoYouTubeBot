import { create } from "zustand";
import { persist } from "zustand/middleware";
import { createDefaultMap, genId, TERRAIN_ORDER } from "../constants";
import { simulateBattle } from "../lib/simulate";
import type {
  BattlePlan,
  EditorMode,
  Force,
  MapConfig,
  PlanLineType,
  Side,
  SimResult,
  TerrainType,
  TileCoord,
} from "../types";

function blankPlan(mapId: string, name = "Untitled Plan"): BattlePlan {
  return {
    id: genId(),
    name,
    mapId,
    arrows: [],
    defenseLines: [],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

interface PlacementDraft {
  name: string;
  strength: number;
}

interface DrawDraft {
  label: string;
  strength: number;
}

interface StoreState {
  maps: MapConfig[];
  currentMap: MapConfig;
  plans: BattlePlan[];
  currentPlan: BattlePlan;
  simHistory: SimResult[];
  mode: EditorMode;
  selectedTerrain: TerrainType;
  placementDraft: PlacementDraft;
  drawDraft: DrawDraft;
  lastSimResult: SimResult | null;

  setMode: (mode: EditorMode) => void;
  setSelectedTerrain: (t: TerrainType) => void;
  cycleSelectedTerrain: () => void;
  setPlacementDraft: (partial: Partial<PlacementDraft>) => void;
  setDrawDraft: (partial: Partial<DrawDraft>) => void;

  paintTile: (row: number, col: number) => void;
  addLabel: (row: number, col: number, text: string) => void;
  updateLabel: (id: string, text: string) => void;
  removeLabel: (id: string) => void;

  placeForce: (row: number, col: number, side: Side) => void;
  updateForce: (id: string, updates: Partial<Force>) => void;
  moveForce: (id: string, row: number, col: number) => void;
  removeForce: (id: string) => void;

  resizeMap: (rows: number, cols: number) => void;
  renameCurrentMap: (name: string) => void;
  saveCurrentMapAs: (name: string) => void;
  loadMap: (id: string) => void;
  newBlankMap: () => void;
  deleteSavedMap: (id: string) => void;

  addLine: (type: PlanLineType, points: TileCoord[], strength: number, label: string) => void;
  updateLine: (id: string, type: PlanLineType, updates: Partial<{ label: string; strength: number }>) => void;
  removeLine: (id: string, type: PlanLineType) => void;
  renameCurrentPlan: (name: string) => void;
  newPlan: (name?: string) => void;
  savePlan: () => void;
  loadPlan: (id: string) => void;
  deletePlan: (id: string) => void;

  runSimulation: () => SimResult;
  clearHistory: () => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => {
      const defaultMap = createDefaultMap();
      return {
        maps: [defaultMap],
        currentMap: defaultMap,
        plans: [],
        currentPlan: blankPlan(defaultMap.id),
        simHistory: [],
        mode: "view",
        selectedTerrain: "plains",
        placementDraft: { name: "New Force", strength: 25 },
        drawDraft: { label: "Axis 1", strength: 30 },
        lastSimResult: null,

        setMode: (mode) => set({ mode }),
        setSelectedTerrain: (t) => set({ selectedTerrain: t }),
        cycleSelectedTerrain: () =>
          set((s) => {
            const idx = TERRAIN_ORDER.indexOf(s.selectedTerrain);
            return { selectedTerrain: TERRAIN_ORDER[(idx + 1) % TERRAIN_ORDER.length] };
          }),
        setPlacementDraft: (partial) =>
          set((s) => ({ placementDraft: { ...s.placementDraft, ...partial } })),
        setDrawDraft: (partial) =>
          set((s) => ({ drawDraft: { ...s.drawDraft, ...partial } })),

        paintTile: (row, col) =>
          set((s) => {
            const terrain = s.currentMap.terrain.map((r) => r.slice());
            if (terrain[row]?.[col] !== undefined) terrain[row][col] = s.selectedTerrain;
            return { currentMap: { ...s.currentMap, terrain, updatedAt: Date.now() } };
          }),

        addLabel: (row, col, text) =>
          set((s) => ({
            currentMap: {
              ...s.currentMap,
              labels: [...s.currentMap.labels, { id: genId(), row, col, text }],
              updatedAt: Date.now(),
            },
          })),
        updateLabel: (id, text) =>
          set((s) => ({
            currentMap: {
              ...s.currentMap,
              labels: s.currentMap.labels.map((l) => (l.id === id ? { ...l, text } : l)),
              updatedAt: Date.now(),
            },
          })),
        removeLabel: (id) =>
          set((s) => ({
            currentMap: {
              ...s.currentMap,
              labels: s.currentMap.labels.filter((l) => l.id !== id),
              updatedAt: Date.now(),
            },
          })),

        placeForce: (row, col, side) =>
          set((s) => {
            const draft = s.placementDraft;
            const force: Force = {
              id: genId(),
              name: draft.name || (side === "player" ? "Player Force" : "AI Force"),
              side,
              row,
              col,
              strength: draft.strength,
            };
            return {
              currentMap: {
                ...s.currentMap,
                forces: [...s.currentMap.forces, force],
                updatedAt: Date.now(),
              },
            };
          }),
        updateForce: (id, updates) =>
          set((s) => ({
            currentMap: {
              ...s.currentMap,
              forces: s.currentMap.forces.map((f) => (f.id === id ? { ...f, ...updates } : f)),
              updatedAt: Date.now(),
            },
          })),
        moveForce: (id, row, col) =>
          set((s) => ({
            currentMap: {
              ...s.currentMap,
              forces: s.currentMap.forces.map((f) => (f.id === id ? { ...f, row, col } : f)),
              updatedAt: Date.now(),
            },
          })),
        removeForce: (id) =>
          set((s) => ({
            currentMap: {
              ...s.currentMap,
              forces: s.currentMap.forces.filter((f) => f.id !== id),
              updatedAt: Date.now(),
            },
          })),

        resizeMap: (rows, cols) =>
          set((s) => {
            const terrain: TerrainType[][] = Array.from({ length: rows }, (_, r) =>
              Array.from({ length: cols }, (_, c) => s.currentMap.terrain[r]?.[c] ?? "plains")
            );
            const labels = s.currentMap.labels.filter((l) => l.row < rows && l.col < cols);
            const forces = s.currentMap.forces.filter((f) => f.row < rows && f.col < cols);
            return {
              currentMap: { ...s.currentMap, rows, cols, terrain, labels, forces, updatedAt: Date.now() },
            };
          }),
        renameCurrentMap: (name) =>
          set((s) => ({ currentMap: { ...s.currentMap, name, updatedAt: Date.now() } })),

        saveCurrentMapAs: (name) =>
          set((s) => {
            const saved: MapConfig = {
              ...s.currentMap,
              id: genId(),
              name,
              updatedAt: Date.now(),
            };
            return { maps: [...s.maps, saved], currentMap: saved };
          }),
        loadMap: (id) =>
          set((s) => {
            const found = s.maps.find((m) => m.id === id);
            if (!found) return {};
            return { currentMap: JSON.parse(JSON.stringify(found)) };
          }),
        newBlankMap: () =>
          set((s) => {
            const fresh = createDefaultMap();
            fresh.name = "New Map";
            fresh.terrain = fresh.terrain.map((row) => row.map(() => "plains" as TerrainType));
            fresh.labels = [];
            fresh.forces = [];
            return { maps: [...s.maps, fresh], currentMap: fresh };
          }),
        deleteSavedMap: (id) =>
          set((s) => ({ maps: s.maps.filter((m) => m.id !== id) })),

        addLine: (type, points, strength, label) =>
          set((s) => {
            const line = { id: genId(), type, points, strength, label };
            const key = type === "attack" ? "arrows" : "defenseLines";
            return {
              currentPlan: {
                ...s.currentPlan,
                [key]: [...s.currentPlan[key], line],
                updatedAt: Date.now(),
              },
            };
          }),
        updateLine: (id, type, updates) =>
          set((s) => {
            const key = type === "attack" ? "arrows" : "defenseLines";
            return {
              currentPlan: {
                ...s.currentPlan,
                [key]: s.currentPlan[key].map((l) => (l.id === id ? { ...l, ...updates } : l)),
                updatedAt: Date.now(),
              },
            };
          }),
        removeLine: (id, type) =>
          set((s) => {
            const key = type === "attack" ? "arrows" : "defenseLines";
            return {
              currentPlan: {
                ...s.currentPlan,
                [key]: s.currentPlan[key].filter((l) => l.id !== id),
                updatedAt: Date.now(),
              },
            };
          }),
        renameCurrentPlan: (name) =>
          set((s) => ({ currentPlan: { ...s.currentPlan, name, updatedAt: Date.now() } })),

        newPlan: (name) =>
          set((s) => ({ currentPlan: blankPlan(s.currentMap.id, name ?? "Untitled Plan") })),
        savePlan: () =>
          set((s) => {
            const plan = { ...s.currentPlan, updatedAt: Date.now() };
            const exists = s.plans.some((p) => p.id === plan.id);
            const plans = exists
              ? s.plans.map((p) => (p.id === plan.id ? plan : p))
              : [...s.plans, plan];
            return { plans, currentPlan: plan };
          }),
        loadPlan: (id) =>
          set((s) => {
            const found = s.plans.find((p) => p.id === id);
            if (!found) return {};
            return { currentPlan: JSON.parse(JSON.stringify(found)) };
          }),
        deletePlan: (id) =>
          set((s) => ({ plans: s.plans.filter((p) => p.id !== id) })),

        runSimulation: () => {
          const s = get();
          const result = simulateBattle(s.currentPlan, s.currentMap);
          set((prev) => ({
            simHistory: [result, ...prev.simHistory].slice(0, 50),
            lastSimResult: result,
          }));
          return result;
        },
        clearHistory: () => set({ simHistory: [] }),
      };
    },
    {
      name: "tactical-sandbox-store-v1",
    }
  )
);
