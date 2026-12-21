"use client";

import type { Highlight } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";

interface MatrixVisualizerProps {
  grid: (string | number)[][];
  highlights?: Highlight[];
  title?: string;
}

/**
 * Responsive SVG Matrix / Grid visualizer:
 * - Scales cleanly inside the available viewport height & width with preserveAspectRatio="xMidYMid meet"
 * - Shows row/col indices, subtle crosshair highlight on active cell, and clear status labels
 * - Never overflows or underflows the panel
 */
export function MatrixVisualizer({
  grid,
  highlights = [],
  title = "Grid / Matrix",
}: MatrixVisualizerProps) {
  if (!grid || grid.length === 0 || grid[0].length === 0) {
    return (
      <div className="flex h-28 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-xs text-[var(--text-muted)]">
        Empty matrix
      </div>
    );
  }

  const rows = grid.length;
  const cols = grid[0].length;
  const cell = 42;
  const gap = 4;
  const padL = 26;
  const padT = 24;
  const padR = 12;
  const padB = 12;
  const totalW = padL + cols * cell + (cols - 1) * gap + padR;
  const totalH = padT + rows * cell + (rows - 1) * gap + padB;

  const hlMap = new Map<string, Highlight>();
  let activeRow = -1;
  let activeCol = -1;
  for (const h of highlights) {
    if (h.target === "cell") {
      const k = String(h.key);
      hlMap.set(k, h);
      const parts = k.split(",");
      if (parts.length === 2 && (h.color === "blue" || h.color === "orange" || h.color === "green")) {
        activeRow = Number(parts[0]);
        activeCol = Number(parts[1]);
      }
    }
  }

  return (
    <div className="flex w-full flex-col rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
      <div className="mb-1.5 flex shrink-0 items-center justify-between px-1 text-[11px] text-[var(--text-secondary)]">
        <span className="font-mono font-medium">{title}</span>
        <span className="font-mono tabular-nums text-[var(--text-muted)]">
          {rows} × {cols}
          {activeRow >= 0 && activeCol >= 0 ? ` · (${activeRow}, ${activeCol})` : ""}
        </span>
      </div>

      {/* Container constrained to viewport height so matrix always fits cleanly */}
      <div className="flex w-full items-center justify-center overflow-hidden">
        <svg
          viewBox={`0 0 ${totalW} ${totalH}`}
          preserveAspectRatio="xMidYMid meet"
          className="block h-auto max-h-[260px] w-full max-w-full"
          role="img"
          aria-label={`${title} (${rows} by ${cols})`}
        >
          {/* Active column guide */}
          {activeCol >= 0 && (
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
          {activeRow >= 0 && (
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

          {/* Column indices */}
          {Array.from({ length: cols }).map((_, c) => (
            <text
              key={`c-${c}`}
              x={padL + c * (cell + gap) + cell / 2}
              y={15}
              textAnchor="middle"
              fontSize={10}
              fontWeight={c === activeCol ? 600 : 400}
              fill={c === activeCol ? "var(--accent)" : "var(--text-muted)"}
              className="font-mono tabular-nums"
            >
              {c}
            </text>
          ))}

          {/* Rows & cells */}
          {grid.map((row, r) => (
            <g key={`r-${r}`}>
              <text
                x={12}
                y={padT + r * (cell + gap) + cell / 2 + 3.5}
                textAnchor="middle"
                fontSize={10}
                fontWeight={r === activeRow ? 600 : 400}
                fill={r === activeRow ? "var(--accent)" : "var(--text-muted)"}
                className="font-mono tabular-nums"
              >
                {r}
              </text>
              {row.map((val, c) => {
                const key = `${r},${c}`;
                const hl = hlMap.get(key);
                const colors = hl ? getHighlightColorVar(hl.color) : null;
                const isLand = val === "1" || val === 1;
                const isZero = val === "0" || val === 0;
                const strVal = String(val);

                return (
                  <g key={key}>
                    <rect
                      x={padL + c * (cell + gap)}
                      y={padT + r * (cell + gap)}
                      width={cell}
                      height={cell}
                      rx={5}
                      fill={
                        colors
                          ? colors.bg
                          : isLand
                            ? "var(--hl-blue-bg)"
                            : isZero
                              ? "var(--bg-elevated)"
                              : "var(--bg-surface)"
                      }
                      stroke={colors ? colors.stroke : "var(--border-strong)"}
                      strokeWidth={colors ? 1.8 : 1}
                    />
                    <text
                      x={padL + c * (cell + gap) + cell / 2}
                      y={padT + r * (cell + gap) + cell / 2 + (hl?.label ? 1 : 4)}
                      textAnchor="middle"
                      fontSize={strVal.length > 2 ? 10 : 13}
                      fontWeight={600}
                      fill={
                        colors
                          ? colors.stroke
                          : isZero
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
                        y={padT + r * (cell + gap) + cell - 5}
                        textAnchor="middle"
                        fontSize={8}
                        fontWeight={600}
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
          ))}
        </svg>
      </div>
    </div>
  );
}
