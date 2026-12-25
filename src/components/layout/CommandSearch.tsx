"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, CornerDownLeft, Layers, Search } from "lucide-react";
import { CATALOG } from "@/problems/catalog";
import { TOPICS } from "@/components/study/designTopics";
import { FolderIcon } from "./FolderIcon";

export interface SearchSelection {
  kind: "dsa" | "design";
  problemId?: number;
  topicId?: string;
}

interface CommandSearchProps {
  open: boolean;
  solvedIds: number[];
  onClose: () => void;
  onSelect: (selection: SearchSelection) => void;
}

interface SearchItem {
  key: string;
  kind: "dsa" | "design";
  title: string;
  subtitle: string;
  meta: string;
  badge: string;
  badgeClass: string;
  solved: boolean;
  problemId?: number;
  topicId?: string;
  haystack: string;
}

const SUGGESTIONS = ["Two Sum", "Load balancing", "DP", "Caching", "Binary Search", "Sharding"];

export function CommandSearch({ open, solvedIds, onClose, onSelect }: CommandSearchProps) {
  const [query, setQuery] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds]);

  const allItems = useMemo<SearchItem[]>(() => {
    const designItems: SearchItem[] = TOPICS.map((t) => ({
      key: `design-${t.id}`,
      kind: "design",
      title: t.title,
      subtitle: t.idea,
      meta: `${t.steps.length} steps`,
      badge: "System Design",
      badgeClass: "dts-tag--violet",
      solved: false,
      topicId: t.id,
      haystack: `${t.title} ${t.idea} system design ${t.id}`.toLowerCase(),
    }));

    const dsaItems: SearchItem[] = CATALOG.map((p) => ({
      key: `dsa-${p.id}`,
      kind: "dsa",
      title: `${p.id}. ${p.title}`,
      subtitle: p.pattern,
      meta: p.category,
      badge: p.difficulty,
      badgeClass:
        p.difficulty === "Easy"
          ? "dts-tag--mint"
          : p.difficulty === "Medium"
            ? "dts-tag--sand"
            : "dts-tag--red",
      solved: solvedSet.has(p.id),
      problemId: p.id,
      haystack: `${p.id} ${p.title} ${p.pattern} ${p.category} ${p.difficulty}`.toLowerCase(),
    }));

    return [...designItems, ...dsaItems];
  }, [solvedSet]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 48);
    return allItems.filter((item) => item.haystack.includes(q)).slice(0, 60);
  }, [allItems, query]);

  const safeIdx = Math.min(selectedIdx, Math.max(0, filtered.length - 1));

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIdx((i) => Math.min(filtered.length - 1, i + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIdx((i) => Math.max(0, i - 1));
      } else if (e.key === "Enter" && filtered[safeIdx]) {
        e.preventDefault();
        const item = filtered[safeIdx];
        onSelect({ kind: item.kind, problemId: item.problemId, topicId: item.topicId });
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, filtered, safeIdx, onClose, onSelect]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-3 pt-[68px] sm:pt-[76px]"
      role="dialog"
      aria-modal="true"
      aria-label="Search lessons and problems"
    >
      <div
        className="absolute inset-0 bg-black/35 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className="relative flex max-h-[min(640px,calc(100dvh-110px))] w-full max-w-[740px] flex-col overflow-hidden rounded-[14px] border-[1.5px] border-[var(--stroke)] bg-[var(--card)]"
        style={{
          boxShadow: "3px 4px 0 var(--drop), 0 40px 80px -30px rgba(0,0,0,0.45)",
        }}
      >
        <div className="flex h-[58px] shrink-0 items-center gap-3 border-b border-[var(--line-strong)] px-4 sm:px-5">
          <Search className="h-4 w-4 shrink-0 text-[var(--ink-2)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIdx(0);
            }}
            placeholder={`Search ${CATALOG.length} DSA problems, patterns & ${TOPICS.length} system design lessons…`}
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] font-semibold text-[var(--ink)] outline-none placeholder:font-medium placeholder:text-[var(--muted-2)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedIdx(0);
              }}
              className="rounded-md border border-[var(--line-strong)] px-2 py-0.5 text-[11px] font-semibold text-[var(--muted)] hover:border-[var(--stroke)] hover:text-[var(--ink)]"
            >
              Clear
            </button>
          )}
          <kbd className="hidden rounded-[5px] border border-b-2 border-[var(--line-strong)] bg-[var(--paper-2)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--muted)] sm:inline-block">
            Esc
          </kbd>
        </div>

        <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto px-2.5 py-2">
          {filtered.length === 0 ? (
            <div className="px-6 py-10 text-center">
              <p className="text-sm font-extrabold text-[var(--ink)]">No matches found</p>
              <p className="mt-1.5 text-xs text-[var(--muted)]">
                Try a problem number, algorithm pattern, or system design concept.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      setQuery(s);
                      setSelectedIdx(0);
                    }}
                    className="dts-btn-ghost h-7 rounded-full px-3 text-xs"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-1">
              {filtered.map((item, idx) => {
                const isSel = idx === safeIdx;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onMouseEnter={() => setSelectedIdx(idx)}
                    onClick={() => {
                      onSelect({
                        kind: item.kind,
                        problemId: item.problemId,
                        topicId: item.topicId,
                      });
                      onClose();
                    }}
                    className={`grid w-full grid-cols-[32px_minmax(0,1fr)_auto] items-center gap-3 rounded-[10px] border-[1.3px] px-2.5 py-2 text-left transition-colors ${
                      isSel
                        ? "border-[var(--stroke-on)] bg-[var(--green-tile)]"
                        : "border-transparent hover:bg-[var(--bg-hover)]"
                    }`}
                    style={isSel ? { boxShadow: "1.5px 2px 0 var(--drop)" } : undefined}
                  >
                    <span
                      className={`grid h-8 w-8 place-items-center rounded-[9px] border-[1.3px] border-[var(--stroke-2)] ${
                        item.kind === "design" ? "bg-[var(--violet)]" : "bg-[var(--bg-elevated)]"
                      }`}
                    >
                      {item.kind === "design" ? (
                        <Layers className="h-4 w-4 text-[var(--ink)]" />
                      ) : (
                        <FolderIcon color="sand" size={16} />
                      )}
                    </span>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 truncate text-[13px] font-bold text-[var(--ink)]">
                        <span className="truncate">{item.title}</span>
                        {item.solved && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--hl-green)]" />
                        )}
                      </div>
                      <div className="truncate text-[11.5px] text-[var(--muted)]">
                        {item.subtitle} · {item.meta}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`dts-tag h-5 px-2 text-[9.5px] uppercase tracking-wider ${item.badgeClass}`}>
                        {item.badge}
                      </span>
                      {isSel && (
                        <span className="hidden h-5 w-5 place-items-center rounded border border-[var(--stroke-on)] bg-[var(--bg-elevated)] text-[var(--ink)] sm:grid">
                          <CornerDownLeft className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex h-10 shrink-0 items-center gap-4 border-t border-[var(--line)] bg-[var(--card-2)] px-4 text-[11px] text-[var(--muted)]">
          <span className="hidden items-center gap-1 sm:inline-flex">
            <kbd className="rounded border border-[var(--line-strong)] bg-[var(--paper-2)] px-1 font-bold">↑</kbd>
            <kbd className="rounded border border-[var(--line-strong)] bg-[var(--paper-2)] px-1 font-bold">↓</kbd>
            navigate
          </span>
          <span className="hidden items-center gap-1 sm:inline-flex">
            <kbd className="rounded border border-[var(--line-strong)] bg-[var(--paper-2)] px-1 font-bold">↵</kbd>
            open
          </span>
          <span className="ml-auto font-semibold">
            {filtered.length} result{filtered.length === 1 ? "" : "s"}
          </span>
        </div>
      </div>
    </div>
  );
}
