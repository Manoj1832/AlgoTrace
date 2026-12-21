"use client";

import { motion } from "framer-motion";
import type { Highlight } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";

interface DPVisualizerProps {
  dp: (number | string | null)[];
  highlights?: Highlight[];
  formula?: string;
  label?: string;
}

/**
 * 1D DP Visualizer with live transition arrows between dependent cells.
 */
export function DPVisualizer({
  dp,
  highlights = [],
  formula,
  label = "dp[]",
}: DPVisualizerProps) {
  const hlMap = new Map<number, Highlight>();
  let curIdx = -1;
  const depIndices: number[] = [];

  for (const h of highlights) {
    if (h.target === "dp" && typeof h.key === "number") {
      hlMap.set(h.key, h);
      if (h.color === "blue") curIdx = h.key;
      if (h.color === "yellow") depIndices.push(h.key);
    }
  }

  return (
    <div className="space-y-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)]">
        <span className="font-mono font-medium">{label}</span>
        {formula && (
          <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--accent)]">
            {formula}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1">
        {dp.map((val, i) => {
          const hl = hlMap.get(i);
          const colors = hl ? getHighlightColorVar(hl.color) : null;
          const isCur = i === curIdx;
          const isDep = depIndices.includes(i);
          const arrowDir = isDep && curIdx > i ? "→" : isCur && depIndices.length > 0 ? "←" : null;

          return (
            <div key={i} className="flex items-center gap-1">
              <div className="flex flex-col items-center gap-0.5">
                <span className="font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
                  {i}
                </span>
                <motion.div
                  layout
                  animate={{
                    scale: isCur ? 1.06 : 1,
                    borderColor: colors ? colors.stroke : "var(--border-strong)",
                    backgroundColor: colors ? colors.bg : "var(--bg-elevated)",
                  }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="flex h-10 min-w-[42px] items-center justify-center rounded-md border px-2 font-mono text-xs font-semibold tabular-nums"
                  style={{
                    color: colors ? colors.stroke : "var(--text-primary)",
                  }}
                >
                  {val === null ? "?" : String(val)}
                </motion.div>
                <span
                  className="h-3 font-mono text-[9px] font-semibold"
                  style={{ color: colors?.stroke ?? "transparent" }}
                >
                  {hl?.label ?? (arrowDir ? arrowDir : "")}
                </span>
              </div>
              {i < dp.length - 1 && isCur === false && depIndices.includes(i) && (
                <span className="mb-3 font-mono text-xs font-semibold text-[var(--hl-yellow)]">
                  →
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Explicit transition legend when dependencies are active */}
      {curIdx >= 0 && depIndices.length > 0 && (
        <div className="flex items-center gap-1.5 border-t border-[var(--border-subtle)] pt-1.5 font-mono text-[10.5px] text-[var(--text-secondary)]">
          <span>Transition:</span>
          {depIndices
            .sort((a, b) => a - b)
            .map((d) => (
              <span
                key={d}
                className="rounded border border-[var(--hl-yellow)] bg-[var(--hl-yellow-bg)] px-1.5 py-0.5 text-[var(--hl-yellow)]"
              >
                dp[{d}] →
              </span>
            ))}
          <span className="rounded border border-[var(--hl-blue)] bg-[var(--hl-blue-bg)] px-1.5 py-0.5 font-semibold text-[var(--hl-blue)]">
            dp[{curIdx}]
          </span>
        </div>
      )}
    </div>
  );
}
