"use client";

import { motion } from "framer-motion";

export interface TimelineBar {
  id: string;
  start: number;
  end: number;
  label?: string;
  status?: "default" | "active" | "merged" | "new" | "burst" | "skipped";
}

export interface IntervalTimelineData {
  title?: string;
  bars: TimelineBar[];
  merged?: TimelineBar[];
  arrows?: { x: number; label: string }[];
  formula?: string;
  domain?: [number, number];
}

const BAR_COLORS: Record<NonNullable<TimelineBar["status"]>, { fill: string; stroke: string; text: string }> = {
  default: { fill: "var(--bg-elevated)", stroke: "var(--border-strong)", text: "var(--text-primary)" },
  active: { fill: "var(--hl-blue-bg)", stroke: "var(--hl-blue)", text: "var(--accent)" },
  merged: { fill: "var(--hl-green-bg)", stroke: "var(--hl-green)", text: "var(--hl-green)" },
  new: { fill: "var(--hl-purple-bg)", stroke: "var(--hl-purple)", text: "var(--hl-purple)" },
  burst: { fill: "var(--hl-orange-bg)", stroke: "var(--hl-orange)", text: "var(--hl-orange)" },
  skipped: { fill: "var(--hl-red-bg)", stroke: "var(--hl-red)", text: "var(--hl-red)" },
};

/**
 * Reusable SVG number-line interval visualizer for all Intervals problems:
 * - #228 Summary Ranges
 * - #56 Merge Intervals
 * - #57 Insert Interval
 * - #452 Minimum Number of Arrows to Burst Balloons
 */
