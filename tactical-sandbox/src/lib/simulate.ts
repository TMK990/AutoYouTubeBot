import { TERRAIN_INFO, genId } from "../constants";
import { tileDistance, walkPath } from "./grid";
import type {
  ArrowSimResult,
  BattlePlan,
  Force,
  MapConfig,
  SimResult,
  TerrainType,
} from "../types";

const DEFENSE_ENGAGEMENT_RADIUS = 1; // tiles from the arrow's endpoint that count as "defended"
const DEFENSE_LINE_BONUS = 1.2; // multiplier when a defense line covers the target tile
const FOCUS_FIRE_DAMPING = 0.5; // exponent for splitting a defender's strength across multiple attackers

function terrainAt(map: MapConfig, row: number, col: number): TerrainType {
  return map.terrain[row]?.[col] ?? "plains";
}

function geometricMean(values: number[]): number {
  if (values.length === 0) return 1;
  const product = values.reduce((acc, v) => acc * v, 1);
  return Math.pow(product, 1 / values.length);
}

function findNearestDefender(map: MapConfig, target: { row: number; col: number }): Force | null {
  let best: Force | null = null;
  let bestDist = Infinity;
  for (const force of map.forces) {
    if (force.side !== "ai") continue;
    const dist = tileDistance(force, target);
    if (dist <= DEFENSE_ENGAGEMENT_RADIUS && dist < bestDist) {
      best = force;
      bestDist = dist;
    }
  }
  return best;
}

function defenseLineCoversTile(
  plan: BattlePlan,
  target: { row: number; col: number }
): boolean {
  return plan.defenseLines.some((line) => {
    const path = walkPath(line.points);
    return path.some((t) => tileDistance(t, target) <= DEFENSE_ENGAGEMENT_RADIUS);
  });
}

function outcomeFromProbability(p: number): ArrowSimResult["outcome"] {
  if (p >= 0.55) return "breakthrough";
  if (p >= 0.35) return "costly stalemate";
  return "repelled";
}

