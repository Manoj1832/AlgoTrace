"use client";

import { motion } from "framer-motion";

export interface HouseRowData {
  values: number[];
  currentIndex?: number;
  robbed?: number[];
  skipped?: number[];
  formula?: string;
  prev1?: number;
  prev2?: number;
  done?: boolean;
}

/**
 * Architectural SVG row of houses for House Robber (#198).
 * Highlights robbed houses in green, skipped/adjacent-blocked in red/muted,
 * and the currently evaluated house in royal blue with live take-vs-skip readout.
 */
export function HouseRowVisualizer({
  values,
  currentIndex = -1,
  robbed = [],
  skipped = [],
  formula,
  prev1,
  prev2,
  done = false,
}: HouseRowData) {
  const n = Math.max(1, values.length);
  const houseW = 58;
  const gap = 16;
  const padX = 24;
  const roofH = 26;
  const bodyH = 44;
  const padTop = 28;
  const padBot = 34;
  const vbW = padX * 2 + n * houseW + (n - 1) * gap;
  const vbH = padTop + roofH + bodyH + padBot;
  const baseY = padTop + roofH + bodyH;

  const robbedSet = new Set(robbed);
  const skippedSet = new Set(skipped);

  return (
    <div className="space-y-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px]">
        <span className="font-mono font-medium text-[var(--text-secondary)]">
          Street ({values.length} houses)
        </span>
        <div className="flex items-center gap-2 font-mono tabular-nums text-[var(--text-muted)]">
          {prev2 !== undefined && <span>prev2=${prev2}</span>}
          {prev1 !== undefined && <span>prev1=${prev1}</span>}
          {formula && (
            <span className="rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[var(--text-primary)]">
              {formula}
            </span>
          )}
        </div>
      </div>

      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        className="mx-auto block h-auto max-h-[210px] w-full select-none"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={`House row visualization with ${values.length} houses`}
      >
        {/* Street ground line */}
        <line
          x1={padX - 10}
          y1={baseY}
          x2={vbW - padX + 10}
          y2={baseY}
          stroke="var(--border-strong)"
          strokeWidth={1.5}
        />

        {values.map((val, i) => {
          const x = padX + i * (houseW + gap);
          const cx = x + houseW / 2;
          const roofTopY = padTop;
          const wallTopY = padTop + roofH;

          const isCur = i === currentIndex && !done;
          const isRob = robbedSet.has(i);
          const isSkip = skippedSet.has(i);

          const fill = isRob
            ? "var(--hl-green-bg)"
            : isCur
              ? "var(--hl-blue-bg)"
              : isSkip
                ? "var(--hl-red-bg)"
                : "var(--bg-elevated)";
          const stroke = isRob
            ? "var(--hl-green)"
            : isCur
              ? "var(--hl-blue)"
              : isSkip
                ? "var(--hl-red)"
                : "var(--border-subtle)";

          const badge = isRob ? "ROB" : isSkip ? "SKIP" : isCur ? "CHECK" : "";

          return (
            <g key={i}>
              {/* Roof triangle */}
              <motion.polygon
                points={`${x - 4},${wallTopY} ${cx},${roofTopY} ${x + houseW + 4},${wallTopY}`}
                fill={fill}
                stroke={stroke}
                strokeWidth={isCur || isRob || isSkip ? 1.75 : 1.1}
                strokeLinejoin="round"
                initial={false}
                animate={{ fill, stroke }}
                transition={{ duration: 0.2 }}
              />
              {/* House body */}
              <motion.rect
                x={x}
                y={wallTopY}
                width={houseW}
                height={bodyH}
                rx={2}
                fill={fill}
                stroke={stroke}
                strokeWidth={isCur || isRob || isSkip ? 1.75 : 1.1}
                initial={false}
                animate={{ fill, stroke }}
                transition={{ duration: 0.2 }}
              />
              {/* Value inside house */}
              <text
                x={cx}
                y={wallTopY + 26}
                textAnchor="middle"
                fill={isRob ? "var(--hl-green)" : isSkip ? "var(--text-muted)" : "var(--text-primary)"}
                fontSize="13"
                fontWeight={700}
                className="font-mono tabular-nums"
              >
                ${val}
              </text>
              {/* Small door */}
              <rect
                x={cx - 6}
                y={baseY - 10}
                width={12}
                height={10}
                rx={1}
                fill="none"
                stroke={stroke}
                strokeWidth={1}
              />
              {/* Index / status label below street */}
              <text
                x={cx}
                y={baseY + 14}
                textAnchor="middle"
                fill={isCur ? "var(--accent)" : "var(--text-muted)"}
                fontSize="10"
                fontWeight={isCur ? 600 : 400}
                className="font-mono tabular-nums"
              >
                {isCur ? `↑ h${i}` : `h${i}`}
              </text>
              {badge && (
                <text
                  x={cx}
                  y={baseY + 27}
                  textAnchor="middle"
                  fill={isRob ? "var(--hl-green)" : isSkip ? "var(--hl-red)" : "var(--accent)"}
                  fontSize="9"
                  fontWeight={700}
                  className="font-mono"
                >
                  {badge}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
