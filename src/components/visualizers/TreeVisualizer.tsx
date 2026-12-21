"use client";

import type { Highlight } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";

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

export function TreeVisualizer({
  nodes,
  highlights = [],
  nodeBadges = {},
}: TreeVisualizerProps) {
  if (!nodes || nodes.length === 0 || nodes[0] === null) {
    return (
      <div className="flex h-36 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-xs text-[var(--text-muted)]">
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
  const width = Math.max(380, Math.pow(2, maxDepth) * 68);
  const levelH = 62;
  const height = (maxDepth + 1) * levelH + 40;
  const radius = 19;

  const positioned = new Map<number, PositionedNode>();
  for (let i = 0; i < nodes.length; i++) {
    const val = nodes[i];
    if (val === null || val === undefined) continue;
    const depth = Math.floor(Math.log2(i + 1));
    const posInLevel = i - (Math.pow(2, depth) - 1);
    const slots = Math.pow(2, depth);
    const x = ((posInLevel + 0.5) / slots) * (width - 40) + 20;
    const y = depth * levelH + 30;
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

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        className="mx-auto block h-auto max-h-[250px] w-full max-w-full"
        role="img"
        aria-label="Binary tree visualization"
      >
        {/* Edges */}
        {list.map((node) => {
          const left = positioned.get(node.leftIdx);
          const right = positioned.get(node.rightIdx);
          return (
            <g key={`e-${node.index}`}>
              {left && (
                <line
                  x1={node.x}
                  y1={node.y}
                  x2={left.x}
                  y2={left.y}
                  stroke="var(--border-strong)"
                  strokeWidth={1.5}
                />
              )}
              {right && (
                <line
                  x1={node.x}
                  y1={node.y}
                  x2={right.x}
                  y2={right.y}
                  stroke="var(--border-strong)"
                  strokeWidth={1.5}
                />
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {list.map((node) => {
          const hl = hlMap.get(node.index);
          const colors = hl ? getHighlightColorVar(hl.color) : null;
          const badge = nodeBadges[node.index];

          return (
            <g key={`n-${node.index}`}>
              <circle
                cx={node.x}
                cy={node.y}
                r={radius}
                fill={colors ? colors.bg : "var(--bg-surface)"}
                stroke={colors ? colors.stroke : "var(--border-strong)"}
                strokeWidth={colors ? 2 : 1.25}
              />
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                fontSize={12.5}
                fontWeight={600}
                fill="var(--text-primary)"
                className="font-mono"
              >
                {String(node.value)}
              </text>
              {badge && (
                <g>
                  <rect
                    x={node.x + 12}
                    y={node.y - 24}
                    width={Math.max(22, badge.length * 6.5 + 8)}
                    height={16}
                    rx={3}
                    fill="var(--hl-green-bg)"
                    stroke="var(--hl-green)"
                    strokeWidth={1}
                  />
                  <text
                    x={node.x + 12 + Math.max(22, badge.length * 6.5 + 8) / 2}
                    y={node.y - 13}
                    textAnchor="middle"
                    fontSize={9.5}
                    fontWeight={600}
                    fill="var(--hl-green)"
                    className="font-mono"
                  >
                    {badge}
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