export function simulateBattle(plan: BattlePlan, map: MapConfig): SimResult {
  // First pass: resolve path, terrain, and nearest defender for every arrow.
  const prelim = plan.arrows.map((arrow) => {
    const path = walkPath(arrow.points);
    const terrainCrossed = path.map((t) => terrainAt(map, t.row, t.col));
    const attackTerrainMultiplier = geometricMean(
      terrainCrossed.map((t) => TERRAIN_INFO[t].attackMod)
    );
    const target = path[path.length - 1];
    const defender = findNearestDefender(map, target);
    const defenderTerrain = defender
      ? terrainAt(map, defender.row, defender.col)
      : terrainAt(map, target.row, target.col);
    const defenseTerrainMultiplier = TERRAIN_INFO[defenderTerrain].defenseMod;
    const hasDefenseLine = defenseLineCoversTile(plan, target);

    return {
      arrow,
      path,
      terrainCrossed,
      attackTerrainMultiplier,
      defenseTerrainMultiplier,
      defenderTerrain,
      defender,
      hasDefenseLine,
      target,
    };
  });

  // Group by defender so simultaneous attacks on the same force split its strength.
  const focusCounts = new Map<string, number>();
  for (const p of prelim) {
    const key = p.defender?.id ?? `tile-${p.target.row}-${p.target.col}`;
    focusCounts.set(key, (focusCounts.get(key) ?? 0) + 1);
  }

  const arrowResults: ArrowSimResult[] = prelim.map((p) => {
    const key = p.defender?.id ?? `tile-${p.target.row}-${p.target.col}`;
    const sharedFocusCount = focusCounts.get(key) ?? 1;
    const baseDefenseStrength = p.defender?.strength ?? 15; // undefended tiles still have nominal resistance

    const splitFactor = Math.pow(sharedFocusCount, FOCUS_FIRE_DAMPING);
    const effectiveDefense =
      (baseDefenseStrength / splitFactor) *
      p.defenseTerrainMultiplier *
      (p.hasDefenseLine ? DEFENSE_LINE_BONUS : 1);

    const effectiveAttack = p.arrow.strength * p.attackTerrainMultiplier;

    const fogOfWar = 1 + (Math.random() * 0.2 - 0.1); // +/-10%
    const ratio = (effectiveAttack / Math.max(effectiveDefense, 1)) * fogOfWar;
    const successProbability = Math.min(0.97, Math.max(0.03, ratio / (ratio + 1)));
    const outcome = outcomeFromProbability(successProbability);

    const attackerCasualtyPct = Math.min(0.95, Math.max(0.05, 1 / (ratio + 0.3) - 0.15));
    const defenderCasualtyPct = Math.min(0.95, Math.max(0.05, (ratio / (ratio + 1)) * 0.85));

    const terrainNote = summarizeTerrain(p.terrainCrossed);
    const narrative = `${p.arrow.label || "Axis"} (strength ${p.arrow.strength}) advances ${
      p.path.length
    } tiles through ${terrainNote}. Attack terrain multiplier x${p.attackTerrainMultiplier.toFixed(
      2
    )} vs. defender "${p.defender?.name ?? "unassigned garrison"}" (strength ${baseDefenseStrength}${
      sharedFocusCount > 1 ? `, split across ${sharedFocusCount} converging attacks` : ""
    }) on ${TERRAIN_INFO[p.defenderTerrain].label}${
      p.hasDefenseLine ? " behind a fortified defense line" : ""
    }. Combat ratio ${ratio.toFixed(2)}:1 -> ${outcome} (${Math.round(successProbability * 100)}% success chance).`;

    return {
      arrowId: p.arrow.id,
      label: p.arrow.label || "Unnamed Axis",
      path: p.path,
      terrainCrossed: p.terrainCrossed,
      attackTerrainMultiplier: p.attackTerrainMultiplier,
      defenseTerrainMultiplier: p.defenseTerrainMultiplier,
      effectiveAttack,
      effectiveDefense,
      ratio,
      successProbability,
      outcome,
      attackerCasualtyPct,
      defenderCasualtyPct,
      narrative,
      defenderId: p.defender?.id ?? null,
      sharedFocusCount,
    };
  });

  const overallSuccessRate =
    arrowResults.length === 0
      ? 0
      : arrowResults.reduce((acc, r) => acc + r.successProbability * r.effectiveAttack, 0) /
        Math.max(
          1,
          arrowResults.reduce((acc, r) => acc + r.effectiveAttack, 0)
        );

  const breakthroughs = arrowResults.filter((r) => r.outcome === "breakthrough").length;
  const repelled = arrowResults.filter((r) => r.outcome === "repelled").length;

  let overallOutcome: SimResult["overallOutcome"] = "Inconclusive";
  if (arrowResults.length > 0) {
    if (breakthroughs > repelled && overallSuccessRate >= 0.5) overallOutcome = "Player Victory";
    else if (repelled > breakthroughs && overallSuccessRate < 0.4) overallOutcome = "Player Defeated";
  }

  const summary =
    arrowResults.length === 0
      ? "No attack arrows were drawn — nothing to simulate."
      : `${arrowResults.length} axis${arrowResults.length > 1 ? "es" : ""} of advance engaged. ` +
        `${breakthroughs} breakthrough(s), ${repelled} repelled, overall success rate ${Math.round(
          overallSuccessRate * 100
        )}%. Result: ${overallOutcome}.`;

  return {
    id: genId(),
    planId: plan.id,
    planName: plan.name,
    mapId: map.id,
    timestamp: Date.now(),
    arrowResults,
    overallOutcome,
    overallSuccessRate,
    summary,
  };
}

function summarizeTerrain(terrainCrossed: TerrainType[]): string {
  const counts = new Map<TerrainType, number>();
  for (const t of terrainCrossed) counts.set(t, (counts.get(t) ?? 0) + 1);
  return Array.from(counts.entries())
    .map(([t, n]) => `${n} ${TERRAIN_INFO[t].label.toLowerCase()}`)
    .join(", ");
}
