"use client";

import { motion } from "framer-motion";

export interface WaterBarsData {
  heights: number[];
  /** For Trapping Rain Water: per-bar trapped water depth (0 if none) */
  trapped?: number[];
  /** For Container With Most Water: active container span & water level */
  container?: { l: number; r: number; level: number } | null;
  l: number;
  r: number;
  formula?: string;
  title?: string;
  metricLabel?: string;
  metricValue?: number;
}

/**
 * Responsive SVG elevation bars + transparent glass-blue water visualizer
 * for #42 Trapping Rain Water and #11 Container With Most Water.
 */
export function WaterBarsVisualizer({
  heights,
  trapped = [],
  container = null,
  l,
  r,
  formula,
  title = "Elevation Map",
  metricLabel,
  metricValue,
}: WaterBarsVisualizerProps) {
  if (!heights || heights.length === 0) return null;

  const maxH = Math.max(
    1,
    ...heights,
    ...heights.map((h, i) => h + (trapped[i] ?? 0))
  );
  const n = heights.length;
  const width = 460;
  const height = 215;
  const padL = 24;
  const padR = 24;
  const padT = 20;
  const padB = 40;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const gap = Math.max(3, Math.min(8, Math.floor(plotW / (n * 5))));
  const barW = Math.max(14, (plotW - gap * (n - 1)) / n);
  const scaleY = (v: number) => (v / maxH) * plotH;
  const barX = (i: number) => padL + i * (barW + gap);

  return (
    <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-[var(--text-secondary)]">
        <span className="font-mono font-medium">{title}</span>
        {metricLabel !== undefined && metricValue !== undefined && (
          <span className="rounded bg-[var(--accent-soft)] px-2 py-0.5 font-mono font-semibold tabular-nums text-[var(--accent)]">
            {metricLabel} = {metricValue}
          </span>
        )}
      </div>

      <div className="flex w-full items-center justify-center overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          className="block h-auto max-h-[215px] w-full max-w-full"
          role="img"
          aria-label={title}
        >
          {/* Baseline */}
          <line
            x1={padL - 4}
            y1={padT + plotH}
            x2={width - padR + 4}
            y2={padT + plotH}
            stroke="var(--border-strong)"
            strokeWidth={1.5}
          />

          {/* Glass-blue water region for Container With Most Water */}
          {container && container.r > container.l && container.level > 0 && (
            <g>
              <motion.rect
                initial={{ opacity: 0 }}
                animate={{
                  opacity: 1,
                  x: barX(container.l) + barW,
                  width: Math.max(0, barX(container.r) - (barX(container.l) + barW)),
                  y: padT + plotH - scaleY(container.level),
                  height: scaleY(container.level),
                }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                fill="rgba(59, 130, 246, 0.28)"
              />
              <motion.line
                animate={{
                  x1: barX(container.l) + barW,
                  x2: barX(container.r),
                  y1: padT + plotH - scaleY(container.level),
                  y2: padT + plotH - scaleY(container.level),
                }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                stroke="#2563eb"
                strokeWidth={2}
                strokeDasharray="4 2"
              />
            </g>
          )}

          {/* Buildings & per-bar trapped glass-blue water */}
          {heights.map((h, i) => {
            const x = barX(i);
            const bH = scaleY(h);
            const wH = scaleY(trapped[i] ?? 0);
            const isL = i === l;
            const isR = i === r;
            const isWall = isL || isR;

            return (
              <g key={i}>
                {/* Trapped glass-blue water sitting above bar */}
                {wH > 0 && (
                  <g>
                    <motion.rect
                      initial={{ opacity: 0, height: 0 }}
                      animate={{
                        opacity: 1,
                        y: padT + plotH - bH - wH,
                        height: wH,
                      }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      x={x}
                      width={barW}
                      fill="rgba(59, 130, 246, 0.32)"
                      stroke="#3b82f6"
                      strokeWidth={0.8}
                    />
                    <text
                      x={x + barW / 2}
                      y={padT + plotH - bH - wH / 2 + 3.5}
                      textAnchor="middle"
                      fontSize={9}
                      fontWeight={600}
                      fill="#1d4ed8"
                      className="font-mono tabular-nums"
                    >
                      +{trapped[i]}
                    </text>
                  </g>
                )}

                {/* Building bar */}
                <rect
                  x={x}
                  y={padT + plotH - bH}
                  width={barW}
                  height={Math.max(bH, 2)}
                  rx={2}
                  fill={isWall ? "var(--accent-tint)" : "var(--bg-elevated)"}
                  stroke={isWall ? "var(--accent)" : "var(--border-strong)"}
                  strokeWidth={isWall ? 1.8 : 1}
                />

                {/* Height value label */}
                <text
                  x={x + barW / 2}
                  y={padT + plotH - bH - (wH > 0 ? wH + 4 : 4)}
                  textAnchor="middle"
                  fontSize={9.5}
                  fontWeight={isWall ? 600 : 400}
                  fill={isWall ? "var(--accent)" : "var(--text-muted)"}
                  className="font-mono tabular-nums"
                >
                  {h}
                </text>

                {/* Index below baseline */}
                <text
                  x={x + barW / 2}
                  y={padT + plotH + 12}
                  textAnchor="middle"
                  fontSize={9}
                  fill="var(--text-muted)"
                  className="font-mono tabular-nums"
                >
                  {i}
                </text>

                {/* Pointer marker (l / r) */}
                {(isL || isR) && (
                  <g>
                    <line
                      x1={x + barW / 2}
                      y1={padT + plotH + 24}
                      x2={x + barW / 2}
                      y2={padT + plotH + 16}
                      stroke="var(--accent)"
                      strokeWidth={1.8}
                    />
                    <text
                      x={x + barW / 2}
                      y={padT + plotH + 34}
                      textAnchor="middle"
                      fontSize={10.5}
                      fontWeight={600}
                      fill="var(--accent)"
                      className="font-mono"
                    >
                      {isL && isR ? "l,r" : isL ? "l" : "r"}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Live formula execution bar */}
      {formula && (
        <div className="mt-1.5 rounded bg-[var(--accent-soft)] px-2.5 py-1 text-center font-mono text-[11px] font-medium tabular-nums text-[var(--accent)]">
          {formula}
        </div>
      )}
    </div>
  );
}

type WaterBarsVisualizerProps = WaterBarsData;
