import type { TileCoord } from "../types";

/**
 * Walks every waypoint segment of a multi-point path and returns the full
 * ordered list of tiles crossed (inclusive of endpoints), using a Bresenham
 * line so diagonal/long moves still pass through every intermediate tile.
 */
export function walkPath(points: TileCoord[]): TileCoord[] {
  if (points.length === 0) return [];
  if (points.length === 1) return [points[0]];

  const tiles: TileCoord[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const segment = walkSegment(points[i], points[i + 1]);
    // avoid duplicating the shared vertex between segments
    const startIdx = i === 0 ? 0 : 1;
    tiles.push(...segment.slice(startIdx));
  }
  return tiles;
}

function walkSegment(a: TileCoord, b: TileCoord): TileCoord[] {
  const tiles: TileCoord[] = [];
  let x0 = a.col;
  let y0 = a.row;
  const x1 = b.col;
  const y1 = b.row;

  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;

  // guard against runaway loops
  const maxSteps = (Math.abs(x1 - x0) + Math.abs(y1 - y0)) * 2 + 4;
  let steps = 0;

  while (steps++ < maxSteps) {
    tiles.push({ row: y0, col: x0 });
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y0 += sy;
    }
  }
  return tiles;
}

export function clampCoord(value: number, max: number): number {
  return Math.max(0, Math.min(max - 1, value));
}

export function tileDistance(a: TileCoord, b: TileCoord): number {
  return Math.max(Math.abs(a.row - b.row), Math.abs(a.col - b.col));
}
