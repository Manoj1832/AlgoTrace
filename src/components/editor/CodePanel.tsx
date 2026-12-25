"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Maximize2, Minimize2 } from "lucide-react";
import type { ApproachDefinition, Language, SimulationStep } from "@/engine/types";
import { cn, formatValue } from "@/utils/cn";

interface CodePanelProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  approaches: ApproachDefinition[];
  activeApproachId: string;
  onApproachChange: (id: string) => void;
  activeLines: number[];
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  theme: "dark" | "light";
  currentStep?: SimulationStep | null;
  prevStep?: SimulationStep | null;
  hidden?: boolean;
  onReveal?: () => void;
}

let highlighterPromise: Promise<import("shiki").Highlighter> | null = null;
function getHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = import("shiki").then((shiki) =>
      shiki.createHighlighter({
        themes: ["github-light-default", "github-dark-default"],
        langs: ["java", "python"],
      })
    );
  }
  return highlighterPromise;
}

export function CodePanel({
  language,
  onLanguageChange,
  approaches,
  activeApproachId,
  onApproachChange,
  activeLines,
  isFullscreen,
  onToggleFullscreen,
  theme,
  currentStep,
  prevStep,
  hidden = false,
  onReveal,
}: CodePanelProps) {
  const approach =
    approaches.find((a) => a.id === activeApproachId) ?? approaches[0];
  const code = language === "java" ? approach.javaCode : approach.pythonCode;

  const [tokens, setTokens] = useState<Array<Array<{ content: string; color?: string }>>>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getHighlighter()
      .then((hl) => {
        if (cancelled) return;
        const result = hl.codeToTokens(code, {
          lang: language,
          theme: theme === "dark" ? "github-dark-default" : "github-light-default",
        });
        setTokens(result.tokens);
      })
      .catch(() => {
        if (!cancelled) setTokens([]);
      });
    return () => {
      cancelled = true;
    };
  }, [code, language, theme]);

  const rawLines = code.split("\n");
  const activeSet = new Set(activeLines);
  const varEntries = currentStep ? Object.entries(currentStep.variables) : [];
  const prevVars = prevStep?.variables ?? {};
  const changedSet = new Set(currentStep?.changedKeys ?? []);

  const GLOBAL_KEYS = new Set([
    "ans", "res", "result", "best", "max", "min", "maxSum", "maxLen", "minLen",
    "maxProfit", "total", "water", "count", "profit", "target", "k", "n", "m",
    "pattern", "prev1", "prev2", "start", "tank", "capacity", "islands", "ways",
  ]);

  const isGlobalVar = (key: string) =>
    GLOBAL_KEYS.has(key) ||
    key.startsWith("max") ||
    key.startsWith("min") ||
    key.startsWith("dp[") ||
    key.startsWith("total") ||
    key === "nums" ||
    key === "prices" ||
    key === "height" ||
    key === "heights";

  const globalEntries = varEntries.filter(([k]) => isGlobalVar(k));
  const localEntries = varEntries.filter(([k]) => !isGlobalVar(k));

  const getDelta = (key: string, value: unknown): { text: string; kind: "inc" | "dec" | "changed" | "new" } | null => {
    if (!prevStep) return null;
    if (!(key in prevVars)) return { text: "new", kind: "new" };
    const prev = prevVars[key];
    if (typeof prev === "number" && typeof value === "number" && !Number.isNaN(prev) && !Number.isNaN(value)) {
      const diff = value - prev;
      if (diff > 0) return { text: `▲ +${Number.isInteger(diff) ? diff : diff.toFixed(1)}`, kind: "inc" };
      if (diff < 0) return { text: `▼ ${Number.isInteger(diff) ? diff : diff.toFixed(1)}`, kind: "dec" };
      return null;
    }
    if (JSON.stringify(prev) !== JSON.stringify(value)) {
      return { text: "upd", kind: "changed" };
    }
    return null;
  };

  const renderVarPill = ([key, value]: [string, unknown]) => {
    const delta = getDelta(key, value);
    const changed = changedSet.has(key) || delta !== null;
    const prevVal = prevStep && key in prevVars ? formatValue(prevVars[key]) : undefined;
    return (
      <div
        key={key}
        title={prevVal !== undefined && delta ? `${key}: ${prevVal} → ${formatValue(value)}` : undefined}
        className={cn(
          "inline-flex items-center gap-1 rounded border px-1.5 py-0 font-mono text-[10px] leading-5 tabular-nums transition-colors",
          delta?.kind === "inc"
            ? "border-[var(--hl-green)] bg-[var(--hl-green-bg)] text-[var(--text-primary)]"
            : delta?.kind === "dec"
              ? "border-[var(--hl-red)] bg-[var(--hl-red-bg)] text-[var(--text-primary)]"
              : changed
                ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                : "border-[var(--border-strong)] bg-[var(--bg-base)] text-[var(--text-primary)]"
        )}
      >
        <span className="text-[var(--text-secondary)]">{key} =</span>
        <span className="font-semibold">{formatValue(value)}</span>
        {delta && (
          <span
            className={cn(
              "ml-0.5 rounded px-1 text-[9.5px] font-bold leading-tight",
              delta.kind === "inc"
                ? "text-[var(--hl-green)]"
                : delta.kind === "dec"
                  ? "text-[var(--hl-red)]"
                  : "text-[var(--accent)]"
            )}
          >
            {delta.text}
          </span>
        )}
      </div>
    );
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="flex h-full flex-col bg-[var(--bg-surface)]">
      {/* Header bar — compact tactile warm-paper pill switcher */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] px-3 py-1.5">
        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            onClick={() => onLanguageChange("java")}
            className={cn(
              "h-6 cursor-pointer px-2.5 text-[10.5px]",
              language === "java" ? "dts-btn-pop" : "dts-btn-ghost text-[var(--ink-2)]"
            )}
          >
            Java
          </button>
          <button
            type="button"
            onClick={() => onLanguageChange("python")}
            className={cn(
              "h-6 cursor-pointer px-2.5 text-[10.5px]",
              language === "python" ? "dts-btn-pop" : "dts-btn-ghost text-[var(--ink-2)]"
            )}
          >
            Python
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleCopy}
            title={copied ? "Copied" : "Copy code"}
            aria-label={copied ? "Copied" : "Copy code"}
            className="dts-btn-ghost grid h-6 w-6 cursor-pointer place-items-center"
          >
            {copied ? (
              <Check className="h-3 w-3 text-[var(--hl-green)]" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
          </button>
          <div className="hidden lg:block">
            <button
              type="button"
              onClick={onToggleFullscreen}
              title={isFullscreen ? "Exit fullscreen" : "Expand code"}
              aria-label={isFullscreen ? "Exit fullscreen" : "Expand code"}
              className="dts-btn-ghost grid h-6 w-6 cursor-pointer place-items-center"
            >
              {isFullscreen ? (
                <Minimize2 className="h-3 w-3" />
              ) : (
                <Maximize2 className="h-3 w-3" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Approach tabs when multiple approaches exist */}
      {approaches.length > 1 && (
        <div className="flex items-center gap-1 overflow-x-auto border-b border-[var(--border-subtle)] px-3 py-1">
          {approaches.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => onApproachChange(a.id)}
              className={cn(
                "shrink-0 rounded border px-2 py-0.5 text-[10px] font-medium transition-colors",
                a.id === approach.id
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:bg-[var(--bg-hover)]"
              )}
            >
              {a.name} ({a.timeComplexity})
            </button>
          ))}
        </div>
      )}

      {/* Code body */}
      {hidden ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="text-xs text-[var(--text-muted)]">
            Solution hidden in Practice / Interview mode.
          </p>
          <button
            type="button"
            onClick={onReveal}
            className="rounded-md bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
          >
            Reveal Solution
          </button>
        </div>
      ) : (
        <div className="shiki-container flex-1 overflow-auto py-1.5">
          <pre>
            <code>
              {rawLines.map((line, i) => {
                const lineNum = i + 1;
                const isActive = activeSet.has(lineNum);
                const lineTokens = tokens[i];
                return (
                  <div
                    key={lineNum}
                    className={cn("code-line", isActive && "code-line-active")}
                  >
                    <span className="code-line-num">{lineNum}</span>
                    <span className="whitespace-pre pr-2">
                      {lineTokens && lineTokens.length > 0 ? (
                        lineTokens.map((tok, ti) => (
                          <span key={ti} style={{ color: tok.color }}>
                            {tok.content}
                          </span>
                        ))
                      ) : (
                        <span>{line || " "}</span>
                      )}
                    </span>
                  </div>
                );
              })}
            </code>
          </pre>
        </div>
      )}

      {/* Pinned Variables Panel — compact Global vs Local with live ▲/▼ deltas */}
      <div className="shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[11px] font-semibold text-[var(--text-primary)]">
            Variables
          </span>
          <span className="font-mono text-[10px] tabular-nums text-[var(--text-muted)]">
            {approach.timeComplexity} · {approach.spaceComplexity}
          </span>
        </div>
        {varEntries.length === 0 ? (
          <div className="text-[10.5px] text-[var(--text-muted)]">—</div>
        ) : (
          <div className="space-y-1">
            {globalEntries.length > 0 && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="w-10 shrink-0 font-mono text-[9px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Global
                </span>
                {globalEntries.map(renderVarPill)}
              </div>
            )}
            {localEntries.length > 0 && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="w-10 shrink-0 font-mono text-[9px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  Local
                </span>
                {localEntries.map(renderVarPill)}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
