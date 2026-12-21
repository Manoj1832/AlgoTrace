"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";
import type { ProblemDefinition } from "@/engine/types";
import { useAppStore } from "@/stores/useAppStore";
import { cn } from "@/utils/cn";

type TabId = "intuition" | "complexity" | "edge-cases" | "interview" | "references" | "notes";

export function BottomSection({ problem }: { problem: ProblemDefinition }) {
  const [tab, setTab] = useState<TabId>("intuition");
  const { notes, setNote } = useAppStore();
  const noteText = notes[problem.id] ?? "";

  const tabs: { id: TabId; label: string }[] = [
    { id: "intuition", label: "Intuition" },
    { id: "complexity", label: "Complexity" },
    { id: "edge-cases", label: "Edge Cases" },
    { id: "interview", label: "Follow-ups" },
    { id: "references", label: "References" },
    { id: "notes", label: "Notes" },
  ];

  return (
    <div className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex items-center gap-0.5 overflow-x-auto border-b border-[var(--border-subtle)] px-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={cn(
              "shrink-0 border-b-2 px-2.5 py-2 text-[11.5px] font-medium transition-colors",
              tab === t.id
                ? "border-[var(--hl-blue)] text-[var(--text-primary)]"
                : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
        {tab === "intuition" && (
          <div className="grid gap-3 md:grid-cols-2">
            <div>
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Problem
              </div>
              <p className="text-[var(--text-primary)]">{problem.explanation.problem}</p>
              <div className="mb-1 mt-3 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Why it works
              </div>
              <p>{problem.explanation.whyItWorks}</p>
            </div>
            <div>
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Intuition
              </div>
              <ul className="list-disc space-y-1 pl-4 text-[var(--text-primary)]">
                {problem.explanation.intuition.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
              <div className="mb-1 mt-3 text-[11px] font-semibold uppercase tracking-wide text-[var(--hl-red)]">
                Common Mistake
              </div>
              <ul className="list-disc space-y-1 pl-4">
                {problem.explanation.commonMistake.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tab === "complexity" && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse font-mono text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-left text-[var(--text-muted)]">
                  <th className="py-1.5 pr-4">Approach</th>
                  <th className="py-1.5 pr-4">Time</th>
                  <th className="py-1.5">Space</th>
                </tr>
              </thead>
              <tbody>
                {problem.approaches.map((a) => (
                  <tr key={a.id} className="border-b border-[var(--border-subtle)] last:border-b-0">
                    <td className="py-1.5 pr-4 font-sans text-[var(--text-primary)]">
                      {a.name}
                      {a.isOptimal && (
                        <span className="ml-1.5 rounded bg-[var(--hl-green-bg)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--hl-green)]">
                          Optimal
                        </span>
                      )}
                    </td>
                    <td className="py-1.5 pr-4 text-[var(--hl-blue)]">{a.timeComplexity}</td>
                    <td className="py-1.5 text-[var(--hl-purple)]">{a.spaceComplexity}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "edge-cases" && (
          <ul className="list-disc space-y-1 pl-4 text-[var(--text-primary)]">
            {problem.explanation.edgeCases.map((ec, i) => (
              <li key={i}>{ec}</li>
            ))}
          </ul>
        )}

        {tab === "interview" && (
          <div className="space-y-2.5">
            {problem.explanation.followUps.map((f, i) => (
              <div
                key={i}
                className="rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5"
              >
                <div className="font-medium text-[var(--text-primary)]">
                  Q: {f.question}
                </div>
                <div className="mt-1 text-[var(--text-secondary)]">A: {f.answer}</div>
              </div>
            ))}
          </div>
        )}

        {tab === "references" && (
          <div className="flex flex-wrap gap-2">
            {problem.references.map((ref) => (
              <a
                key={ref.url}
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] hover:border-[var(--hl-blue)] hover:text-[var(--hl-blue)]"
              >
                <span>{ref.label}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        )}

        {tab === "notes" && (
          <textarea
            value={noteText}
            onChange={(e) => setNote(problem.id, e.target.value)}
            rows={4}
            placeholder="Write your own notes, key tricks, or mistakes to avoid (saved locally)..."
            className="w-full rounded border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-2 font-sans text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--hl-blue)] focus:outline-none"
          />
        )}
      </div>
    </div>
  );
}
