"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { Highlight } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";

interface StackVisualizerProps {
  items: (string | number)[];
  highlights?: Highlight[];
  title?: string;
}

export function StackVisualizer({
  items,
  highlights = [],
  title = "Stack",
}: StackVisualizerProps) {
  const hlMap = new Map<number, Highlight>();
  for (const h of highlights) {
    if (h.target === "stack" && typeof h.key === "number") {
      hlMap.set(h.key, h);
    }
  }

  return (
    <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3 py-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
        <span className="font-mono">{title}</span>
        <span className="font-mono tabular-nums text-[var(--text-muted)]">
          size: {items.length}
        </span>
      </div>
      <div className="flex min-h-[116px] flex-col-reverse items-center justify-start gap-1 overflow-hidden p-3">
        {items.length === 0 ? (
          <div className="my-auto font-mono text-xs text-[var(--text-muted)]">
            empty stack
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {items.map((item, idx) => {
              const isTop = idx === items.length - 1;
              const hl = hlMap.get(idx);
              const colors = hl ? getHighlightColorVar(hl.color) : null;
              return (
                <motion.div
                  key={`${idx}-${String(item)}`}
                  layout
                  initial={{ opacity: 0, y: -14, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -16, scale: 0.9 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="flex w-36 items-center justify-between rounded border px-3 py-1.5 font-mono text-xs tabular-nums"
                  style={{
                    borderColor: colors
                      ? colors.stroke
                      : isTop
                        ? "var(--hl-purple)"
                        : "var(--border-strong)",
                    backgroundColor: colors
                      ? colors.bg
                      : isTop
                        ? "var(--hl-purple-bg)"
                        : "var(--bg-elevated)",
                  }}
                >
                  <span className="text-[10px] text-[var(--text-muted)]">#{idx}</span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {String(item)}
                  </span>
                  <span className="text-[10px] font-semibold text-[var(--hl-purple)]">
                    {isTop ? "TOP" : ""}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
    </div>
  );
}
