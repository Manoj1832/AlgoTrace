"use client";

import type { SimulationStep } from "@/engine/types";

interface InputTraceBarProps {
  input: Record<string, unknown>;
  step: SimulationStep | null;
}

const POINTER_SLOTS = [
  ["p1", "i", "l", "left", "low", "lo", "slow", "fast", "mid", "idx", "cur", "a"],
  ["p2", "j", "r", "right", "high", "hi", "b"],
  ["p3", "k", "c"],
];

function isPrimitiveArray(val: unknown): val is (number | string | boolean | null)[] {
  return (
    Array.isArray(val) &&
    val.length <= 16 &&
    val.every((x) => x === null || typeof x === "number" || typeof x === "string" || typeof x === "boolean")
  );
}

function isCompactMatrix(val: unknown, limit: number): val is (number | string)[][] {
  return (
    Array.isArray(val) &&
    val.length > 0 &&
    val.length <= limit &&
    val.every(
      (row) =>
        Array.isArray(row) &&
        row.length > 0 &&
        row.length <= limit &&
        row.every((c) => typeof c === "number" || typeof c === "string")
    )
  );
}

function isTraceableString(val: unknown): val is string {
  return typeof val === "string" && val.length > 0 && val.length <= 20;
}

/**
 * Compact always-visible bar at the top of the visualization panel showing
 * every given input parameter. Arrays AND strings render as indexed cells;
 * when 2+ sequence inputs exist, each renders on its own row with aligned
 * per-input pointer highlighting so multi-input traces stay crystal clear.
 */
export function InputTraceBar({ input, step }: InputTraceBarProps) {
  const entries = Object.entries(input);
  if (entries.length === 0) return null;

  const pointers = step?.pointers ?? {};
  const sequenceKeys = entries
    .filter(([, v]) => isPrimitiveArray(v) || isTraceableString(v))
    .map(([k]) => k);
  const hasMultipleSequences = sequenceKeys.length >= 2;

  const activePointersFor = (key: string, seqOrder: number): Map<number, string> => {
    const map = new Map<number, string>();
    // Direct key match (e.g., pointers.s or pointers.nums2)
    if (typeof pointers[key] === "number" && Number.isInteger(pointers[key]) && pointers[key] >= 0) {
      map.set(pointers[key], key);
      return map;
    }
    const slot = POINTER_SLOTS[Math.min(seqOrder, POINTER_SLOTS.length - 1)];
    for (const name of slot) {
      const idx = pointers[name];
      if (typeof idx === "number" && Number.isInteger(idx) && idx >= 0) {
        map.set(idx, name);
      }
    }
    // If secondary/tertiary input has no dedicated j/r/k pointer, mirror single i pointer
    if (map.size === 0 && typeof pointers.i === "number" && Number.isInteger(pointers.i) && pointers.i >= 0) {
      map.set(pointers.i, "i");
    }
    return map;
  };

  let seqCursor = 0;

  return (
    <div
      className="flex flex-col gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-[11px]"
      aria-label="Given input"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <span className="shrink-0 font-mono text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
          Input
        </span>
        {entries.map(([key, val]) => {
          if (isPrimitiveArray(val) || isTraceableString(val)) {
            const order = seqCursor++;
            const cells = isTraceableString(val) ? Array.from(val) : val;
            const isStr = isTraceableString(val);
            const activeMap = activePointersFor(key, order);

            return (
              <div
                key={key}
                className={`inline-flex flex-wrap items-center gap-1 font-mono ${
                  hasMultipleSequences ? "basis-full pl-1" : ""
                }`}
              >
                <span className="min-w-[44px] text-[var(--text-secondary)]">
                  {key} =
                </span>
                <span className="text-[var(--text-muted)]">{isStr ? '"' : "["}</span>
                {cells.map((item, idx) => {
                  const ptrName = activeMap.get(idx);
                  const isActive = ptrName !== undefined;
                  return (
                    <span
                      key={idx}
                      className={`relative inline-flex h-5 min-w-[20px] items-center justify-center rounded px-1 tabular-nums transition-colors ${
                        isActive
                          ? "border border-[var(--accent)] bg-[var(--hl-blue-bg)] font-semibold text-[var(--accent)]"
                          : "bg-[var(--bg-surface)] text-[var(--text-primary)]"
                      }`}
                      title={`${key}[${idx}] = ${String(item)}${ptrName ? ` (${ptrName})` : ""}`}
                    >
                      {item === null ? "null" : String(item)}
                      {isActive && hasMultipleSequences && (
                        <span className="ml-0.5 text-[8px] font-bold opacity-80">
                          {ptrName}
                        </span>
                      )}
                    </span>
                  );
                })}
                <span className="text-[var(--text-muted)]">{isStr ? '"' : "]"}</span>
              </div>
            );
          }

          const hasGrid = Array.isArray(step?.dataStructures.grid);
          if (isCompactMatrix(val, hasGrid ? 12 : 6)) {
            const activeR = typeof pointers.r === "number" ? pointers.r : typeof pointers.i === "number" ? pointers.i : -1;
            const activeC = typeof pointers.c === "number" ? pointers.c : typeof pointers.j === "number" ? pointers.j : -1;
            return (
              <details key={key} open={!hasGrid} className="max-h-36 min-w-0 max-w-full overflow-auto font-mono">
                <summary className="cursor-pointer py-0.5 text-[var(--text-secondary)]" title="Toggle the original matrix">
                  {key} · {val.length} {val.every(row=>row.length===val[0].length) ? "× "+val[0].length : "rows"}
                  {val[activeR]?.[activeC] !== undefined && ` · [${activeR},${activeC}] = ${val[activeR][activeC]}`}
                </summary>
                <div className="inline-flex flex-col gap-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1">
                  {val.map((row, r) => (
                    <div key={r} className="flex items-center gap-0.5">
                      {row.map((cell, c) => {
                        const hit = r === activeR && c === activeC;
                        return (
                          <span
                            key={c}
                            className={`inline-flex h-4 min-w-[18px] items-center justify-center rounded px-1 text-[10px] tabular-nums ${
                              hit
                                ? "bg-[var(--hl-blue-bg)] font-bold text-[var(--accent)] ring-1 ring-[var(--accent)]"
                                : "bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                            }`}
                            title={`${key}[${r}][${c}] = ${String(cell)}`}
                          >
                            {String(cell)}
                          </span>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </details>
            );
          }

          // Compact scalar / long array representation
          const formatted = (() => {
            if (typeof val === "string") return `"${val.length > 24 ? `${val.slice(0, 24)}…` : val}"`;
            if (Array.isArray(val)) {
              const s = JSON.stringify(val);
              return s.length > 36 ? `${s.slice(0, 36)}…` : s;
            }
            return String(val);
          })();

          return (
            <span key={key} className="inline-flex items-center gap-1 font-mono tabular-nums">
              <span className="text-[var(--text-secondary)]">{key} =</span>
              <span className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-medium text-[var(--text-primary)]">
                {formatted}
              </span>
            </span>
          );
        })}
      </div>
    </div>
  );
}
