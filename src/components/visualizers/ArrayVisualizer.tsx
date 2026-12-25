"use client";

import { DiagramViewport, fitText } from "./DiagramViewport";

import type { Highlight } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";
import { searchRange } from "@/engine/simulation/diff";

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
      <div className="flex h-12 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-xs text-[var(--text-muted)]">
        Empty {label} ([])
      </div>
    );
  }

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

  const range = searchRange(pointers, values.length, highlights, target);

  const digits = values.reduce<number>((max, v) => Math.max(max, String(v).length), 0);
  const cellW = Math.max(
    values.length > 7 || target === "chars" || label === "input" ? 32 : 40,
    Math.min(84, digits * 8 + 10),
  );
  const cellH = label === "input" ? 26 : 32;
  const gap = 5;
  const padX = 8;
  const maxPtrStack = [...pointerByIdx.values()].reduce((m, arr) => Math.max(m, arr.length), 0);
  const topSpace = [...hlMap.values()].some((h) => h.label) ? 35 : 22;
  const bottomSpace = maxPtrStack > 0 ? 20 + maxPtrStack * 14 : 10;
  const totalW = padX * 2 + values.length * cellW + (values.length - 1) * gap;
  const totalH = topSpace + cellH + bottomSpace;
  const focus =
    [...hlMap.values()].find((h) => h.color === "blue")?.key ??
    [...pointerByIdx.keys()].at(-1) ??
    [...hlMap.keys()].at(-1);

  return (
    <>
    {range && (
      <p className="text-center font-mono text-[11px] font-semibold text-(--accent)">
        search space [{range.lo}..{range.hi}] · {range.hi - range.lo + 1} of {values.length}
      </p>
    )}
    <DiagramViewport focus={focus}>
      <svg
        width={totalW}
        height={totalH}
        viewBox={`0 0 ${totalW} ${totalH}`}
        className="mx-auto block max-w-none"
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
                (windowRange[1] - windowRange[0] + 1) * cellW + (windowRange[1] - windowRange[0]) * gap + 10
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
            <g
              key={i}
              data-diagram-focus={i === focus || undefined}
              opacity={range && (i < range.lo || i > range.hi) ? 0.28 : 1}
            >
              <title>
                {[label + "[" + i + "] = " + String(val), hl?.label, ptrs?.join(", ")]
                  .filter(Boolean)
                  .join(" · ")}
              </title>
              {/* Index above cell */}
              <text
                x={x + cellW / 2}
                y={topSpace - 9}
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
                fontSize={13}
                {...fitText(String(val), 13, cellW - 6)}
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
                  fontSize={10}
                  {...fitText(hl.label, 10, cellW + 2)}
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
                    y1={y + cellH + 15}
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
                  {ptrs.map((pName, pi) => (
                    <text
                      key={pName}
                      x={x + cellW / 2}
                      y={y + cellH + 28 + pi * 14}
                      textAnchor="middle"
                      fontSize={10.5}
                      {...fitText(pName, 10.5, cellW + 4)}
                      fontWeight={700}
                      fill="var(--text-primary)"
                      className="font-mono"
                    >
                      {pName}
                    </text>
                  ))}
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </DiagramViewport>
    </>
  );
}
