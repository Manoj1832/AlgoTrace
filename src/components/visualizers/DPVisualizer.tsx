"use client";

import { useId } from "react";
import type { Highlight } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";
import { DiagramViewport, fitText } from "./DiagramViewport";

interface DPVisualizerProps {
  dp: (number | string | null)[];
  highlights?: Highlight[];
  formula?: string;
  label?: string;
}

const CELL = 44;
const TOP = 52;

/** 1D DP table with an arc from every cell read to the cell being written. */
export function DPVisualizer({ dp, highlights = [], formula, label = "dp[]" }: DPVisualizerProps) {
  const arrowId = useId();
  const hlMap = new Map<number, Highlight>();
  for (const h of highlights) {
    if (h.target === "dp" && typeof h.key === "number") hlMap.set(h.key, h);
  }
  const entries = [...hlMap.entries()];
  const current = (entries.find(([, h]) => h.color === "blue") ?? entries.find(([, h]) => h.color === "orange"))?.[0];
  const deps = entries.filter(([i, h]) => h.color === "yellow" && i !== current).map(([i]) => i);
  const width = Math.max(1, dp.length) * CELL;
  const center = (i: number) => i * CELL + CELL / 2;

  return (
    <div className="space-y-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
        <span className="font-mono font-medium">{label}</span>
        {formula && (
          <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--accent)]">
            {formula}
          </span>
        )}
      </div>

      <DiagramViewport focus={current}>
        <svg width={width} height={TOP + 48} className="block max-w-none font-mono" role="img" aria-label={`${label} table`}>
          <defs>
            <marker id={arrowId} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto" markerUnits="userSpaceOnUse">
              <polygon points="0 0, 7 3.5, 0 7" fill="var(--hl-yellow)" />
            </marker>
          </defs>
          {current !== undefined &&
            deps.map((d) => (
              <path
                key={d}
                d={`M ${center(d)} ${TOP - 2} Q ${(center(d) + center(current)) / 2} ${TOP - 2 - Math.min(96, 24 + Math.abs(current - d) * 14)} ${center(current)} ${TOP - 2}`}
                fill="none"
                stroke="var(--hl-yellow)"
                strokeWidth={1.8}
                markerEnd={`url(#${arrowId})`}
              />
            ))}
          {dp.map((val, i) => {
            const hl = hlMap.get(i);
            const colors = hl ? getHighlightColorVar(hl.color) : null;
            const text = val === null ? "?" : String(val);
            return (
              <g key={i} data-diagram-focus={i === current || undefined}>
                <title>{`${label} [${i}] = ${text}`}</title>
                <rect x={i * CELL + 3} y={TOP} width={CELL - 6} height={28} rx={5}
                  fill={colors ? colors.bg : "var(--bg-elevated)"}
                  stroke={colors ? colors.stroke : "var(--border-strong)"}
                  strokeWidth={i === current ? 2 : 1} />
                <text x={center(i)} y={TOP + 18} textAnchor="middle" fontSize={12} fontWeight={600}
                  {...fitText(text, 12, CELL - 10)} fill={colors ? colors.stroke : "var(--text-primary)"}>
                  {text}
                </text>
                <text x={center(i)} y={TOP + 40} textAnchor="middle" fontSize={10} fill="var(--text-muted)">
                  {hl?.label ? `${i} ${hl.label}`.slice(0, 7) : i}
                </text>
              </g>
            );
          })}
        </svg>
      </DiagramViewport>
    </div>
  );
}
