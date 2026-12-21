"use client";

import type { Highlight } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";

export interface GraphNode {
  id: string | number;
  label?: string;
}

export interface GraphEdge {
  from: string | number;
  to: string | number;
  weight?: string | number;
  directed?: boolean;
}

interface GraphVisualizerProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  highlights?: Highlight[];
  title?: string;
}

/**
 * Responsive circular SVG Graph visualizer:
 * - Automatically places nodes evenly on a clean circle so nothing overlaps
 * - Scales smoothly to fit container width & max-h-[260px] with zero overflow/underflow
 * - Supports directed arrows, edge weights, and highlighted active/visited nodes
 */
export function GraphVisualizer({
  nodes,
  edges,
  highlights = [],
  title = "Graph",
}: GraphVisualizerProps) {
  if (!nodes || nodes.length === 0) {
    return (
      <div className="flex h-28 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] font-mono text-xs text-[var(--text-muted)]">
        Empty graph
      </div>
    );
  }

  const width = 420;
  const height = 240;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(width, height) * 0.34;
  const nodeR = nodes.length <= 6 ? 20 : 16;

  const pos = new Map<string, { x: number; y: number }>();
  nodes.forEach((n, idx) => {
    const angle = (2 * Math.PI * idx) / nodes.length - Math.PI / 2;
    pos.set(String(n.id), {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    });
  });

  const hlMap = new Map<string, Highlight>();
  for (const h of highlights) {
    if (h.target === "node" || h.target === "array") {
      hlMap.set(String(h.key), h);
    }
  }

  return (
    <div className="flex w-full flex-col rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
      <div className="mb-1.5 flex shrink-0 items-center justify-between px-1 text-[11px] text-[var(--text-secondary)]">
        <span className="font-mono font-medium">{title}</span>
        <span className="font-mono tabular-nums text-[var(--text-muted)]">
          {nodes.length} nodes · {edges.length} edges
        </span>
      </div>

      <div className="flex w-full items-center justify-center overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          className="block h-auto max-h-[240px] w-full max-w-full"
          role="img"
          aria-label={`${title} graph visualization`}
        >
          <defs>
            <marker
              id="graph-arrow"
              markerWidth="8"
              markerHeight="8"
              refX="23"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill="var(--text-secondary)" />
            </marker>
          </defs>

          {/* Edges */}
          {edges.map((e, i) => {
            const p1 = pos.get(String(e.from));
            const p2 = pos.get(String(e.to));
            if (!p1 || !p2) return null;
            const mx = (p1.x + p2.x) / 2;
            const my = (p1.y + p2.y) / 2;
            return (
              <g key={`e-${i}`}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke="var(--border-strong)"
                  strokeWidth={1.6}
                  markerEnd={e.directed ? "url(#graph-arrow)" : undefined}
                />
                {e.weight !== undefined && (
                  <g>
                    <rect
                      x={mx - 12}
                      y={my - 9}
                      width={24}
                      height={16}
                      rx={3}
                      fill="var(--bg-surface)"
                      stroke="var(--border-subtle)"
                      strokeWidth={1}
                    />
                    <text
                      x={mx}
                      y={my + 2.5}
                      textAnchor="middle"
                      fontSize={9.5}
                      fontWeight={500}
                      fill="var(--text-secondary)"
                      className="font-mono tabular-nums"
                    >
                      {String(e.weight)}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map((n, idx) => {
            const p = pos.get(String(n.id));
            if (!p) return null;
            const hl = hlMap.get(String(n.id)) ?? hlMap.get(String(idx));
            const colors = hl ? getHighlightColorVar(hl.color) : null;
            return (
              <g key={`n-${n.id}`}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={nodeR}
                  fill={colors ? colors.bg : "var(--bg-surface)"}
                  stroke={colors ? colors.stroke : "var(--border-strong)"}
                  strokeWidth={colors ? 2 : 1.4}
                />
                <text
                  x={p.x}
                  y={p.y + 4}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={600}
                  fill={colors ? colors.stroke : "var(--text-primary)"}
                  className="font-mono tabular-nums"
                >
                  {n.label ?? String(n.id)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
