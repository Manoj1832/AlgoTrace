"use client";

import { DiagramViewport, fitText } from "./DiagramViewport";

import type { Highlight } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";

interface LinkedListVisualizerProps {
  values: (number | string)[];
  cyclePos?: number; // -1 for no cycle
  pointers?: Record<string, number | string>;
  highlights?: Highlight[];
}

export function LinkedListVisualizer({
  values,
  cyclePos = -1,
  pointers = {},
  highlights = [],
}: LinkedListVisualizerProps) {
  if (!values || values.length === 0) {
    return (
      <div className="flex h-12 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-xs text-[var(--text-muted)]">
        head → null
      </div>
    );
  }

  const nodeW = 46;
  const nodeH = 30;
  const gap = 30;
  const padX = 16;

  const hlMap = new Map<number, Highlight>();
  for (const h of highlights) {
    if (h.target === "node" && typeof h.key === "number") {
      hlMap.set(h.key, h);
    }
  }

  const ptrByIdx = new Map<number, string[]>();
  for (const [k, v] of Object.entries(pointers)) {
    if (typeof v === "number" && v >= 0 && v < values.length) {
      const list = ptrByIdx.get(v) ?? [];
      list.push(k);
      ptrByIdx.set(v, list);
    }
  }

  const maxPtrStack = [...ptrByIdx.values()].reduce((m, arr) => Math.max(m, arr.length), 0);
  const topSpace = maxPtrStack > 0 ? 18 + maxPtrStack * 14 : 16;
  const bottomSpace = cyclePos >= 0 ? 58 : 22;
  const totalW = padX * 2 + values.length * nodeW + (values.length - 1) * gap + 52;
  const totalH = topSpace + nodeH + bottomSpace;

  const focus = [...ptrByIdx.keys()].at(-1) ?? [...hlMap.keys()].at(-1);
  const lastX = padX + (values.length - 1) * (nodeW + gap);
  const cycleTargetX =
    cyclePos >= 0 && cyclePos < values.length ? padX + cyclePos * (nodeW + gap) + nodeW / 2 : 0;

  return (
    <DiagramViewport focus={focus}>
      <svg
        width={totalW}
        height={totalH}
        viewBox={`0 0 ${totalW} ${totalH}`}
        className="mx-auto block max-w-none"
        role="img"
        aria-label="Linked list visualization"
      >
        <defs>
          <marker id="ll-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="var(--text-secondary)" />
          </marker>
          <marker id="ll-cycle-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <polygon points="0 0, 7 3.5, 0 7" fill="var(--hl-orange)" />
          </marker>
        </defs>

        {values.map((val, i) => {
          const x = padX + i * (nodeW + gap);
          const y = topSpace;
          const hl = hlMap.get(i);
          const colors = hl ? getHighlightColorVar(hl.color) : null;
          const ptrs = ptrByIdx.get(i);

          return (
            <g key={i} data-diagram-focus={i === focus || undefined}>
              <title>
                {String(val)} {ptrs?.join(", ")}
              </title>
              {/* Stacked pointers above — prevents horizontal collision when multiple pointers meet */}
              {ptrs && ptrs.length > 0 && (
                <g>
                  {ptrs.map((pName, pi) => (
                    <text
                      key={pName}
                      x={x + nodeW / 2}
                      y={y - 14 - (ptrs.length - 1 - pi) * 14}
                      textAnchor="middle"
                      fontSize={10}
                      {...fitText(pName, 10, nodeW + gap - 10)}
                      fontWeight={700}
                      fill="var(--hl-purple)"
                      className="font-mono"
                    >
                      {pName}
                    </text>
                  ))}
                  <line
                    x1={x + nodeW / 2}
                    y1={y - 11}
                    x2={x + nodeW / 2}
                    y2={y - 2}
                    stroke="var(--hl-purple)"
                    strokeWidth={1.5}
                  />
                </g>
              )}

              {/* Node box */}
              <rect
                x={x}
                y={y}
                width={nodeW}
                height={nodeH}
                rx={5}
                fill={colors ? colors.bg : "var(--bg-surface)"}
                stroke={colors ? colors.stroke : "var(--border-strong)"}
                strokeWidth={colors ? 1.75 : 1}
              />
              {/* Node value */}
              <text
                x={x + nodeW / 2}
                y={y + nodeH / 2 + 4}
                textAnchor="middle"
                fontSize={13}
                {...fitText(String(val), 13, nodeW - 6)}
                fontWeight={600}
                fill="var(--text-primary)"
                className="font-mono"
              >
                {String(val)}
              </text>
              {/* Index caption */}
              <text
                x={x + nodeW / 2}
                y={y + nodeH + 14}
                textAnchor="middle"
                fontSize={9.5}
                fill="var(--text-muted)"
                className="font-mono"
              >
                idx {i}
              </text>

              {/* Next arrow */}
              {i < values.length - 1 && (
                <line
                  x1={x + nodeW}
                  y1={y + nodeH / 2}
                  x2={x + nodeW + gap - 2}
                  y2={y + nodeH / 2}
                  stroke="var(--text-secondary)"
                  strokeWidth={1.3}
                  markerEnd="url(#ll-arrow)"
                />
              )}
            </g>
          );
        })}

        {/* Null or Cycle back-edge */}
        {cyclePos < 0 ? (
          <g>
            <line
              x1={lastX + nodeW}
              y1={topSpace + nodeH / 2}
              x2={lastX + nodeW + 24}
              y2={topSpace + nodeH / 2}
              stroke="var(--text-secondary)"
              strokeWidth={1.3}
              markerEnd="url(#ll-arrow)"
            />
            <text
              x={lastX + nodeW + 30}
              y={topSpace + nodeH / 2 + 4}
              fontSize={11}
              fill="var(--text-muted)"
              className="font-mono"
            >
              null
            </text>
          </g>
        ) : (
          <g>
            <path
              d={`M ${lastX + nodeW / 2} ${topSpace + nodeH} L ${lastX + nodeW / 2} ${topSpace + nodeH + 34} L ${cycleTargetX} ${topSpace + nodeH + 34} L ${cycleTargetX} ${topSpace + nodeH + 2}`}
              fill="none"
              stroke="var(--hl-orange)"
              strokeWidth={1.6}
              strokeDasharray="4 2"
              markerEnd="url(#ll-cycle-arrow)"
            />
            <text
              x={(lastX + nodeW / 2 + cycleTargetX) / 2}
              y={topSpace + nodeH + 49}
              textAnchor="middle"
              fontSize={10}
              fontWeight={600}
              fill="var(--hl-orange)"
              className="font-mono"
            >
              cycle → idx {cyclePos}
            </text>
          </g>
        )}
      </svg>
    </DiagramViewport>
  );
}
