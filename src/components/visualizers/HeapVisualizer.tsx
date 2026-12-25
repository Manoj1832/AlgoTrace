"use client";

import { DiagramViewport, fitText } from "./DiagramViewport";

import type { Highlight } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";

interface HeapVisualizerProps {
  items: (number | string)[];
  highlights?: Highlight[];
  title?: string;
}

/**
 * Responsive Binary Heap visualizer:
 * - Top: SVG binary heap tree with parent-child edges and swap/compare highlights
 * - Bottom: synchronized backing array (index 0..n-1)
 * - Follows the selected node within the tree pane
 */
export function HeapVisualizer({ items, highlights = [], title = "Binary Heap" }: HeapVisualizerProps) {
  if (!items || items.length === 0) {
    return (
      <div className="flex h-12 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-xs text-[var(--text-muted)]">
        {title} (empty)
      </div>
    );
  }

  const hlMap = new Map<number, Highlight>();
  for (const h of highlights) {
    if ((h.target === "heap" || h.target === "node") && typeof h.key === "number") {
      hlMap.set(h.key, h);
    }
  }

  const maxDepth = Math.floor(Math.log2(items.length));
  const hasLabels = [...hlMap.values()].some((h) => Boolean(h.label));
  const r = 15;
  const width = Math.max(180, Math.pow(2, maxDepth) * 52 + 24);
  const levelH = hasLabels ? 60 : 50;
  const topPad = hasLabels ? 38 : 28;
  const height = maxDepth * levelH + topPad + r + 14;
  const focus = [...hlMap.keys()].at(-1) ?? 0;

  const pos = items.map((_, i) => {
    const depth = Math.floor(Math.log2(i + 1));
    const idxInLevel = i - (Math.pow(2, depth) - 1);
    const slots = Math.pow(2, depth);
    return {
      x: ((idxInLevel + 0.5) / slots) * (width - 24) + 12,
      y: depth * levelH + topPad,
    };
  });

  return (
    <div className="flex w-full flex-col gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5">
      <div className="flex items-center justify-between px-1 text-[11px] text-[var(--text-secondary)]">
        <span className="font-mono font-medium">{title}</span>
        <span className="font-mono tabular-nums text-[var(--text-muted)]">
          size: {items.length} · root: {String(items[0])}
        </span>
      </div>

      {/* Binary Heap Tree */}
      <DiagramViewport focus={focus} compact>
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          className="mx-auto block max-w-none"
          role="img"
          aria-label={`${title} tree visualization`}
        >
          {/* Edges clipped cleanly at circle borders */}
          {items.map((_, i) => {
            if (i === 0) return null;
            const parent = Math.floor((i - 1) / 2);
            const hlChild = hlMap.get(i);
            const hlParent = hlMap.get(parent);
            const activeEdge =
              hlChild && hlParent && (hlChild.color === "orange" || hlChild.color === "yellow");
            const dx = pos[i].x - pos[parent].x;
            const dy = pos[i].y - pos[parent].y;
            const len = Math.hypot(dx, dy) || 1;
            return (
              <line
                key={`e-${i}`}
                x1={pos[parent].x + (dx / len) * r}
                y1={pos[parent].y + (dy / len) * r}
                x2={pos[i].x - (dx / len) * r}
                y2={pos[i].y - (dy / len) * r}
                stroke={activeEdge ? "var(--hl-orange)" : "var(--border-strong)"}
                strokeWidth={activeEdge ? 2.2 : 1.4}
              />
            );
          })}

          {/* Nodes */}
          {items.map((val, i) => {
            const hl = hlMap.get(i);
            const colors = hl ? getHighlightColorVar(hl.color) : null;
            return (
              <g key={`n-${i}`} data-diagram-focus={i === focus || undefined}>
                <title>{String(val)}</title>
                <circle
                  cx={pos[i].x}
                  cy={pos[i].y}
                  r={r}
                  fill={colors ? colors.bg : "var(--bg-surface)"}
                  stroke={colors ? colors.stroke : "var(--border-strong)"}
                  strokeWidth={colors ? 2 : 1.3}
                />
                <text
                  x={pos[i].x}
                  y={pos[i].y + 4}
                  textAnchor="middle"
                  fontSize={12}
                  {...fitText(String(val), 12, 2 * r - 4)}
                  fontWeight={600}
                  fill={colors ? colors.stroke : "var(--text-primary)"}
                  className="font-mono tabular-nums"
                >
                  {String(val)}
                </text>
                {hl?.label && (() => {
                  const lw = Math.min(54, Math.max(24, hl.label.length * 5.8 + 8));
                  return (
                    <g>
                      <rect
                        x={pos[i].x - lw / 2}
                        y={pos[i].y - r - 17}
                        width={lw}
                        height={13}
                        rx={3.5}
                        fill="var(--bg-surface)"
                        stroke={colors?.stroke ?? "var(--border-strong)"}
                        strokeWidth={0.9}
                      />
                      <text
                        x={pos[i].x}
                        y={pos[i].y - r - 7.5}
                        textAnchor="middle"
                        fontSize={8.5}
                        {...fitText(hl.label, 8.5, lw - 4)}
                        fontWeight={600}
                        fill={colors?.stroke}
                        className="font-mono"
                      >
                        {hl.label}
                      </text>
                    </g>
                  );
                })()}
              </g>
            );
          })}
        </svg>
      </DiagramViewport>

      {/* Synchronized Backing Array */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 border-t border-[var(--border-subtle)] pt-2">
        {items.map((val, i) => {
          const hl = hlMap.get(i);
          const colors = hl ? getHighlightColorVar(hl.color) : null;
          return (
            <div key={`arr-${i}`} className="flex flex-col items-center gap-0.5">
              <span className="font-mono text-[9.5px] tabular-nums text-[var(--text-muted)]">{i}</span>
              <div
                className="flex h-6 min-w-7 items-center justify-center rounded border px-1.5 font-mono text-xs font-semibold tabular-nums"
                style={{
                  borderColor: colors ? colors.stroke : "var(--border-strong)",
                  backgroundColor: colors ? colors.bg : "var(--bg-elevated)",
                  color: colors ? colors.stroke : "var(--text-primary)",
                }}
              >
                {String(val)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
