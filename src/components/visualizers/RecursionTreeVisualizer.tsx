"use client";

import { DiagramViewport } from "./DiagramViewport";

import { useMemo } from "react";
import { motion } from "framer-motion";
import type { RecursionNode, StackFrame } from "@/engine/types";

interface RecursionTreeVisualizerProps {
  callStack?: StackFrame[];
  recursionTree?: RecursionNode[];
  results?: string[];
}

interface PositionedNode {
  node: RecursionNode;
  x: number;
  y: number;
  w: number;
  h: number;
  children: PositionedNode[];
}

/**
 * Computes a clean non-overlapping top-down hierarchical tree layout
 * from a flat list of parentId-linked RecursionNodes.
 */
function layoutRecursionTree(nodes: RecursionNode[]): {
  placed: PositionedNode[];
  edges: { from: PositionedNode; to: PositionedNode }[];
  width: number;
  height: number;
} {
  if (nodes.length === 0) {
    return { placed: [], edges: [], width: 320, height: 120 };
  }

  const byId = new Map<string, RecursionNode>();
  const childrenMap = new Map<string, RecursionNode[]>();
  const roots: RecursionNode[] = [];

  for (const n of nodes) {
    byId.set(n.id, n);
  }
  for (const n of nodes) {
    if (n.parentId && byId.has(n.parentId)) {
      const list = childrenMap.get(n.parentId) ?? [];
      list.push(n);
      childrenMap.set(n.parentId, list);
    } else {
      roots.push(n);
    }
  }

  const hasSublabels = nodes.some((n) => Boolean(n.sublabel));
  const nodeW = (label: string) => Math.max(44, Math.min(116, label.length * 6.8 + 14));
  const nodeH = 22;
  const gapX = 14;
  const levelY = hasSublabels ? 56 : 48;
  const padX = 16;
  const padTop = 10;
  const padBot = hasSublabels ? 22 : 16;

  const placed: PositionedNode[] = [];
  const edges: { from: PositionedNode; to: PositionedNode }[] = [];

  const measure = (n: RecursionNode, visited: Set<string>): number => {
    if (visited.has(n.id)) return nodeW(n.label);
    visited.add(n.id);
    const kids = (childrenMap.get(n.id) ?? []).filter((c) => !visited.has(c.id));
    if (kids.length === 0) return nodeW(n.label);
    const kidsTotal = kids.reduce((sum, k) => sum + measure(k, visited), 0) + gapX * (kids.length - 1);
    return Math.max(nodeW(n.label), kidsTotal);
  };

  let maxDepth = 0;

  const place = (
    n: RecursionNode,
    leftX: number,
    subtreeW: number,
    depth: number,
    visited: Set<string>,
  ): PositionedNode => {
    visited.add(n.id);
    if (depth > maxDepth) maxDepth = depth;
    const w = nodeW(n.label);
    const x = leftX + subtreeW / 2;
    const y = padTop + depth * levelY;
    const pNode: PositionedNode = { node: n, x, y, w, h: nodeH, children: [] };
    placed.push(pNode);

    const kids = (childrenMap.get(n.id) ?? []).filter((c) => !visited.has(c.id));
    if (kids.length > 0) {
      const kidWidths = kids.map((k) => measure(k, new Set(visited)));
      const totalKidsW = kidWidths.reduce((a, b) => a + b, 0) + gapX * (kids.length - 1);
      let cursorX = x - totalKidsW / 2;
      kids.forEach((k, idx) => {
        const kw = kidWidths[idx];
        const childPos = place(k, cursorX, kw, depth + 1, visited);
        pNode.children.push(childPos);
        edges.push({ from: pNode, to: childPos });
        cursorX += kw + gapX;
      });
    }
    return pNode;
  };

  const rootWidths = roots.map((r) => measure(r, new Set()));
  const totalW = rootWidths.reduce((a, b) => a + b, 0) + gapX * Math.max(0, roots.length - 1);
  let cursor = padX;
  const globalVisited = new Set<string>();
  roots.forEach((r, idx) => {
    const rw = rootWidths[idx];
    if (!globalVisited.has(r.id)) {
      place(r, cursor, rw, 0, globalVisited);
    }
    cursor += rw + gapX;
  });

  // Shift right if any node spilled left of padX
  let minLeft = Infinity;
  let maxRight = -Infinity;
  for (const p of placed) {
    minLeft = Math.min(minLeft, p.x - p.w / 2);
    maxRight = Math.max(maxRight, p.x + p.w / 2);
  }
  const shiftX = minLeft < padX ? padX - minLeft : 0;
  if (shiftX > 0) {
    for (const p of placed) p.x += shiftX;
    maxRight += shiftX;
  }

  return {
    placed,
    edges,
    width: Math.max(totalW + padX * 2, maxRight + padX),
    height: padTop + (maxDepth + 1) * levelY - (levelY - nodeH) + padBot,
  };
}

