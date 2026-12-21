"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { Highlight } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";

interface HashMapVisualizerProps {
  entries: Record<string, string | number>;
  highlights?: Highlight[];
  title?: string;
}

export function HashMapVisualizer({
  entries,
  highlights = [],
  title = "HashMap",
}: HashMapVisualizerProps) {
  const keys = Object.keys(entries);
  const hlMap = new Map<string, Highlight>();
  for (const h of highlights) {
    if (h.target === "map") {
      hlMap.set(String(h.key), h);
    }
  }

  return (
    <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
        <span className="font-mono">{title}</span>
        <span className="font-mono tabular-nums text-[var(--text-muted)]">
          size: {keys.length}
        </span>
      </div>
      {keys.length === 0 ? (
        <div className="px-3 py-3 text-center font-mono text-xs text-[var(--text-muted)]">
          {"{}"} (empty)
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5 p-2.5">
          <AnimatePresence mode="popLayout">
            {keys.map((k) => {
              const hl = hlMap.get(k);
              const colors = hl ? getHighlightColorVar(hl.color) : null;
              return (
                <motion.div
                  key={k}
                  layout
                  initial={{ opacity: 0, scale: 0.88, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.85, y: 4 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex items-center overflow-hidden rounded border font-mono text-xs tabular-nums"
                  style={{
                    borderColor: colors ? colors.stroke : "var(--border-strong)",
                    backgroundColor: colors ? colors.bg : "var(--bg-elevated)",
                  }}
                >
                  <span className="px-2 py-1 font-semibold text-[var(--text-primary)]">
                    {k}
                  </span>
                  <span className="border-l border-[var(--border-subtle)] px-2 py-1 text-[var(--text-secondary)]">
                    {String(entries[k])}
                  </span>
                  {hl?.label && (
                    <span
                      className="border-l border-[var(--border-subtle)] px-1.5 py-1 text-[10px] font-semibold"
                      style={{ color: colors?.stroke }}
                    >
                      {hl.label}
                    </span>
                  )}
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
