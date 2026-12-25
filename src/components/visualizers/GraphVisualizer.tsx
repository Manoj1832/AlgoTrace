"use client";

import { useId } from "react";
import { dagLayers } from "@/engine/simulation/layout";
import type { Highlight } from "@/engine/types";
import { getHighlightColorVar } from "@/engine/simulation/helpers";
import { DiagramViewport, fitText } from "./DiagramViewport";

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

  const ids = nodes.map((n) => String(n.id));
  const nodeR = nodes.length <= 6 ? 20 : 17;
  // Directed acyclic graphs read left to right in dependency order; others sit on a dynamically sized circle.
  const layers = edges.length > 0 && edges.every((e) => e.directed) ? dagLayers(ids, edges) : null;

  const pos = new Map<string, { x: number; y: number }>();
  let width = 420;
  let height = 250;

  if (layers) {
    const depth = Math.max(...layers.values());
    let maxCol = 1;
    for (let d = 0; d <= depth; d++) {
      maxCol = Math.max(maxCol, ids.filter((id) => layers.get(id) === d).length);
    }
    const colGap = 116;
    const rowGap = 64;
    width = Math.max(420, depth * colGap + nodeR * 2 + 64);
    height = Math.max(240, maxCol * rowGap + 48);
    const padX = nodeR + 32;
    for (let d = 0; d <= depth; d++) {
      const column = ids.filter((id) => layers.get(id) === d);
      column.forEach((id, i) => {
        const stagger = column.length > 1 || d === 0 || d === depth ? 0 : d % 2 ? 12 : -12;
        pos.set(id, {
          x: padX + (depth ? (d * (width - padX * 2)) / depth : (width - padX * 2) / 2),
          y: (height * (i + 1)) / (column.length + 1) + stagger,
        });
      });
    }
  } else {
    const minArc = nodeR * 2 + 30;
    const radius = Math.max(88, Math.ceil((ids.length * minArc) / (2 * Math.PI)));
    width = Math.max(420, radius * 2 + nodeR * 2 + 64);
    height = Math.max(250, radius * 2 + nodeR * 2 + 52);
    const cx = width / 2;
    const cy = height / 2;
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

      <DiagramViewport focus={hlMap.keys().next().value}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          className="mx-auto block h-auto max-h-[240px] w-full max-w-full"
          style={nodes.length > 7 ? { minWidth: `${Math.round(width * 0.8)}px` } : undefined}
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

          {/* Edges clipped cleanly at both source & destination borders */}
          {edges.map((e, i) => {
            const p1 = pos.get(String(e.from));
            const p2 = pos.get(String(e.to));
            if (!p1 || !p2) return null;
            const from = String(e.from), to = String(e.to);
            const explicit = highlights.find((h) => h.target === "edge" && (h.key === `${from}-${to}` || (!e.directed && h.key === `${to}-${from}`)));
            const color = explicit?.color ?? (hlMap.has(from) && hlMap.has(to) ? "blue" : null);
            const stroke = color ? getHighlightColorVar(color).stroke : "var(--border-strong)";
            // Bend opposite directed edges (and offset slightly for parallel edges) so lines & weights never overlap.
            const hasReverse = e.directed && edges.some((o) => String(o.from) === to && String(o.to) === from);
            const bend = hasReverse ? 22 : 0;
            const len = Math.hypot(p2.x - p1.x, p2.y - p1.y) || 1;
            const nx = -(p2.y - p1.y) / len;
            const ny = (p2.x - p1.x) / len;
            const qx = (p1.x + p2.x) / 2 + nx * bend;
            const qy = (p1.y + p2.y) / 2 + ny * bend;
            const headLen = Math.hypot(qx - p1.x, qy - p1.y) || 1;
            const sx = p1.x + ((qx - p1.x) / headLen) * nodeR;
            const sy = p1.y + ((qy - p1.y) / headLen) * nodeR;
            const tailLen = Math.hypot(p2.x - qx, p2.y - qy) || 1;
            const ex = p2.x - ((p2.x - qx) / tailLen) * nodeR;
            const ey = p2.y - ((p2.y - qy) / tailLen) * nodeR;
            const wOffset = hasReverse ? 0 : (i % 2 === 0 ? 1 : -1) * 10;
            const mx = (p1.x + 2 * qx + p2.x) / 4 + nx * wOffset;
            const my = (p1.y + 2 * qy + p2.y) / 4 + ny * wOffset;
            const wText = e.weight !== undefined ? String(e.weight) : "";
            const wBox = Math.max(22, wText.length * 6.8 + 10);
            return (
              <g key={`e-${i}`}>
                <path
                  d={`M ${sx} ${sy} Q ${qx} ${qy} ${ex} ${ey}`}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={color ? 2.5 : 1.5}
                  markerEnd={e.directed ? `url(#${arrowId})` : undefined}
                />
                {e.weight !== undefined && (
                  <g>
                    <rect
                      x={mx - wBox / 2}
                      y={my - 8}
                      width={wBox}
                      height={16}
                      rx={4}
                      fill="var(--bg-surface)"
                      stroke="var(--border-subtle)"
                      strokeWidth={1}
                    />
                    <text
                      x={mx}
                      y={my + 3}
                      textAnchor="middle"
                      fontSize={9.5}
                      fontWeight={600}
                      fill="var(--text-secondary)"
                      className="font-mono tabular-nums"
                    >
                      {wText}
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
            const label = n.label ?? String(n.id);
            return (
              <g key={`n-${n.id}`} data-diagram-focus={hl ? true : undefined}>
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
                  {...fitText(label, 12, nodeR * 2 - 6)}
                  fontWeight={600}
                  fill={colors ? colors.stroke : "var(--text-primary)"}
                  className="font-mono tabular-nums"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </DiagramViewport>
    </div>
  );
}
