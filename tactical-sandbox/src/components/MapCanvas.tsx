import { useRef, useState } from "react";
import { useStore } from "../store/useStore";
import { TERRAIN_INFO, TILE_SIZE } from "../constants";
import { clampCoord } from "../lib/grid";
import type { PlanLine, TerrainType, TileCoord } from "../types";

/**
 * Drags are tracked via window-level mousemove/mouseup listeners once started,
 * rather than the SVG root's own handlers. The pointer commonly ends up over a
 * nested <text> or <circle> (labels, forces) mid-drag, and relying on the SVG
 * root to receive the "up" event there is not reliable across browsers.
 */
function beginWindowDrag(onMove: (e: MouseEvent) => void, onUp: (e: MouseEvent) => void) {
  function move(e: MouseEvent) {
    onMove(e);
  }
  function up(e: MouseEvent) {
    window.removeEventListener("mousemove", move);
    window.removeEventListener("mouseup", up);
    onUp(e);
  }
  window.addEventListener("mousemove", move);
  window.addEventListener("mouseup", up);
}

const PLAYER_COLOR = "#3b82f6";
const AI_COLOR = "#ef4444";

const TERRAIN_SYMBOL: Record<TerrainType, string> = {
  plains: "",
  mountain: "▲",
  river: "≈",
  forest: "♣",
};

function pointsToAttr(points: TileCoord[]): string {
  return points
    .map((p) => `${p.col * TILE_SIZE + TILE_SIZE / 2},${p.row * TILE_SIZE + TILE_SIZE / 2}`)
    .join(" ");
}