export function RecursionTreeVisualizer({
  callStack = [],
  recursionTree = [],
  results = [],
}: RecursionTreeVisualizerProps) {
  const visibleNodes = useMemo(() => recursionTree.slice(-24), [recursionTree]);

  const layout = useMemo(() => layoutRecursionTree(visibleNodes), [visibleNodes]);

  if (!visibleNodes.length && !callStack.length && !results.length) return null;
  const focus = visibleNodes.filter((n) => n.status === "active").at(-1)?.id ?? visibleNodes.at(-1)?.id;

  const nodeStyle = (status: RecursionNode["status"], sublabel?: string) => {
    const sub = (sublabel ?? "").toUpperCase();
    if (status === "valid" || sub.includes("VALID")) {
      return { fill: "var(--hl-green-bg)", stroke: "var(--hl-green)", text: "var(--hl-green)" };
    }
    if (status === "pruned" || sub.includes("SKIP") || sub.includes("PRUNE")) {
      return { fill: "var(--hl-red-bg)", stroke: "var(--hl-red)", text: "var(--hl-red)" };
    }
    if (status === "returned" || sub.includes("BACK")) {
      return { fill: "var(--hl-purple-bg)", stroke: "var(--hl-purple)", text: "var(--hl-purple)" };
    }
    if (status === "active" || sub.includes("ADD") || sub.includes("CHOOSE")) {
      return { fill: "var(--hl-blue-bg)", stroke: "var(--hl-blue)", text: "var(--accent)" };
    }
    return { fill: "var(--bg-elevated)", stroke: "var(--border-strong)", text: "var(--text-primary)" };
  };

  return (
    <div className="space-y-2">
      {visibleNodes.length > 0 && (
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3 py-1.5 text-[11px] text-[var(--text-secondary)]">
            <span className="font-mono font-medium">Recursion Tree</span>
            <span className="font-mono tabular-nums text-[var(--text-muted)]">
              {recursionTree.length} nodes
            </span>
          </div>
          <DiagramViewport focus={focus} compact>
            <svg
              width={layout.width}
              height={layout.height}
              viewBox={`0 0 ${layout.width} ${layout.height}`}
              className="mx-auto block max-w-none select-none"
              preserveAspectRatio="xMidYMid meet"
              role="img"
              aria-label="Recursion decision tree"
            >
              <defs>
                <marker
                  id="rec-arrow"
                  viewBox="0 0 8 8"
                  refX="7"
                  refY="4"
                  markerWidth="5.5"
                  markerHeight="5.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 7 4 L 0 7 z" fill="var(--accent)" opacity={0.75} />
                </marker>
              </defs>

              {/* Directed arrow edges from parent to child */}
              {layout.edges.map(({ from, to }) => (
                <motion.line
                  key={`${from.node.id}->${to.node.id}`}
                  initial={{ opacity: 0, pathLength: 0 }}
                  animate={{ opacity: 1, pathLength: 1 }}
                  transition={{ duration: 0.25 }}
                  x1={from.x}
                  y1={from.y + from.h}
                  x2={to.x}
                  y2={to.y - 2}
                  stroke="var(--accent)"
                  strokeOpacity={0.65}
                  strokeWidth={1.4}
                  markerEnd="url(#rec-arrow)"
                />
              ))}

              {/* Node boxes */}
              {layout.placed.map(({ node, x, y, w, h }) => {
                const st = nodeStyle(node.status, node.sublabel);
                return (
                  <motion.g
                    key={node.id}
                    data-diagram-focus={focus === node.id || undefined}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2 }}
                  >
                    <rect
                      x={x - w / 2}
                      y={y}
                      width={w}
                      height={h}
                      rx={4}
                      fill={st.fill}
                      stroke={st.stroke}
                      strokeWidth={node.status === "active" || node.status === "valid" ? 1.75 : 1.1}
                    />
                    <text
                      x={x}
                      y={y + h / 2 + 3.5}
                      textAnchor="middle"
                      fill={st.text}
                      fontSize="10.5"
                      fontWeight={node.status === "active" || node.status === "valid" ? 700 : 500}
                      className="font-mono tabular-nums"
                    >
                      {node.label.length > 16 ? `${node.label.slice(0, 15)}…` : node.label}
                    </text>
                    {node.sublabel && (
                      <text
                        x={x}
                        y={y + h + 10}
                        textAnchor="middle"
                        fill={st.text}
                        fontSize="8"
                        fontWeight={600}
                        className="font-mono"
                      >
                        {node.sublabel}
                      </text>
                    )}
                  </motion.g>
                );
              })}
            </svg>
          </DiagramViewport>
        </div>
      )}

      {/* Bottom strip: Call Stack + Collected Valid Results side by side */}
      <div className={callStack.length && results.length ? "grid gap-2 md:grid-cols-2" : ""}>
        {callStack.length > 0 && (
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3 py-1.5 text-[11px] text-[var(--text-secondary)]">
              <span className="font-mono font-medium">Call Stack</span>
              <span className="font-mono tabular-nums text-[var(--text-muted)]">
                depth: {callStack.length}
              </span>
            </div>
            <div className="flex max-h-28 flex-col gap-0.5 overflow-y-auto p-1.5">
              {callStack
                .slice()
                .reverse()
                .map((frame, i) => {
                  const isActive = frame.status === "active" || i === 0;
                  return (
                    <div
                      key={frame.id}
                      className="shrink-0 rounded border px-2 py-0.5 font-mono text-[11px]"
                      style={{
                        borderColor: isActive ? "var(--hl-purple)" : "var(--border-subtle)",
                        backgroundColor: isActive ? "var(--hl-purple-bg)" : "var(--bg-elevated)",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate font-semibold text-[var(--text-primary)]">
                          {frame.label}
                        </span>
                        <span className="shrink-0 text-[10px] text-[var(--text-muted)]">
                          {frame.returnValue !== undefined ? `→ ${frame.returnValue}` : frame.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {results.length > 0 && (
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3 py-1.5 text-[11px] text-[var(--text-secondary)]">
              <span className="font-mono font-medium">Valid Results</span>
              <span className="font-mono tabular-nums text-[var(--hl-green)]">{results.length} found</span>
            </div>
            <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto p-2">
              {results.map((r, i) => (
                <span
                  key={i}
                  className="rounded border border-[var(--hl-green)] bg-[var(--hl-green-bg)] px-2 py-0.5 font-mono text-xs text-[var(--hl-green)]"
                >
                  {r}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
