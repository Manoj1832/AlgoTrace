"use client";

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
 * - Scales cleanly with preserveAspectRatio="xMidYMid meet" to prevent overflow/underflow
 */
export function HeapVisualizer({
  items,
  highlights = [],
  title = "Binary Heap",
}: HeapVisualizerProps) {
  if (!items || items.length === 0) {
    return (
      <div className="flex h-28 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-xs text-[var(--text-muted)]">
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
  const width = Math.max(360, Math.pow(2, maxDepth) * 62);
  const levelH = 54;
  const height = (maxDepth + 1) * levelH + 22;
  const r = 18;

  const pos = items.map((_, i) => {
    const depth = Math.floor(Math.log2(i + 1));
    const idxInLevel = i - (Math.pow(2, depth) - 1);
    const slots = Math.pow(2, depth);
    return {
      x: ((idxInLevel + 0.5) / slots) * (width - 36) + 18,
      y: depth * levelH + 24,
    };
  });

  return (
    <div className="flex w-full flex-col gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
      <div className="flex items-center justify-between px-1 text-[11px] text-[var(--text-secondary)]">
        <span className="font-mono font-medium">{title}</span>
        <span className="font-mono tabular-nums text-[var(--text-muted)]">
          size: {items.length} · root: {String(items[0])}
        </span>
      </div>

      {/* Binary Heap Tree */}
      <div className="flex w-full items-center justify-center overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          className="block h-auto max-h-[190px] w-full max-w-full"
          role="img"
          aria-label={`${title} tree visualization`}
        >
          {/* Edges */}
          {items.map((_, i) => {
            if (i === 0) return null;
            const parent = Math.floor((i - 1) / 2);
            const hlChild = hlMap.get(i);
            const hlParent = hlMap.get(parent);
            const activeEdge =
              hlChild && hlParent && (hlChild.color === "orange" || hlChild.color === "yellow");
            return (
              <line
                key={`e-${i}`}
                x1={pos[parent].x}
                y1={pos[parent].y}
                x2={pos[i].x}
                y2={pos[i].y}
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
              <g key={`n-${i}`}>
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
                  fontWeight={600}
                  fill={colors ? colors.stroke : "var(--text-primary)"}
                  className="font-mono tabular-nums"
                >
                  {String(val)}
                </text>
                {hl?.label && (
                  <text
                    x={pos[i].x}
                    y={pos[i].y - r - 4}
                    textAnchor="middle"
                    fontSize={8.5}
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
        </svg>
      </div>

      {/* Synchronized Backing Array */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 border-t border-[var(--border-subtle)] pt-2">
        {items.map((val, i) => {
          const hl = hlMap.get(i);
          const colors = hl ? getHighlightColorVar(hl.color) : null;
          return (
            <div key={`arr-${i}`} className="flex flex-col items-center gap-0.5">
              <span className="font-mono text-[9.5px] tabular-nums text-[var(--text-muted)]">
                {i}
              </span>
              <div
                className="flex h-8 min-w-[34px] items-center justify-center rounded border px-1.5 font-mono text-xs font-semibold tabular-nums"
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
