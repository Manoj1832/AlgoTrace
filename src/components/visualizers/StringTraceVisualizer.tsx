"use client";

import type { SimulationStep } from "@/engine/types";
import type { StringTraceRow, StringTraceView } from "@/engine/simulation/stringPrograms";
import { cn } from "@/utils/cn";

interface StringTraceVisualizerProps {
  view: StringTraceView;
  step: SimulationStep;
}

const COLOR_STYLES: Record<string, { border: string; bg: string; text: string }> = {
  blue: {
    border: "border-[var(--hl-blue)]",
    bg: "bg-[var(--hl-blue-bg)]",
    text: "text-[var(--hl-blue)]",
  },
  green: {
    border: "border-[var(--hl-green)]",
    bg: "bg-[var(--hl-green-bg)]",
    text: "text-[var(--hl-green)]",
  },
  red: {
    border: "border-[var(--hl-red)]",
    bg: "bg-[var(--hl-red-bg)]",
    text: "text-[var(--hl-red)]",
  },
  yellow: {
    border: "border-[var(--hl-yellow)]",
    bg: "bg-[var(--hl-yellow-bg)]",
    text: "text-[var(--hl-yellow)]",
  },
  purple: {
    border: "border-[var(--hl-purple)]",
    bg: "bg-[var(--hl-purple-bg)]",
    text: "text-[var(--hl-purple)]",
  },
  orange: {
    border: "border-[var(--hl-orange)]",
    bg: "bg-[var(--hl-orange-bg)]",
    text: "text-[var(--hl-orange)]",
  },
};

function renderGlyph(ch: string): string {
  if (ch === " ") return "␣";
  if (ch === "\t") return "⇥";
  return ch;
}

