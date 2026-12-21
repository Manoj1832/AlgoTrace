"use client";

import type { Highlight } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";

interface ArrayVisualizerProps {
  values: (number | string)[];
  highlights?: Highlight[];
  pointers?: Record<string, number | string>;
  windowRange?: [number, number] | null;
  label?: string;
  target?: string;
}

export function ArrayVisualizer({
  values,
  highlights = [],
  pointers = {},
  windowRange = null,
  label = "array",
  target = "array",
}: ArrayVisualizerProps) {
  if (!values || values.length === 0) {
    return (
      <div className="flex h-20 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-muted)]">
        Empty {label} ([])
      </div>
    );
  }

  const cellW = Math.max(48, Math.min(68, Math.floor(520 / Math.max(values.length, 1))));
  const cellH = 48;
  const gap = 8;
  const padX = 20;
  const topSpace = 34;
  const bottomSpace = 44;
  const totalW = padX * 2 + values.length * cellW + (values.length - 1) * gap;
  const totalH = topSpace + cellH + bottomSpace;

  const hlMap = new Map<number, Highlight>();
  for (const h of highlights) {
    if (h.target === target && typeof h.key === "number") {
      hlMap.set(h.key, h);
    }
  }

  const pointerByIdx = new Map<number, string[]>();
  for (const [name, idx] of Object.entries(pointers)) {
    if (typeof idx === "number" && idx >= 0 && idx < values.length) {
      const list = pointerByIdx.get(idx) ?? [];
      list.push(name);
      pointerByIdx.set(idx, list);
    }
  }

  return (
    <div className="w-full overflow-x-auto py-1">
      <svg
        width="100%"
        viewBox={`0 0 ${Math.max(totalW, 240)} ${totalH}`}
        className="mx-auto block max-w-full"
        role="img"
        aria-label={`${label} visualization`}
      >
        {/* Sliding window shaded region */}
        {windowRange &&
          windowRange[0] >= 0 &&
          windowRange[1] >= windowRange[0] &&
          windowRange[1] < values.length && (
            <rect
              x={padX + windowRange[0] * (cellW + gap) - 5}
              y={topSpace - 6}
              width={
                (windowRange[1] - windowRange[0] + 1) * cellW +
                (windowRange[1] - windowRange[0]) * gap +
                10
              }
              height={cellH + 12}
              rx={7}
              fill="var(--accent-soft)"
              stroke="var(--accent)"
              strokeWidth={1.25}
              strokeDasharray="4 2"
            />
          )}

        {values.map((val, i) => {
          const x = padX + i * (cellW + gap);
          const y = topSpace;
          const hl = hlMap.get(i);
          const colors = hl ? getHighlightColorVar(hl.color) : null;
          const ptrs = pointerByIdx.get(i);
          const isMuted = hl?.color === "grey";

          return (
            <g key={i}>
              {/* Index above cell */}
              <text
                x={x + cellW / 2}
                y={topSpace - 12}
                textAnchor="middle"
                fontSize={11}
                fill="var(--text-muted)"
                className="font-mono"
              >
                {i}
              </text>

              {/* Cell */}
              <rect
                x={x}
                y={y}
                width={cellW}
                height={cellH}
                rx={6}
                fill={colors ? colors.bg : "var(--bg-surface)"}
                stroke={colors ? colors.stroke : "var(--border-strong)"}
                strokeWidth={colors ? 1.75 : 1.25}
              />

              {/* Value */}
              <text
                x={x + cellW / 2}
                y={y + cellH / 2 + 5}
                textAnchor="middle"
                fontSize={15}
                fontWeight={600}
                fill={isMuted ? "var(--text-muted)" : "var(--text-primary)"}
                className="font-mono tabular-nums"
              >
                {String(val)}
              </text>

              {/* Highlight label badge */}
              {hl?.label && (
                <text
                  x={x + cellW / 2}
                  y={topSpace - 24}
                  textAnchor="middle"
                  fontSize={9.5}
                  fontWeight={600}
                  fill={colors?.stroke}
                  className="font-mono"
                >
                  {hl.label}
                </text>
              )}

              {/* Crisp blue pointer arrow below cell (Trace wireframe style) */}
              {ptrs && ptrs.length > 0 && (
                <g>
                  <line
                    x1={x + cellW / 2}
                    y1={y + cellH + 17}
                    x2={x + cellW / 2}
                    y2={y + cellH + 6}
                    stroke="var(--accent)"
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                  <polygon
                    points={`${x + cellW / 2 - 4.5},${y + cellH + 10} ${x + cellW / 2 + 4.5},${y + cellH + 10} ${x + cellW / 2},${y + cellH + 3}`}
                    fill="var(--accent)"
                  />
                  <text
                    x={x + cellW / 2}
                    y={y + cellH + 32}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight={600}
                    fill="var(--text-primary)"
                    className="font-mono"
                  >
                    {ptrs.join(", ")}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
