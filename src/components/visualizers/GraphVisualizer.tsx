"use client";

import { useId } from "react";
import { dagLayers } from "@/engine/simulation/layout";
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
  const arrowId = useId();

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
  const ids = nodes.map((n) => String(n.id));
  // Directed acyclic graphs read left to right in dependency order; others sit on a circle.
  const layers = edges.length > 0 && edges.every((e) => e.directed) ? dagLayers(ids, edges) : null;
  if (layers) {
    const depth = Math.max(...layers.values());
    for (let d = 0; d <= depth; d++) {
      const column = ids.filter((id) => layers.get(id) === d);
      column.forEach((id, i) => {
        pos.set(id, {
          x: 30 + (depth ? (d * (width - 60)) / depth : (width - 60) / 2),
          // Slight stagger keeps straight chains from hiding skip-layer edges.
          y: (height * (i + 1)) / (column.length + 1) + (d % 2 ? 14 : -14),
        });
      });
    }
  } else {
    ids.forEach((id, i) => {
      const angle = (2 * Math.PI * i) / ids.length - Math.PI / 2;
      pos.set(id, { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) });
    });
  }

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
              id={arrowId}
              markerWidth="8"
              markerHeight="8"
              refX={7}
              refY="3.5"
              orient="auto"
              markerUnits="userSpaceOnUse"
            >
              <polygon points="0 0, 7 3.5, 0 7" fill="context-stroke" />
            </marker>
          </defs>

          {/* Edges */}
          {edges.map((e, i) => {
            const p1 = pos.get(String(e.from));
            const p2 = pos.get(String(e.to));
            if (!p1 || !p2) return null;
            const from = String(e.from), to = String(e.to);
            const explicit = highlights.find((h) => h.target === "edge" && (h.key === `${from}-${to}` || (!e.directed && h.key === `${to}-${from}`)));
            const color = explicit?.color ?? (hlMap.has(from) && hlMap.has(to) ? "blue" : null);
            const stroke = color ? getHighlightColorVar(color).stroke : "var(--border-strong)";
            // Bend only when the reverse edge exists, so the pair does not overlap.
            const bend = e.directed && edges.some((o) => String(o.from) === to && String(o.to) === from) ? 18 : 0;
            const len = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
            const qx = (p1.x + p2.x) / 2 - ((p2.y - p1.y) / len) * bend;
            const qy = (p1.y + p2.y) / 2 + ((p2.x - p1.x) / len) * bend;
            // Stop at the circle border so the arrowhead stays visible.
            const tail = Math.hypot(p2.x - qx, p2.y - qy) || 1;
            const ex = p2.x - ((p2.x - qx) / tail) * nodeR;
            const ey = p2.y - ((p2.y - qy) / tail) * nodeR;
            const mx = (p1.x + 2 * qx + p2.x) / 4;
            const my = (p1.y + 2 * qy + p2.y) / 4;
            return (
              <g key={`e-${i}`}>
                <path
                  d={`M ${p1.x} ${p1.y} Q ${qx} ${qy} ${ex} ${ey}`}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={color ? 2.6 : 1.6}
                  markerEnd={e.directed ? `url(#${arrowId})` : undefined}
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
