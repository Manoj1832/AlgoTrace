"use client";

interface StationItem {
  idx: number;
  gas: number;
  cost: number;
  diff: number;
}

interface CircularRouteVisualizerProps {
  stations: StationItem[];
  currentIdx: number;
  startIdx: number;
  tank: number;
  total: number;
  resetTriggered?: boolean;
  found?: boolean;
}

/**
 * Responsive circular SVG ring for #134 Gas Station.
 * Shows clockwise travel arrows, per-station gas/cost/diff, start marker,
 * greedy reset state (start = i + 1), and live tank/total center readout.
 */
export function CircularRouteVisualizer({
  stations,
  currentIdx,
  startIdx,
  tank,
  total,
  resetTriggered = false,
  found = false,
}: CircularRouteVisualizerProps) {
  const n = stations.length;
  const width = 420;
  const height = 240;
  const cx = width / 2;
  const cy = height / 2;
  const ringR = 82;

  if (n === 0) return null;

  const pos = stations.map((_, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    return {
      x: cx + ringR * Math.cos(angle),
      y: cy + ringR * Math.sin(angle),
    };
  });

  return (
    <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
      <div className="mb-1 flex items-center justify-between px-1 text-[11px] text-[var(--text-secondary)]">
        <span className="font-mono font-medium">Circular Gas Route (clockwise)</span>
        <span className="font-mono tabular-nums text-[var(--text-muted)]">
          start = {startIdx} · tank = {tank}
        </span>
      </div>

      <div className="flex w-full items-center justify-center overflow-hidden">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid meet"
          className="block h-auto max-h-[235px] w-full max-w-full"
          role="img"
          aria-label="Circular gas station route visualization"
        >
          {/* Base circular track */}
          <circle
            cx={cx}
            cy={cy}
            r={ringR}
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth={2}
            strokeDasharray="5 4"
          />

          {/* Center live readout */}
          <text
            x={cx}
            y={cy - 10}
            textAnchor="middle"
            fontSize={11}
            fontWeight={600}
            fill={found ? "var(--hl-green)" : resetTriggered ? "var(--hl-red)" : "var(--text-primary)"}
            className="font-mono tabular-nums"
          >
            {found
              ? `start = ${startIdx}`
              : resetTriggered
                ? `reset → i+1 (${startIdx})`
                : `tank = ${tank}`}
          </text>
          <text
            x={cx}
            y={cy + 8}
            textAnchor="middle"
            fontSize={10}
            fill="var(--text-muted)"
            className="font-mono tabular-nums"
          >
            total = {total}
          </text>

          {/* Station nodes */}
          {stations.map((st, i) => {
            const p = pos[i];
            const isCur = i === currentIdx;
            const isStart = i === startIdx;
            const stroke =
              found && isStart
                ? "var(--hl-green)"
                : resetTriggered && isCur
                  ? "var(--hl-red)"
                  : isCur
                    ? "var(--hl-blue)"
                    : isStart
                      ? "var(--hl-purple)"
                      : "var(--border-strong)";
            const fill =
              found && isStart
                ? "var(--hl-green-bg)"
                : resetTriggered && isCur
                  ? "var(--hl-red-bg)"
                  : isCur
                    ? "var(--hl-blue-bg)"
                    : isStart
                      ? "var(--hl-purple-bg)"
                      : "var(--bg-surface)";
            const diffStr = st.diff >= 0 ? `+${st.diff}` : String(st.diff);

            return (
              <g key={st.idx}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={22}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isCur || isStart ? 2.2 : 1.2}
                />
                <text
                  x={p.x}
                  y={p.y - 3}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={600}
                  fill="var(--text-primary)"
                  className="font-mono tabular-nums"
                >
                  #{st.idx}
                </text>
                <text
                  x={p.x}
                  y={p.y + 10}
                  textAnchor="middle"
                  fontSize={9.5}
                  fontWeight={600}
                  fill={st.diff >= 0 ? "var(--hl-green)" : "var(--hl-red)"}
                  className="font-mono tabular-nums"
                >
                  {diffStr}
                </text>
                {isStart && (
                  <text
                    x={p.x}
                    y={p.y - 26}
                    textAnchor="middle"
                    fontSize={8.5}
                    fontWeight={600}
                    fill={found ? "var(--hl-green)" : "var(--hl-purple)"}
                    className="font-mono"
                  >
                    START
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
