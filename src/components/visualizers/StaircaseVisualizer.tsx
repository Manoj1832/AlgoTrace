"use client";

import { motion } from "framer-motion";

export interface StaircaseData {
  n: number;
  dp: (number | null)[];
  currentStep?: number;
  fromSteps?: number[];
  done?: boolean;
  formula?: string;
}

/**
 * Architectural SVG staircase visualizer for Climbing Stairs (#70).
 * Displays each step riser with its DP ways count, +1 / +2 jump arcs,
 * and a smoothly animated climber marker.
 */
export function StaircaseVisualizer({
  n,
  dp,
  currentStep = -1,
  fromSteps = [],
  done = false,
  formula,
}: StaircaseData) {
  const count = Math.max(1, n + 1); // steps 0..n
  const stepW = 54;
  const stepH = Math.max(16, Math.min(26, Math.floor(150 / count)));
  const padX = 28;
  const padTop = 44;
  const padBot = 28;
  const maxRise = count * stepH;
  const vbW = padX * 2 + count * stepW;
  const vbH = padTop + maxRise + padBot;
  const groundY = padTop + maxRise;

  const topCenter = (i: number) => ({
    x: padX + i * stepW + stepW / 2,
    y: groundY - (i + 1) * stepH,
  });

  const activeIdx = currentStep >= 0 && currentStep < count ? currentStep : done ? n : 0;
  const climberPos = topCenter(activeIdx);

  return (
    <div className="space-y-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
      <div className="flex items-center justify-between px-1 text-[11px]">
        <span className="font-mono font-medium text-[var(--text-secondary)]">
          Staircase (0 → {n})
        </span>
        {formula && (
          <span className="rounded bg-[var(--bg-elevated)] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[var(--text-primary)]">
            {formula}
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="mx-auto block h-auto max-h-[240px] w-full select-none"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`Climbing stairs visualization for ${n} steps`}
      >
        {/* Ground baseline */}
        <line
          x1={padX - 10}
          y1={groundY}
          x2={vbW - padX + 10}
          y2={groundY}
          stroke="var(--border-strong)"
          strokeWidth={1.5}
        />

        {/* Jump arcs from i-1 and i-2 into currentStep */}
        {currentStep >= 1 &&
          fromSteps.map((from) => {
            if (from < 0 || from >= count || from >= currentStep) return null;
            const p1 = topCenter(from);
            const p2 = topCenter(currentStep);
            const diff = currentStep - from;
            const midX = (p1.x + p2.x) / 2;
            const arcY = Math.min(p1.y, p2.y) - (diff === 2 ? 32 : 20);
            return (
              <g key={`arc-${from}-${currentStep}`}>
                <motion.path
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  d={`M ${p1.x} ${p1.y - 6} Q ${midX} ${arcY} ${p2.x} ${p2.y - 6}`}
                  fill="none"
                  stroke={diff === 2 ? "var(--hl-orange)" : "var(--accent)"}
                  strokeWidth={1.75}
                  strokeDasharray="4 3"
                />
                <text
                  x={midX}
                  y={arcY + 9}
                  textAnchor="middle"
                  fill={diff === 2 ? "var(--hl-orange)" : "var(--accent)"}
                  fontSize="10"
                  fontWeight={600}
                  className="font-mono tabular-nums"
                >
                  +{diff}
                </text>
              </g>
            );
          })}

        {/* Stair blocks */}
        {Array.from({ length: count }, (_, i) => {
          const x = padX + i * stepW;
          const h = (i + 1) * stepH;
          const y = groundY - h;
          const val = dp[i];
          const isCur = i === currentStep && !done;
          const isFrom = fromSteps.includes(i);
          const isGoal = done && i === n;

          const fill = isGoal
            ? "var(--hl-green-bg)"
            : isCur
              ? "var(--hl-blue-bg)"
              : isFrom
                ? "var(--hl-yellow-bg)"
                : "var(--bg-elevated)";
          const stroke = isGoal
            ? "var(--hl-green)"
            : isCur
              ? "var(--hl-blue)"
              : isFrom
                ? "var(--hl-yellow)"
                : "var(--border-subtle)";

          return (
            <g key={i}>
              <motion.rect
                x={x}
                y={y}
                width={stepW - 2}
                height={h}
                rx={2}
                fill={fill}
                stroke={stroke}
                strokeWidth={isCur || isGoal || isFrom ? 1.75 : 1}
                initial={false}
                animate={{ fill, stroke }}
                transition={{ duration: 0.22 }}
              />
              {/* Tread highlight */}
              <line
                x1={x}
                y1={y + 0.75}
                x2={x + stepW - 2}
                y2={y + 0.75}
                stroke={isGoal ? "var(--hl-green)" : isCur ? "var(--hl-blue)" : "var(--border-strong)"}
                strokeWidth={2}
              />
              {/* Ways count inside the step */}
              {val !== null && val !== undefined && (
                <text
                  x={x + (stepW - 2) / 2}
                  y={y + Math.min(h / 2 + 4, 18)}
                  textAnchor="middle"
                  fill={isGoal ? "var(--hl-green)" : "var(--text-primary)"}
                  fontSize="12"
                  fontWeight={700}
                  className="font-mono tabular-nums"
                >
                  {val}
                </text>
              )}
              {/* Step index below ground */}
              <text
                x={x + (stepW - 2) / 2}
                y={groundY + 15}
                textAnchor="middle"
                fill={isCur || isGoal ? "var(--text-primary)" : "var(--text-muted)"}
                fontSize="10"
                fontWeight={isCur || isGoal ? 600 : 400}
                className="font-mono tabular-nums"
              >
                {i === 0 ? "start" : `s${i}`}
              </text>
            </g>
          );
        })}

        {/* Animated climber marker */}
        <motion.g
          initial={false}
          animate={{ x: climberPos.x, y: climberPos.y - 12 }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
        >
          <circle
            r={6.5}
            fill={done ? "var(--hl-green)" : "var(--accent)"}
            stroke="var(--bg-surface)"
            strokeWidth={1.5}
          />
          <circle cx={0} cy={-10} r={3.2} fill={done ? "var(--hl-green)" : "var(--accent)"} />
        </motion.g>
      </svg>
    </div>
  );
}
