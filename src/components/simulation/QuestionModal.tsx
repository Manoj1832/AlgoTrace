"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Lightbulb,
  MessageSquare,
  Play,
} from "lucide-react";
import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { Dialog, DialogHeader } from "@astryxdesign/core/Dialog";
import type { ProblemDefinition } from "@/engine/types";
import { CATEGORIES } from "@/problems/catalog";

interface QuestionModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  problem: ProblemDefinition;
  activeExampleIdx: number;
  hasCustomInput: boolean;
  onSelectExample: (index: number) => void;
}

function formatExampleInput(input: Record<string, unknown>): string {
  const entries = Object.entries(input);
  if (entries.length === 0) return "(none)";
  return entries.map(([k, v]) => `${k} = ${JSON.stringify(v)}`).join(", ");
}

export function QuestionModal({
  isOpen,
  onOpenChange,
  problem,
  activeExampleIdx,
  hasCustomInput,
  onSelectExample,
}: QuestionModalProps) {
  const [openHints, setOpenHints] = useState(false);
  const [openFollowUps, setOpenFollowUps] = useState<Record<number, boolean>>({});

  const categoryName =
    CATEGORIES.find((c) => c.id === problem.category)?.name ?? problem.category;

  const difficultyVariant =
    problem.difficulty === "Easy"
      ? "success"
      : problem.difficulty === "Medium"
        ? "neutral"
        : "error";

  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      width={720}
      maxHeight="84dvh"
      purpose="info"
      padding={0}
    >
      <section
        className="flex max-h-[84dvh] flex-col overflow-hidden bg-[var(--bg-surface)] text-[var(--text-primary)]"
        aria-label={`${problem.id}. ${problem.title} description`}
      >
        <DialogHeader
          title={`${problem.id}. ${problem.title}`}
          subtitle={`${categoryName} · ${problem.pattern}`}
          hasDivider
          onOpenChange={onOpenChange}
          endContent={
            <a
              href={problem.leetcodeUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-2 py-1 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              LeetCode
              <ExternalLink className="h-3 w-3" />
            </a>
          }
        />

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* Metadata pill row — matches LeetCode Description header */}
          <div className="flex flex-wrap items-center gap-2">
            <Badge label={problem.difficulty} variant={difficultyVariant} />
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
              {categoryName}
            </span>
            <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
              {problem.pattern}
            </span>
          </div>

          {/* Problem Statement */}
          <section className="space-y-2">
            <p className="text-sm leading-relaxed text-[var(--text-primary)]">
              {problem.explanation.problem}
            </p>
          </section>

          {/* LeetCode-style Examples */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Examples
            </h3>
            {problem.examples.map((ex, idx) => {
              const isCurrent = !hasCustomInput && idx === activeExampleIdx;
              return (
                <article
                  key={`${ex.name}-${idx}`}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      Example {idx + 1}
                      {ex.name && ex.name !== `Example ${idx + 1}` ? ` — ${ex.name}` : ""}
                    </span>
                    <Button
                      label={isCurrent ? "Loaded" : "Run example"}
                      variant={isCurrent ? "ghost" : "secondary"}
                      size="sm"
                      isDisabled={isCurrent}
                      icon={<Play className="h-3 w-3" />}
                      onClick={() => {
                        onSelectExample(idx);
                        onOpenChange(false);
                      }}
                    />
                  </div>

                  <div className="space-y-1 border-l-2 border-[var(--border-strong)] pl-3 font-mono text-xs leading-relaxed">
                    <div className="break-words">
                      <span className="font-semibold text-[var(--text-primary)]">
                        Input:{" "}
                      </span>
                      <span className="text-[var(--text-secondary)]">
                        {formatExampleInput(ex.input)}
                      </span>
                    </div>
                    <div className="break-words">
                      <span className="font-semibold text-[var(--text-primary)]">
                        Output:{" "}
                      </span>
                      <span className="text-[var(--text-secondary)]">
                        {JSON.stringify(ex.expectedOutput)}
                      </span>
                    </div>
                    {ex.explanation && (
                      <div className="font-sans text-[var(--text-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)]">
                          Explanation:{" "}
                        </span>
                        {ex.explanation}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </section>

          {/* Edge Cases / Key Constraints */}
          {problem.explanation.edgeCases.length > 0 && (
            <section className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                Constraints & Edge Cases
              </h3>
              <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {problem.explanation.edgeCases.map((item, idx) => (
                  <li key={idx}>
                    <span className="font-mono text-[var(--text-primary)]">{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Collapsible Hints (hidden by default so practice isn't spoiled) */}
          {problem.explanation.hints.length > 0 && (
            <section className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)]">
              <button
                type="button"
                onClick={() => setOpenHints((v) => !v)}
                className="flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
              >
                <span className="flex items-center gap-1.5">
                  <Lightbulb className="h-3.5 w-3.5 text-[var(--hl-orange)]" />
                  Hints ({problem.explanation.hints.length})
                </span>
                {openHints ? (
                  <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                )}
              </button>
              {openHints && (
                <ul className="space-y-1.5 border-t border-[var(--border-subtle)] px-4 py-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {problem.explanation.hints.map((hint, idx) => (
                    <li key={idx}>
                      <span className="font-semibold text-[var(--text-primary)]">
                        Hint {idx + 1}:{" "}
                      </span>
                      {hint}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {/* Collapsible Follow-ups */}
          {problem.explanation.followUps.length > 0 && (
            <section className="space-y-1.5">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                <MessageSquare className="h-3.5 w-3.5" />
                Follow-up Questions
              </h3>
              <div className="space-y-1.5">
                {problem.explanation.followUps.map((fu, idx) => {
                  const isFuOpen = !!openFollowUps[idx];
                  return (
                    <div
                      key={idx}
                      className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)]"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenFollowUps((prev) => ({ ...prev, [idx]: !prev[idx] }))
                        }
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                      >
                        <span>{fu.question}</span>
                        {isFuOpen ? (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                        )}
                      </button>
                      {isFuOpen && (
                        <p className="border-t border-[var(--border-subtle)] px-3 py-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                          {fu.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* References footer */}
          {problem.references.length > 0 && (
            <section className="border-t border-[var(--border-subtle)] pt-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  References:
                </span>
                {problem.references.map((ref) => (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {ref.label}
                    <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      </section>
    </Dialog>
  );
}