export default function MapCanvas() {
  const currentMap = useStore((s) => s.currentMap);
  const currentPlan = useStore((s) => s.currentPlan);
  const mode = useStore((s) => s.mode);
  const paintTile = useStore((s) => s.paintTile);
  const addLine = useStore((s) => s.addLine);
  const removeLine = useStore((s) => s.removeLine);
  const placeForce = useStore((s) => s.placeForce);
  const moveForce = useStore((s) => s.moveForce);
  const removeForce = useStore((s) => s.removeForce);
  const addLabel = useStore((s) => s.addLabel);
  const removeLabel = useStore((s) => s.removeLabel);

  const svgRef = useRef<SVGSVGElement>(null);
  const [drawStart, setDrawStart] = useState<TileCoord | null>(null);
  const [drawEnd, setDrawEnd] = useState<TileCoord | null>(null);
  const [draggingForceId, setDraggingForceId] = useState<string | null>(null);
  const [dragPreview, setDragPreview] = useState<TileCoord | null>(null);

  const { rows, cols } = currentMap;
  const width = cols * TILE_SIZE;
  const height = rows * TILE_SIZE;

  function eventToTile(e: { clientX: number; clientY: number }): TileCoord {
    const svg = svgRef.current;
    if (!svg) return { row: 0, col: 0 };
    const rect = svg.getBoundingClientRect();
    const scaleX = width / rect.width;
    const scaleY = height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    return {
      col: clampCoord(Math.floor(x / TILE_SIZE), cols),
      row: clampCoord(Math.floor(y / TILE_SIZE), rows),
    };
  }

  function handleMouseDown(e: React.MouseEvent) {
    const tile = eventToTile(e);
    if (mode === "paint-terrain") {
      paintTile(tile.row, tile.col);
      beginWindowDrag(
        (moveEvt) => {
          const t = eventToTile(moveEvt);
          paintTile(t.row, t.col);
        },
        () => {}
      );
    } else if (mode === "draw-attack" || mode === "draw-defense") {
      setDrawStart(tile);
      setDrawEnd(tile);
      const lineType = mode === "draw-attack" ? "attack" : "defense";
      beginWindowDrag(
        (moveEvt) => setDrawEnd(eventToTile(moveEvt)),
        (upEvt) => {
          const endTile = eventToTile(upEvt);
          if (endTile.row !== tile.row || endTile.col !== tile.col) {
            const draft = useStore.getState().drawDraft;
            addLine(lineType, [tile, endTile], draft.strength, draft.label);
          }
          setDrawStart(null);
          setDrawEnd(null);
        }
      );
    } else if (mode === "place-player-force") {
      placeForce(tile.row, tile.col, "player");
    } else if (mode === "place-ai-force") {
      placeForce(tile.row, tile.col, "ai");
    } else if (mode === "add-label") {
      const text = window.prompt("Label text for this location (e.g. a region or landmark name):");
      if (text && text.trim()) addLabel(tile.row, tile.col, text.trim());
    }
  }

  function handleForceMouseDown(e: React.MouseEvent, forceId: string, start: TileCoord) {
    // Only intercept the click in the modes we actually handle here (drag-to-move,
    // click-to-delete). In every other mode, let it bubble so the root handler can
    // still start drawing/painting/placement even when the click lands on a force icon.
    if (mode !== "view" && mode !== "erase") return;
    e.stopPropagation();
    if (mode === "erase") {
      removeForce(forceId);
      return;
    }
    setDraggingForceId(forceId);
    setDragPreview(start);
    beginWindowDrag(
      (moveEvt) => setDragPreview(eventToTile(moveEvt)),
      (upEvt) => {
        const endTile = eventToTile(upEvt);
        moveForce(forceId, endTile.row, endTile.col);
        setDraggingForceId(null);
        setDragPreview(null);
      }
    );
  }

  const cursorClass =
    mode === "view"
      ? "cursor-default"
      : mode === "erase"
      ? "cursor-not-allowed"
      : mode === "place-player-force" || mode === "place-ai-force" || mode === "add-label"
      ? "cursor-copy"
      : "cursor-crosshair";

  function renderLine(line: PlanLine, isAttack: boolean) {
    const stroke = isAttack ? PLAYER_COLOR : AI_COLOR;
    const pts = pointsToAttr(line.points);
    return (
      <g key={line.id}>
        <polyline
          points={pts}
          fill="none"
          stroke="transparent"
          strokeWidth={18}
          className={mode === "erase" ? "cursor-not-allowed" : "cursor-pointer"}
          onMouseDown={(e) => {
            if (mode !== "erase") return;
            e.stopPropagation();
            removeLine(line.id, isAttack ? "attack" : "defense");
          }}
        >
          <title>
            {line.label} — strength {line.strength}
            {mode === "erase" ? " (click to delete)" : ""}
          </title>
        </polyline>
        <polyline
          points={pts}
          fill="none"
          stroke={stroke}
          strokeWidth={isAttack ? 4 : 5}
          strokeDasharray={isAttack ? undefined : "10 6"}
          strokeLinecap="round"
          strokeLinejoin="round"
          markerEnd={isAttack ? "url(#arrowhead)" : undefined}
          opacity={0.9}
          pointerEvents="none"
        />
        <text
          x={line.points[0].col * TILE_SIZE + TILE_SIZE / 2}
          y={line.points[0].row * TILE_SIZE + TILE_SIZE / 2 - 8}
          fontSize={11}
          fill={stroke}
          textAnchor="middle"
          pointerEvents="none"
          className="font-semibold drop-shadow"
        >
          {line.label} ({line.strength})
        </text>
      </g>
    );
  }

  return (
    <div className="w-full h-full overflow-auto rounded-lg border border-slate-800 bg-slate-900">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${width} ${height}`}
        width="100%"
        style={{ maxWidth: width, display: "block", userSelect: "none", WebkitUserSelect: "none" }}
        className={`select-none ${cursorClass}`}
        onMouseDown={handleMouseDown}
      >
        <defs>
          <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="7" refY="5" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill={PLAYER_COLOR} />
          </marker>
        </defs>

        {/* Terrain */}
        {currentMap.terrain.map((rowArr, r) =>
          rowArr.map((terrain, c) => (
            <g key={`${r}-${c}`}>
              <rect
                x={c * TILE_SIZE}
                y={r * TILE_SIZE}
                width={TILE_SIZE}
                height={TILE_SIZE}
                fill={TERRAIN_INFO[terrain].color}
                stroke="#00000022"
                strokeWidth={1}
              />
              {TERRAIN_SYMBOL[terrain] && (
                <text
                  x={c * TILE_SIZE + TILE_SIZE / 2}
                  y={r * TILE_SIZE + TILE_SIZE / 2 + 5}
                  fontSize={16}
                  textAnchor="middle"
                  fill="#00000055"
                  pointerEvents="none"
                >
                  {TERRAIN_SYMBOL[terrain]}
                </text>
              )}
            </g>
          ))
        )}

        {/* Region labels */}
        {currentMap.labels.map((label) => (
          <g
            key={label.id}
            className={mode === "erase" ? "cursor-not-allowed" : "cursor-default"}
            onMouseDown={(e) => {
              if (mode !== "erase") return;
              e.stopPropagation();
              removeLabel(label.id);
            }}
          >
            <circle
              cx={label.col * TILE_SIZE + TILE_SIZE / 2}
              cy={label.row * TILE_SIZE + TILE_SIZE / 2}
              r={3}
              fill="#fef08a"
            />
            <text
              x={label.col * TILE_SIZE + TILE_SIZE / 2}
              y={label.row * TILE_SIZE + TILE_SIZE / 2 - 10}
              fontSize={11}
              textAnchor="middle"
              fill="#fef08a"
              className="font-medium"
              style={{ paintOrder: "stroke", stroke: "#000", strokeWidth: 3 }}
            >
              {label.text}
            </text>
          </g>
        ))}

        {/* Defense lines */}
        {currentPlan.defenseLines.map((line) => renderLine(line, false))}
        {/* Attack arrows */}
        {currentPlan.arrows.map((line) => renderLine(line, true))}

        {/* Live preview while drawing */}
        {drawStart && drawEnd && (
          <polyline
            points={pointsToAttr([drawStart, drawEnd])}
            fill="none"
            stroke={mode === "draw-attack" ? PLAYER_COLOR : AI_COLOR}
            strokeWidth={3}
            strokeDasharray="6 4"
            opacity={0.7}
            pointerEvents="none"
          />
        )}

        {/* Forces */}
        {currentMap.forces.map((force) => {
          const dragging = draggingForceId === force.id;
          const pos = dragging && dragPreview ? dragPreview : force;
          const color = force.side === "player" ? PLAYER_COLOR : AI_COLOR;
          return (
            <g
              key={force.id}
              transform={`translate(${pos.col * TILE_SIZE + TILE_SIZE / 2}, ${
                pos.row * TILE_SIZE + TILE_SIZE / 2
              })`}
              className={mode === "erase" ? "cursor-not-allowed" : "cursor-grab"}
              opacity={dragging ? 0.6 : 1}
              onMouseDown={(e) => handleForceMouseDown(e, force.id, { row: force.row, col: force.col })}
            >
              <circle r={14} fill={color} stroke="#0f172a" strokeWidth={2} />
              <text
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={10}
                fontWeight={700}
                fill="white"
              >
                {force.strength}
              </text>
              <text
                y={22}
                textAnchor="middle"
                fontSize={10}
                fill="white"
                style={{ paintOrder: "stroke", stroke: "#000", strokeWidth: 3 }}
              >
                {force.name}
              </text>
              <title>
                {force.name} ({force.side}) — strength {force.strength}
                {mode === "erase" ? " — click to delete" : mode === "view" ? " — drag to reposition" : ""}
              </title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
