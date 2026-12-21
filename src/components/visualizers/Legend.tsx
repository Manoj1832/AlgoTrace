"use client";

import type { HighlightColor } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";

const DEFAULT_LEGEND: HighlightColor[] = [
  "blue",
  "yellow",
  "green",
  "red",
  "purple",
  "orange",
];

export function ColorLegend({ items = DEFAULT_LEGEND }: { items?: HighlightColor[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--text-muted)]">
      {items.map((color) => {
        const meta = getHighlightColorVar(color);
        return (
          <span key={color} className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-2 w-2 rounded-full border"
              style={{ borderColor: meta.stroke, backgroundColor: meta.bg }}
            />
            <span>{meta.label}</span>
          </span>
        );
      })}
    </div>
  );
}
