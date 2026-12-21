"use client";

import { useId } from "react";
import { DiagramViewport, fitText } from "./DiagramViewport";

import type { Highlight, HighlightColor } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";

export interface MatrixArrow {
  from: [number, number];
  to: [number, number];
  color?: HighlightColor;
  label?: string;
  dashed?: boolean;
}

export interface DPChoice {
  label: string;
  value: string | number;
  status: "chosen" | "skipped" | "blocked" | "added";
  detail?: string;
}

interface MatrixVisualizerProps {
  grid: (string | number)[][];
  highlights?: Highlight[];
  title?: string;
  arrows?: MatrixArrow[];
  rowLabels?: string[];
  colLabels?: string[];
  formula?: string;
  hasChoices?: boolean;
  highlightTarget?: string;
  /** "r,c" keys in first-visit order */
  trail?: string[];
}

/**
 * Responsive SVG Matrix / Grid visualizer:
 * - Uses compact cells and follows the active cell on oversized boards
 * - Shows row/col indices or custom axis labels (e.g. string characters)
 * - Supports directional SVG dependency arrows (solid for chosen/added, dashed for skipped)
 * - Never overflows or underflows the panel
 */
export function MatrixVisualizer({
  grid,
  highlights = [],
  title = "Grid / Matrix",
  arrows = [],
  rowLabels,
  colLabels,
  formula,
  hasChoices = false,
  highlightTarget = "cell",
  trail = [],
}: MatrixVisualizerProps) {
  const markerIdPrefix = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (!grid || grid.length === 0 || grid[0].length === 0) {
    return (
      <div className="flex h-12 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-xs text-[var(--text-muted)]">
        Empty matrix
      </div>
    );
  }

  const rows = grid.length;
  const cols = Math.max(...grid.map((r) => r.length));
  const dense = rows >= 7 || cols >= 10;
  const cell = dense ? Math.max(20, Math.min(26, Math.floor(198 / rows) - 2)) : 30;
  const gap = dense ? 2 : 5;
  const padL = rowLabels ? 30 : 22;
  const padT = 21;
  const padR = 5;
  const padB = 5;
  const totalW = padL + cols * cell + Math.max(0, cols - 1) * gap + padR;
  const totalH = padT + rows * cell + Math.max(0, rows - 1) * gap + padB;

  const hlMap = new Map<string, Highlight>();
  let activeRow = -1;
  let activeCol = -1;
  for (const h of highlights) {
    if (h.target === highlightTarget) {
      const k = String(h.key);
      hlMap.set(k, h);
      const parts = k.split(",");
      if (parts.length === 2 && (h.color === "blue" || h.color === "orange" || h.color === "green")) {
        activeRow = Number(parts[0]);
        activeCol = Number(parts[1]);
      }
    }
  }

  const centerOf = (r: number, c: number) => ({
    x: padL + c * (cell + gap) + cell / 2,
    y: padT + r * (cell + gap) + cell / 2,
  });

  const colorList: HighlightColor[] = ["blue", "green", "red", "yellow", "purple", "orange", "grey"];

  return (
    <div className="flex min-w-0 w-full flex-col rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
      <div className="mb-1.5 flex shrink-0 flex-wrap items-center justify-between gap-1.5 px-1 text-[11px] text-[var(--text-secondary)]">
        <span className="font-mono font-medium">{title}</span>
        <div className="flex flex-wrap items-center gap-1.5">
          {formula && (
            <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[var(--accent)]">
              {formula}
            </span>
          )}
          <span className="font-mono tabular-nums text-[var(--text-muted)]">
            {rows} × {cols}
            {activeRow >= 0 && activeCol >= 0 ? ` · (${activeRow},${activeCol})` : ""}
          </span>
        </div>
      </div>

      <DiagramViewport focus={activeRow + "," + activeCol}>
        <svg
          width={totalW}
          height={totalH}
          viewBox={`0 0 ${totalW} ${totalH}`}
          preserveAspectRatio="xMidYMid meet"
          className="mx-auto block max-w-none"
          role="img"
          aria-label={`${title} (${rows} by ${cols})`}
        >
          <defs>
            {colorList.map((col) => {
              const stroke = getHighlightColorVar(col).stroke;
              return (
                <marker
                  key={col}
                  id={`${markerIdPrefix}-${col}`}
                  markerWidth="6"
                  markerHeight="6"
                  refX="5"
                  refY="3"
                  orient="auto"
                >
                  <polygon points="0 0, 6 3, 0 6" fill={stroke} />
                </marker>
              );
            })}
          </defs>

          {/* Active column guide */}
          {activeCol >= 0 && activeCol < cols && (
            <rect
              x={padL + activeCol * (cell + gap) - 2}
              y={padT - 2}
              width={cell + 4}
              height={rows * (cell + gap) - gap + 4}
              rx={4}
              fill="var(--accent-soft)"
              opacity={0.45}
            />
          )}

          {/* Active row guide */}
          {activeRow >= 0 && activeRow < rows && (
            <rect
              x={padL - 2}
              y={padT + activeRow * (cell + gap) - 2}
              width={cols * (cell + gap) - gap + 4}
              height={cell + 4}
              rx={4}
              fill="var(--accent-soft)"
              opacity={0.45}
            />
          )}

          {/* Column indices / labels */}
          {Array.from({ length: cols }).map((_, c) => {
            const label = colLabels && colLabels[c] !== undefined ? colLabels[c] : String(c);
            return (
              <text
                key={`c-${c}`}
                x={padL + c * (cell + gap) + cell / 2}
                y={14}
                {...fitText(label, 11, cell + gap - 2)}
                textAnchor="middle"
                fontSize={colLabels ? 11 : 10}
                fontWeight={c === activeCol ? 700 : 500}
                fill={c === activeCol ? "var(--accent)" : "var(--text-muted)"}
                className="font-mono tabular-nums"
              >
                {label}
              </text>
            );
          })}

          {/* Rows & cells */}
          {grid.map((row, r) => {
            const rLabel = rowLabels && rowLabels[r] !== undefined ? rowLabels[r] : String(r);
            return (
              <g key={`r-${r}`}>
                <text
                  x={padL / 2}
                  {...fitText(rLabel, 11, padL - 3)}
                  y={padT + r * (cell + gap) + cell / 2 + 3.5}
                  textAnchor="middle"
                  fontSize={rowLabels ? 11 : 10}
                  fontWeight={r === activeRow ? 700 : 500}
                  fill={r === activeRow ? "var(--accent)" : "var(--text-muted)"}
                  className="font-mono tabular-nums"
                >
                  {rLabel}
                </text>
                {row.map((val, c) => {
                  const key = `${r},${c}`;
                  const hl = hlMap.get(key);
                  const colors = hl ? getHighlightColorVar(hl.color) : null;
                  const isLand = val === "1" || val === 1;
                  const isZero = val === "0" || val === 0;
                  const isEmpty = val === "" || val === "·";
                  const strVal = String(val);

                  return (
                    <g key={key} data-diagram-focus={(r === activeRow && c === activeCol) || undefined}>
                      <title>
                        {rLabel +
                          ", " +
                          (colLabels?.[c] ?? c) +
                          " · " +
                          strVal +
                          (hl?.label ? " · " + hl.label : "")}
                      </title>
                      <rect
                        x={padL + c * (cell + gap)}
                        y={padT + r * (cell + gap)}
                        width={cell}
                        height={cell}
                        rx={5}
                        fill={
                          colors
                            ? colors.bg
                            : isEmpty
                              ? "var(--bg-base)"
                              : isLand
                                ? "var(--hl-blue-bg)"
                                : isZero
                                  ? "var(--bg-elevated)"
                                  : "var(--bg-surface)"
                        }
                        stroke={
                          colors ? colors.stroke : isEmpty ? "var(--border-subtle)" : "var(--border-strong)"
                        }
                        strokeWidth={colors ? 1.9 : 1}
                        strokeDasharray={isEmpty && !colors ? "2 2" : undefined}
                      />
                      <text
                        x={padL + c * (cell + gap) + cell / 2}
                        y={padT + r * (cell + gap) + cell / 2 + (hl?.label ? 0 : 4)}
                        textAnchor="middle"
                        fontSize={hl?.label && dense ? 9 : strVal.length > 3 ? 10 : 12}
                        {...fitText(strVal, 12, cell - 4)}
                        fontWeight={600}
                        fill={
                          colors
                            ? colors.stroke
                            : isEmpty || isZero
                              ? "var(--text-muted)"
                              : "var(--text-primary)"
                        }
                        className="font-mono tabular-nums"
                      >
                        {strVal}
                      </text>
                      {hl?.label && (
                        <text
                          x={padL + c * (cell + gap) + cell / 2}
                          y={padT + r * (cell + gap) + cell - 2}
                          textAnchor="middle"
                          fontSize={8}
                          {...fitText(hl.label, 8, cell - 2)}
                          fontWeight={700}
                          fill={colors?.stroke}
                          className="font-mono"
                        >
                          {hl.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Visit order: numbers on visited cells, lines between neighbouring visits */}
          {trail.map((key, i) => {
            const [r, c] = key.split(",").map(Number);
            const [pr, pc] = (trail[i - 1] ?? "").split(",").map(Number);
            const near = i > 0 && Math.abs(r - pr) <= 1 && Math.abs(c - pc) <= 1;
            const here = centerOf(r, c);
            const from = near ? centerOf(pr, pc) : here;
            return (
              <g key={`t-${key}`} pointerEvents="none">
                {near && (
                  <line x1={from.x} y1={from.y} x2={here.x} y2={here.y} stroke="var(--accent)" strokeWidth={2} opacity={0.35} />
                )}
                <text x={here.x - cell / 2 + 2} y={here.y - cell / 2 + 8} fontSize={7.5} fontWeight={700} fill="var(--accent)" className="font-mono">
                  {i + 1}
                </text>
              </g>
            );
          })}

          {/* Dependency / movement arrows drawn over cell borders */}
          {arrows.map((arr, idx) => {
            const p1 = centerOf(arr.from[0], arr.from[1]);
            const p2 = centerOf(arr.to[0], arr.to[1]);
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 1) return null;
            const trimStart = cell * 0.34;
            const trimEnd = cell * 0.38;
            const x1 = p1.x + (dx / dist) * trimStart;
            const y1 = p1.y + (dy / dist) * trimStart;
            const x2 = p2.x - (dx / dist) * trimEnd;
            const y2 = p2.y - (dy / dist) * trimEnd;
            const col: HighlightColor = arr.color ?? (arr.dashed ? "yellow" : "green");
            const stroke = getHighlightColorVar(col).stroke;

            return (
              <g key={`arr-${idx}`}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={stroke}
                  strokeWidth={arr.dashed ? 1.3 : 1.6}
                  strokeDasharray={arr.dashed ? "3 2.5" : undefined}
                  markerEnd={`url(#${markerIdPrefix}-${col})`}
                  opacity={arr.dashed ? 0.85 : 1}
                />
                {arr.label && (
                  <title>
                    {arr.from.join(",")} → {arr.to.join(",")} · {arr.label}
                  </title>
                )}
              </g>
            );
          })}
        </svg>
      </DiagramViewport>
      {!hasChoices && arrows.some((a) => a.label) && (
        <footer className="flex flex-wrap justify-center gap-x-3 font-mono text-xs text-(--text-secondary)">
          {arrows.map(
            (a, i) =>
              a.label && (
                <small className="text-xs" key={i}>
                  ({a.from.join(",")}) → ({a.to.join(",")}) · {a.label}
                </small>
              ),
          )}
        </footer>
      )}
    </div>
  );
}
