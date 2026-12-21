"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { Highlight } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";
import type { SeqChange } from "@/engine/simulation/trace";
import { ChangeStrip } from "./ChangeStrip";

interface QueueVisualizerProps {
  items: (string | number)[];
  highlights?: Highlight[];
  title?: string;
  change?: SeqChange;
  offset?: number;
}

/**
 * Compact horizontal Queue / Deque visualizer with animated enqueue/dequeue transitions.
 */
export function QueueVisualizer({
  items,
  highlights = [],
  title = "Queue",
  change,
  offset = 0,
}: QueueVisualizerProps) {
  const hlMap = new Map<number, Highlight>();
  for (const h of highlights) {
    if (h.target === "queue" && typeof h.key === "number") {
      hlMap.set(h.key, h);
    }
  }

  return (
    <div className="flex h-full flex-col rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)]">
        <span className="font-mono">{title}</span>
        <span className="font-mono tabular-nums text-[var(--text-muted)]">
          size: {items.length}
        </span>
      </div>
      <div className="flex flex-1 flex-wrap items-center gap-1.5 overflow-auto p-2.5">
        {items.length === 0 ? (
          <div className="w-full py-2 text-center font-mono text-xs text-[var(--text-muted)]">
            empty queue
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            {items.map((item, idx) => {
              const isFront = idx === 0;
              const isRear = idx === items.length - 1;
              const hl = hlMap.get(idx);
              const added = change ? idx >= items.length - change.added.length : false;
              const colors = hl ? getHighlightColorVar(hl.color) : added ? getHighlightColorVar("green") : null;
              return (
                <motion.div
                  key={`${offset + idx}-${String(item)}`}
                  layout
                  initial={{ opacity: 0, x: 14, scale: 0.92 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -14, scale: 0.88 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center gap-0.5"
                >
                  <span className="h-3 font-mono text-[8.5px] font-semibold text-[var(--accent)]">
                    {isFront && isRear ? "F/R" : isFront ? "FRONT" : isRear ? "REAR" : ""}
                  </span>
                  <div
                    className="flex h-8 min-w-[34px] items-center justify-center rounded border px-2 font-mono text-xs font-semibold tabular-nums"
                    style={{
                      borderColor: colors
                        ? colors.stroke
                        : isFront
                          ? "var(--accent)"
                          : "var(--border-strong)",
                      backgroundColor: colors
                        ? colors.bg
                        : isFront
                          ? "var(--accent-soft)"
                          : "var(--bg-elevated)",
                      color: colors ? colors.stroke : "var(--text-primary)",
                    }}
                  >
                    {String(item)}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>
      <ChangeStrip change={change} add="enqueue" remove="dequeue" />
    </div>
  );
}
