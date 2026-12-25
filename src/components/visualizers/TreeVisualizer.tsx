"use client";

import { DiagramViewport, fitText } from "./DiagramViewport";

import type { Highlight } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";
import { inorderRanks } from "@/engine/simulation/layout";

interface TreeVisualizerProps {
  /** Level-order array (null for missing nodes) */
  nodes: (number | string | null)[];
  highlights?: Highlight[];
  nodeBadges?: Record<number, string>;
}

interface PositionedNode {
  index: number;
  value: number | string;
  x: number;
  y: number;
  leftIdx: number;
  rightIdx: number;
}

export function TreeVisualizer({ nodes, highlights = [], nodeBadges = {} }: TreeVisualizerProps) {
  if (!nodes || nodes.length === 0 || nodes[0] === null) {
    return (
      <div className="flex h-12 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-xs text-[var(--text-muted)]">
        Empty tree (root = null)
      </div>
    );
  }

  const hlMap = new Map<number, Highlight>();
  for (const h of highlights) {
    if (h.target === "node" && typeof h.key === "number") {
      hlMap.set(h.key, h);
    }
  }

  // Compute max depth present
  let maxDepth = 0;
  for (let i = 0; i < nodes.length; i++) {
    if (nodes[i] !== null) {
      maxDepth = Math.max(maxDepth, Math.floor(Math.log2(i + 1)));
    }
  }
  const ranks = inorderRanks(nodes);
  const badgeEntries = Object.values(nodeBadges);
  const hasBadges = badgeEntries.length > 0;
  const badgeWidth = badgeEntries.reduce(
    (w, v) => Math.max(w, Math.min(60, v.length * 6.4 + 10)),
    0,
  );
  const radius = 16;
  const slotW = hasBadges ? Math.max(54, badgeWidth + 12) : 44;
  const margin = Math.max(16, Math.ceil(badgeWidth / 2) + 8);
  const width = Math.max(160, ranks.size * slotW) + margin * 2;
  const levelH = hasBadges ? 64 : 52;
  const topPad = hasBadges ? 36 : 26;
  const height = maxDepth * levelH + topPad + radius + 16;
  const focus = [...hlMap.values()].find((h) => h.color === "blue")?.key ?? [...hlMap.keys()].at(-1) ?? 0;

  const positioned = new Map<number, PositionedNode>();
  for (let i = 0; i < nodes.length; i++) {
    const val = nodes[i];
    if (val === null || val === undefined) continue;
    const depth = Math.floor(Math.log2(i + 1));
    const rank = ranks.get(i);
    if (rank === undefined) continue;
    const x = ((rank + 0.5) / ranks.size) * (width - 2 * margin) + margin;
    const y = depth * levelH + topPad;
    positioned.set(i, {
      index: i,
      value: val,
      x,
      y,
      leftIdx: 2 * i + 1,
      rightIdx: 2 * i + 2,
    });
  }

  const list = Array.from(positioned.values());
  const unique = new Set(list.map((n) => n.value)).size === list.length;
  if (unique) list.sort((a, b) => String(a.value).localeCompare(String(b.value)));
  // Root-to-current path, so the traversal position is visible.
  const path = new Set<number>();
  if (hlMap.size > 0) {
    for (let i = Number(focus); i > 0; i = Math.floor((i - 1) / 2)) path.add(i);
  }
  const edgeStroke = (child: number) => (path.has(child) ? "var(--hl-blue)" : "var(--border-strong)");

  return (
    <DiagramViewport focus={focus}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        className="mx-auto block max-w-none"
        role="img"
        aria-label="Binary tree visualization"
      >
        {/* Edges clipped cleanly to node borders */}
        {list.map((node) => {
          const left = positioned.get(node.leftIdx);
          const right = positioned.get(node.rightIdx);
          const drawEdge = (child: PositionedNode) => {
            const dx = child.x - node.x;
            const dy = child.y - node.y;
            const len = Math.hypot(dx, dy) || 1;
            const ux = dx / len;
            const uy = dy / len;
            return (
              <line
                x1={node.x + ux * radius}
                y1={node.y + uy * radius}
                x2={child.x - ux * radius}
                y2={child.y - uy * radius}
                stroke={edgeStroke(child.index)}
                strokeWidth={path.has(child.index) ? 2.5 : 1.5}
              />
            );
          };
          return (
            <g key={`e-${node.index}`}>
              {left && drawEdge(left)}
              {right && drawEdge(right)}
            </g>
          );
        })}

        {/* Nodes */}
        {list.map((node) => {
          const hl = hlMap.get(node.index);
          const colors = hl ? getHighlightColorVar(hl.color) : null;
          const badge = nodeBadges[node.index];

          return (
            <g
              key={unique ? `v-${node.value}` : `n-${node.index}`}
              data-diagram-focus={node.index === focus || undefined}
              style={{ transform: `translate(${node.x}px, ${node.y}px)`, transition: "transform 450ms ease" }}
            >
              <title>
                {String(node.value)}
                {badge ? " · " + badge : ""}
              </title>
              <circle
                cx={0}
                cy={0}
                r={radius}
                fill={colors ? colors.bg : "var(--bg-surface)"}
                stroke={colors ? colors.stroke : "var(--border-strong)"}
                strokeWidth={colors ? 2 : 1.25}
              />
              <text
                x={0}
                y={4}
                textAnchor="middle"
                fontSize={12}
                {...fitText(String(node.value), 12, 2 * radius - 5)}
                fontWeight={600}
                fill="var(--text-primary)"
                className="font-mono"
              >
                {String(node.value)}
              </text>
              {badge && (() => {
                const bw = Math.min(60, Math.max(24, badge.length * 6.4 + 10));
                return (
                  <g>
                    <rect
                      x={-bw / 2}
                      y={-radius - 19}
                      width={bw}
                      height={14}
                      rx={4}
                      fill="var(--hl-green-bg)"
                      stroke="var(--hl-green)"
                      strokeWidth={1}
                    />
                    <text
                      x={0}
                      {...fitText(badge, 9.5, bw - 4)}
                      y={-radius - 9}
                      textAnchor="middle"
                      fontSize={9.5}
                      fontWeight={600}
                      fill="var(--hl-green)"
                      className="font-mono"
                    >
                      {badge}
                    </text>
                  </g>
                );
              })()}
            </g>
          );
        })}
      </svg>
    </DiagramViewport>
  );
}