function IndexedRow({ row }: { row: StringTraceRow }) {
  const chars = Array.from(row.text);
  const leftCursors = row.cursors.filter((c) => c.index < 0);
  const endCursors = row.cursors.filter((c) => c.index >= chars.length);
  const matchedSet = new Set(row.matchedIndices ?? []);

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center justify-between gap-2 px-0.5 text-[11px]">
        <span className="font-mono font-semibold text-[var(--text-primary)]">{row.label}</span>
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px] text-[var(--text-muted)]">
          <span>len={chars.length}</span>
          {row.ranges.map((rng, idx) => (
            <span
              key={idx}
              className={cn(
                "rounded border px-1.5 py-0.2 tabular-nums",
                COLOR_STYLES[rng.color]?.border,
                COLOR_STYLES[rng.color]?.bg,
                COLOR_STYLES[rng.color]?.text
              )}
            >
              {rng.label}:[{rng.start},{rng.end})
            </span>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="inline-flex min-w-max items-start gap-0.5">
          {/* Left out-of-bounds marker (e.g. expand l = -1) */}
          {leftCursors.length > 0 && (
            <div className="flex flex-col items-center pr-1">
              <span className="font-mono text-[9.5px] text-[var(--text-muted)]">
                {leftCursors[0].index}
              </span>
              <div className="flex h-8 w-3 items-center justify-center rounded border border-dashed border-[var(--hl-orange)] font-mono text-xs text-[var(--hl-orange)]">
                |
              </div>
              <div className="mt-0.5 flex flex-col items-center gap-0.5">
                {leftCursors.map((c, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      "rounded px-1 font-mono text-[9.5px] font-semibold",
                      COLOR_STYLES[c.color]?.bg,
                      COLOR_STYLES[c.color]?.text
                    )}
                  >
                    {c.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {chars.length === 0 ? (
            <span className="inline-flex h-8 items-center rounded border border-dashed border-[var(--border-strong)] px-2 font-mono text-[11px] text-[var(--text-muted)]">
              &quot;&quot; (empty)
            </span>
          ) : (
            chars.map((ch, idx) => {
              const activeRanges = row.ranges.filter((rng) => idx >= rng.start && idx < rng.end);
              const topRange = activeRanges.at(-1);
              const cursorsHere = row.cursors.filter((c) => c.index === idx);
              const isMatched = matchedSet.has(idx);
              const style = isMatched
                ? COLOR_STYLES.green
                : topRange
                  ? COLOR_STYLES[topRange.color]
                  : null;

              return (
                <div key={idx} className="flex flex-col items-center">
                  <span className="font-mono text-[9.5px] tabular-nums text-[var(--text-muted)]">
                    {idx}
                  </span>
                  <div
                    title={`index ${idx}: ${JSON.stringify(ch)}`}
                    className={cn(
                      "flex h-8 min-w-[26px] items-center justify-center rounded border px-1 font-mono text-xs font-semibold transition-colors",
                      style
                        ? `${style.border} ${style.bg} text-[var(--text-primary)]`
                        : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)]",
                      ch === " " && "text-[var(--text-muted)]"
                    )}
                  >
                    {renderGlyph(ch)}
                  </div>
                  <div className="mt-0.5 flex min-h-[14px] flex-wrap items-center justify-center gap-0.5">
                    {cursorsHere.map((c, ci) => (
                      <span
                        key={ci}
                        className={cn(
                          "rounded px-1 font-mono text-[9px] font-semibold leading-tight",
                          COLOR_STYLES[c.color]?.bg,
                          COLOR_STYLES[c.color]?.text
                        )}
                      >
                        {c.label}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })
          )}

          {/* Right end boundary marker (never a character read) */}
          {endCursors.length > 0 && (
            <div className="flex flex-col items-center pl-1">
              <span className="font-mono text-[9.5px] tabular-nums text-[var(--text-muted)]">
                {endCursors[0].index}
              </span>
              <div
                title="End boundary marker (not a character read)"
                className="flex h-8 w-4 items-center justify-center rounded border border-dashed border-[var(--hl-red)] font-mono text-xs font-bold text-[var(--hl-red)]"
              >
                |
              </div>
              <div className="mt-0.5 flex flex-col items-center gap-0.5">
                {endCursors.map((c, idx) => (
                  <span
                    key={idx}
                    className={cn(
                      "rounded px-1 font-mono text-[9px] font-semibold leading-tight",
                      COLOR_STYLES[c.color]?.bg,
                      COLOR_STYLES[c.color]?.text
                    )}
                  >
                    {c.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function StringTraceVisualizer({ view, step }: StringTraceVisualizerProps) {
  const hasMap = view.mapEntries && Object.keys(view.mapEntries).length > 0;
  const isOutputEvent = step.traceKind === "output" || step.traceKind === "finish";

  return (
    <div className="space-y-2">
      {/* Main indexed string rows */}
      {view.rows.length > 0 && (
        <div className="space-y-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
          {view.rows.map((row, idx) => (
            <IndexedRow key={`${row.label}-${idx}`} row={row} />
          ))}
        </div>
      )}

      {/* Optional indexed word list (#30, #49, #151) */}
      {view.wordList && (
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
          <div className="mb-1.5 px-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
            words ({view.wordList.length})
          </div>
          <div className="flex flex-wrap gap-1.5">
            {view.wordList.length === 0 ? (
              <span className="font-mono text-xs text-[var(--text-muted)]">[]</span>
            ) : (
              view.wordList.map((w, idx) => {
                const isActive = view.activeWordIdx === idx;
                return (
                  <span
                    key={idx}
                    className={cn(
                      "inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-xs",
                      isActive
                        ? "border-[var(--hl-blue)] bg-[var(--hl-blue-bg)] font-semibold text-[var(--text-primary)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
                    )}
                  >
                    <span className="text-[10px] text-[var(--text-muted)]">{idx}:</span>
                    <span>{w === "" ? '""' : w}</span>
                  </span>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Aligned comparison strip */}
      {view.comparison && (
        <div className="flex flex-wrap items-center justify-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 font-mono text-xs">
          <span className="text-[var(--text-muted)]">{view.comparison.leftLabel}</span>
          <span className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-semibold text-[var(--text-primary)]">
            {view.comparison.leftValue}
          </span>
          <span
            className={cn(
              "font-bold",
              view.comparison.equal ? "text-[var(--hl-green)]" : "text-[var(--hl-red)]"
            )}
          >
            {view.comparison.op}
          </span>
          <span className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-semibold text-[var(--text-primary)]">
            {view.comparison.rightValue}
          </span>
          <span className="text-[var(--text-muted)]">{view.comparison.rightLabel}</span>
        </div>
      )}

      {/* Companion frequency / groups / last-index map */}
      {hasMap && (
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
          <div className="mb-1.5 px-0.5 font-mono text-[11px] font-semibold text-[var(--text-primary)]">
            {view.mapTitle ?? "Map"}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {Object.entries(view.mapEntries ?? {}).map(([k, v]) => (
              <span
                key={k}
                className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 font-mono text-xs tabular-nums"
              >
                <span className="font-semibold text-[var(--hl-purple)]">
                  {k === " " ? "␣" : k}
                </span>
                <span className="text-[var(--text-muted)]">→</span>
                <span className="text-[var(--text-primary)]">{String(v)}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Output / status bar */}
      <div
        className={cn(
          "flex flex-wrap items-center justify-between gap-2 rounded-md border px-3 py-1.5 font-mono text-xs",
          isOutputEvent
            ? "border-[var(--hl-green)] bg-[var(--hl-green-bg)]"
            : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
        )}
      >
        <div className="flex flex-wrap items-center gap-2">
          {view.outputLabel && (
            <>
              <span className="font-semibold text-[var(--hl-green)]">
                {view.outputLabel} =
              </span>
              <span className="font-semibold text-[var(--text-primary)]">
                {typeof view.outputValue === "string"
                  ? JSON.stringify(view.outputValue)
                  : JSON.stringify(view.outputValue)}
              </span>
            </>
          )}
          {view.outputSub && (
            <span className="text-[11px] text-[var(--text-muted)]">{view.outputSub}</span>
          )}
        </div>
        <div className="flex items-center gap-2 text-[10.5px] text-[var(--text-muted)]">
          {step.traceMarker && (
            <span className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-semibold text-[var(--text-secondary)]">
              {step.traceMarker}
            </span>
          )}
          {step.traceKind && <span>{step.traceKind}</span>}
          {view.activeFrame !== undefined && view.activeFrame > 0 && (
            <span className="text-[var(--hl-purple)]">frame #{view.activeFrame}</span>
          )}
        </div>
      </div>
    </div>
  );
}
