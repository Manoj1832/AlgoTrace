"use client";

import type { SimulationStep } from "@/engine/types";
import { cn, formatValue } from "@/utils/cn";

export function VariablePanel({ step }: { step: SimulationStep }) {
  const varEntries = Object.entries(step.variables);
  const changedSet = new Set(step.changedKeys ?? []);

  return (
    <div className="space-y-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
      {/* Operation + Condition */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="font-mono text-[11px] font-semibold uppercase tracking-wide text-[var(--hl-blue)]">
            {step.operation}
          </div>
          <p className="mt-0.5 text-xs text-[var(--text-primary)]">
            {step.explanation}
          </p>
        </div>

        {step.condition && (
          <div className="flex items-center gap-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-1 font-mono text-[11px]">
            <span className="text-[var(--text-secondary)]">{step.condition}</span>
            {step.conditionResult !== undefined && (
              <span
                className={cn(
                  "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                  step.conditionResult
                    ? "bg-[var(--hl-green-bg)] text-[var(--hl-green)]"
                    : "bg-[var(--hl-red-bg)] text-[var(--hl-red)]"
                )}
              >
                {step.conditionResult ? "TRUE" : "FALSE"}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Variables grid */}
      {varEntries.length > 0 && (
        <div className="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-2">
          {varEntries.map(([key, value]) => {
            const changed = changedSet.has(key);
            return (
              <div
                key={key}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[11px]",
                  changed
                    ? "border-[var(--hl-orange)] bg-[var(--hl-orange-bg)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-elevated)]"
                )}
              >
                <span className="text-[var(--text-muted)]">{key} =</span>
                <span className="font-semibold text-[var(--text-primary)]">
                  {formatValue(value)}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Output banner */}
      {step.output !== undefined && (
        <div className="flex items-center gap-2 rounded border border-[var(--hl-green)] bg-[var(--hl-green-bg)] px-2.5 py-1.5 font-mono text-xs">
          <span className="font-semibold text-[var(--hl-green)]">Output:</span>
          <span className="text-[var(--text-primary)]">
            {formatValue(step.output)}
          </span>
        </div>
      )}
    </div>
  );
}