export function IntervalTimelineVisualizer({
  title = "Intervals Timeline",
  bars,
  merged = [],
  arrows = [],
  formula,
  domain,
}: IntervalTimelineData) {
  const allBars = [...bars, ...merged];
  const minVal = domain
    ? domain[0]
    : allBars.length > 0
      ? Math.min(...allBars.map((b) => b.start))
      : 0;
  const maxVal = domain
    ? domain[1]
    : allBars.length > 0
      ? Math.max(...allBars.map((b) => b.end))
      : 10;
  const span = Math.max(1, maxVal - minVal);

  const vbW = 540;
  const padL = 32;
  const padR = 24;
  const trackW = vbW - padL - padR;
  const xOf = (v: number) => padL + ((v - minVal) / span) * trackW;

  const rowH = 24;
  const rowGap = 6;
  const topPad = 24;
  const inputH = Math.max(1, bars.length) * (rowH + rowGap);
  const axisY = topPad + inputH + 14;
  const hasMerged = merged.length > 0;
  const mergedLabelY = axisY + 28;
  const mergedTopY = mergedLabelY + 8;
  const mergedH = hasMerged ? merged.length * (rowH + rowGap) : 0;
  const vbH = axisY + (hasMerged ? 38 + mergedH : 28);

  // Build crisp evenly spaced integer axis ticks (max ~8 ticks)
  const stepTick = Math.max(1, Math.ceil(span / 8));
  const ticks: number[] = [];
  for (let v = minVal; v <= maxVal; v += stepTick) ticks.push(v);
  if (ticks[ticks.length - 1] !== maxVal) ticks.push(maxVal);

  return (
    <div className="space-y-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px]">
        <span className="font-mono font-medium text-[var(--text-secondary)]">
          {title}
        </span>
        {formula && (
          <span className="rounded bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[var(--text-primary)]">
            {formula}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="mx-auto block h-auto max-h-[280px] w-full select-none"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={title}
      >
        {/* Vertical grid guides */}
        {ticks.map((t) => (
          <line
            key={`grid-${t}`}
            x1={xOf(t)}
            y1={topPad - 8}
            x2={xOf(t)}
            y2={axisY}
            stroke="var(--border-subtle)"
            strokeWidth={0.75}
            strokeDasharray="2 3"
          />
        ))}

        {/* Input / active intervals */}
        {bars.map((bar, idx) => {
          const x1 = xOf(bar.start);
          const x2 = xOf(bar.end);
          const w = Math.max(24, x2 - x1);
          const drawX = x2 - x1 < 24 ? (x1 + x2) / 2 - 12 : x1;
          const y = topPad + idx * (rowH + rowGap);
          const st = BAR_COLORS[bar.status ?? "default"];
          const text = bar.label ?? `[${bar.start}, ${bar.end}]`;

          return (
            <motion.g
              key={bar.id}
              initial={false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              <motion.rect
                x={drawX}
                y={y}
                width={w}
                height={rowH}
                rx={4}
                fill={st.fill}
                stroke={st.stroke}
                strokeWidth={bar.status === "active" || bar.status === "new" || bar.status === "merged" ? 1.75 : 1}
                initial={false}
                animate={{ x: drawX, width: w, fill: st.fill, stroke: st.stroke }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              />
              <text
                x={drawX + w / 2}
                y={y + rowH / 2 + 3.5}
                textAnchor="middle"
                fill={st.text}
                fontSize="10"
                fontWeight={600}
                className="font-mono tabular-nums"
              >
                {text}
              </text>
            </motion.g>
          );
        })}

        {/* Vertical arrows for Burst Balloons (#452) */}
        {arrows.map((ar, idx) => {
          const ax = xOf(ar.x);
          return (
            <motion.g
              key={`arrow-${idx}-${ar.x}`}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <line
                x1={ax}
                y1={topPad - 10}
                x2={ax}
                y2={axisY + 2}
                stroke="var(--hl-red)"
                strokeWidth={1.75}
                strokeDasharray="4 2"
              />
              <polygon
                points={`${ax - 4},${topPad - 4} ${ax + 4},${topPad - 4} ${ax},${topPad - 12}`}
                fill="var(--hl-red)"
              />
              <text
                x={ax}
                y={topPad - 14}
                textAnchor="middle"
                fill="var(--hl-red)"
                fontSize="9"
                fontWeight={700}
                className="font-mono tabular-nums"
              >
                {ar.label}
              </text>
            </motion.g>
          );
        })}

        {/* Number-line axis */}
        <line
          x1={padL - 8}
          y1={axisY}
          x2={vbW - padR + 8}
          y2={axisY}
          stroke="var(--border-strong)"
          strokeWidth={1.5}
        />
        {ticks.map((t) => (
          <g key={`tick-${t}`}>
            <line
              x1={xOf(t)}
              y1={axisY - 3}
              x2={xOf(t)}
              y2={axisY + 4}
              stroke="var(--border-strong)"
              strokeWidth={1.25}
            />
            <text
              x={xOf(t)}
              y={axisY + 15}
              textAnchor="middle"
              fill="var(--text-muted)"
              fontSize="9.5"
              className="font-mono tabular-nums"
            >
              {t}
            </text>
          </g>
        ))}

        {/* Merged / Result intervals track */}
        {hasMerged && (
          <g>
            <text
              x={padL}
              y={mergedLabelY}
              fill="var(--hl-green)"
              fontSize="9.5"
              fontWeight={600}
              className="font-mono"
            >
              Merged / Output
            </text>
            {merged.map((bar, idx) => {
              const x1 = xOf(bar.start);
              const x2 = xOf(bar.end);
              const w = Math.max(28, x2 - x1);
              const drawX = x2 - x1 < 28 ? (x1 + x2) / 2 - 14 : x1;
              const y = mergedTopY + idx * (rowH + rowGap);
              const st = BAR_COLORS[bar.status ?? "merged"];
              return (
                <motion.g
                  key={bar.id}
                  initial={{ opacity: 0, scaleX: 0.8 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.25 }}
                >
                  <rect
                    x={drawX}
                    y={y}
                    width={w}
                    height={rowH}
                    rx={4}
                    fill={st.fill}
                    stroke={st.stroke}
                    strokeWidth={1.5}
                  />
                  <text
                    x={drawX + w / 2}
                    y={y + rowH / 2 + 3.5}
                    textAnchor="middle"
                    fill={st.text}
                    fontSize="10"
                    fontWeight={700}
                    className="font-mono tabular-nums"
                  >
                    {bar.label ?? `[${bar.start}, ${bar.end}]`}
                  </text>
                </motion.g>
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
}
