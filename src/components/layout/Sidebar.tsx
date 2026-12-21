"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Download,
  RotateCcw,
  Shuffle,
  Upload,
} from "lucide-react";
import { Button } from "@astryxdesign/core/Button";
import { ProgressBar } from "@astryxdesign/core/ProgressBar";
import { TextInput } from "@astryxdesign/core/TextInput";
import { useVirtualizer } from "@tanstack/react-virtual";
import { CATALOG, CATEGORIES } from "@/problems/catalog";
import { useAppStore } from "@/stores/useAppStore";
import { cn } from "@/utils/cn";

interface SidebarProps {
  activeProblemId: number;
  onSelectProblem: (id: number) => void;
  onCloseMobile?: () => void;
}

const DRAWER_STATE_KEY = "trace-problems-drawer-v1";

interface DrawerSavedState {
  query: string;
  filter: "all" | "revision" | "bookmarked";
  openCategories: string[];
  scrollTop: number;
}

const memoryDrawerState: DrawerSavedState = {
  query: "",
  filter: "all",
  openCategories: ["array-string", "two-pointers", "hashmap"],
  scrollTop: 0,
};

function loadDrawerState(): DrawerSavedState {
  try {
    if (typeof window !== "undefined") {
      const raw = window.localStorage.getItem(DRAWER_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DrawerSavedState>;
        return {
          query: typeof parsed.query === "string" ? parsed.query : memoryDrawerState.query,
          filter:
            parsed.filter === "revision" || parsed.filter === "bookmarked" || parsed.filter === "all"
              ? parsed.filter
              : memoryDrawerState.filter,
          openCategories: Array.isArray(parsed.openCategories)
            ? parsed.openCategories.filter((x): x is string => typeof x === "string")
            : memoryDrawerState.openCategories,
          scrollTop: typeof parsed.scrollTop === "number" ? parsed.scrollTop : memoryDrawerState.scrollTop,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return memoryDrawerState;
}

function saveDrawerState(patch: Partial<DrawerSavedState>) {
  Object.assign(memoryDrawerState, patch);
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(DRAWER_STATE_KEY, JSON.stringify(memoryDrawerState));
    }
  } catch {
    // ignore storage errors
  }
}

export function Sidebar({
  activeProblemId,
  onSelectProblem,
  onCloseMobile,
}: SidebarProps) {
  const {
    solvedIds,
    revisionIds,
    bookmarkedIds,
    exportProgress,
    importProgress,
    resetProgress,
  } = useAppStore();

  const initial = useMemo(() => loadDrawerState(), []);
  const [query, setQuery] = useState(initial.query);
  const [filter, setFilter] = useState<"all" | "revision" | "bookmarked">(initial.filter);
  const [openCategories, setOpenCategories] = useState<Set<string>>(() => {
    const next = new Set(initial.openCategories);
    const activeCat = CATALOG.find((p) => p.id === activeProblemId)?.category;
    if (activeCat) next.add(activeCat);
    return next;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Persist query, filter, and open categories
  useEffect(() => {
    saveDrawerState({
      query,
      filter,
      openCategories: Array.from(openCategories),
    });
  }, [query, filter, openCategories]);

  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds]);
  const revSet = useMemo(() => new Set(revisionIds), [revisionIds]);
  const bmSet = useMemo(() => new Set(bookmarkedIds), [bookmarkedIds]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG.filter((p) => {
      if (filter === "revision" && !revSet.has(p.id)) return false;
      if (filter === "bookmarked" && !bmSet.has(p.id)) return false;
      if (!q) return true;
      return (
        String(p.id).includes(q) ||
        p.title.toLowerCase().includes(q) ||
        p.pattern.toLowerCase().includes(q)
      );
    });
  }, [query, filter, revSet, bmSet]);

  const byCategory = useMemo(() => {
    const map = new Map<string, typeof CATALOG>();
    for (const p of filtered) {
      const list = map.get(p.category) ?? [];
      list.push(p);
      map.set(p.category, list);
    }
    return map;
  }, [filtered]);

  type VirtualRow =
    | { type: "category"; id: string; name: string; count: number; isOpen: boolean }
    | {
        type: "problem";
        problem: (typeof CATALOG)[number];
        isActive: boolean;
        isSolved: boolean;
        isBm: boolean;
      };

  const rows = useMemo<VirtualRow[]>(() => {
    const out: VirtualRow[] = [];
    for (const cat of CATEGORIES) {
      const items = byCategory.get(cat.id) ?? [];
      if (items.length === 0) continue;
      const isOpen = openCategories.has(cat.id) || query.trim().length > 0;
      out.push({ type: "category", id: cat.id, name: cat.name, count: items.length, isOpen });
      if (isOpen) {
        for (const p of items) {
          out.push({
            type: "problem",
            problem: p,
            isActive: p.id === activeProblemId,
            isSolved: solvedSet.has(p.id),
            isBm: bmSet.has(p.id),
          });
        }
      }
    }
    return out;
  }, [byCategory, openCategories, query, activeProblemId, solvedSet, bmSet]);

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => listRef.current,
    estimateSize: () => 30,
    overscan: 8,
  });

  // Restore scroll position or center active problem when drawer opens
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    if (initial.scrollTop > 0) {
      el.scrollTop = initial.scrollTop;
    } else {
      const activeIdx = rows.findIndex((r) => r.type === "problem" && r.isActive);
      if (activeIdx >= 0) {
        virtualizer.scrollToIndex(activeIdx, { align: "center" });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial.scrollTop]);

  const toggleCategory = (catId: string) => {
    setOpenCategories((prev) => {
      const next = new Set(prev);
      if (next.has(catId)) next.delete(catId);
      else next.add(catId);
      return next;
    });
  };

  const handleRandomUnsolved = () => {
    const pool = CATALOG.filter((p) => p.implemented && !solvedSet.has(p.id));
    const source = pool.length > 0 ? pool : CATALOG.filter((p) => p.implemented);
    if (source.length === 0) return;
    const pick = source[Math.floor(Math.random() * source.length)];
    onSelectProblem(pick.id);
    onCloseMobile?.();
  };

  const handleExport = () => {
    const blob = new Blob([exportProgress()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "algotrace-progress.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = importProgress(String(reader.result ?? ""));
      if (!res.ok) window.alert(res.error ?? "Invalid file");
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleReset = () => {
    if (window.confirm("Reset all solved status, bookmarks, revision flags, and notes?")) {
      resetProgress();
    }
  };

  return (
    <aside className="flex h-full flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      {/* Header matching Trace wireframe with Astryx ProgressBar & TextInput */}
      <div className="space-y-2.5 px-3.5 pt-3.5 pb-2.5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            Problems
          </h2>
          <span className="font-mono text-xs tabular-nums text-[var(--text-secondary)]">
            {solvedIds.length} / {CATALOG.length}
          </span>
        </div>

        <ProgressBar
          label="Solved progress"
          isLabelHidden
          value={solvedIds.length}
          max={CATALOG.length}
          variant="accent"
        />

        <TextInput
          type="search"
          label="Search problems"
          isLabelHidden
          size="sm"
          value={query}
          onChange={(val) => setQuery(val)}
          placeholder="Search problems..."
          startIcon="search"
          hasClear
          width="100%"
        />

        {/* Pill filters using Astryx Buttons */}
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "revision", label: "To revise" },
              { id: "bookmarked", label: "Saved" },
            ] as const
          ).map((f) => (
            <Button
              key={f.id}
              label={f.label}
              size="sm"
              variant={filter === f.id ? "primary" : "secondary"}
              onClick={() => setFilter(f.id)}
              width="100%"
            />
          ))}
        </div>
      </div>

      {/* Category Accordions */}
      <div
        ref={listRef}
        onScroll={(e) => saveDrawerState({ scrollTop: e.currentTarget.scrollTop })}
        className="flex-1 overflow-y-auto px-2 pb-2"
      >
        {filtered.length === 0 ? (
          <div
            role="status"
            className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center"
          >
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              No matching problems
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Try a different keyword or reset the active filter.
            </p>
            <Button
              label="Clear filters"
              size="sm"
              variant="secondary"
              onClick={() => {
                setQuery("");
                setFilter("all");
              }}
            />
          </div>
        ) : (
          <div
            style={{
              height: `${virtualizer.getTotalSize()}px`,
              width: "100%",
              position: "relative",
            }}
          >
            {virtualizer.getVirtualItems().map((vRow) => {
              const row = rows[vRow.index];
              if (!row) return null;
              return (
                <div
                  key={vRow.key}
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: `${vRow.size}px`,
                    transform: `translateY(${vRow.start}px)`,
                  }}
                >
                  {row.type === "category" ? (
                    <button
                      type="button"
                      onClick={() => toggleCategory(row.id)}
                      className="flex h-full w-full items-center justify-between rounded-md px-2 text-left text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                    >
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        {row.isOpen ? (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                        )}
                        <span className="truncate">{row.name}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10.5px] font-normal text-[var(--text-muted)]">
                        ({row.count})
                      </span>
                    </button>
                  ) : (
                    <div className="h-full pl-2">
                      <button
                        type="button"
                        data-active={row.isActive ? "true" : undefined}
                        onClick={() => {
                          onSelectProblem(row.problem.id);
                          onCloseMobile?.();
                        }}
                        className={cn(
                          "flex h-full w-full items-center justify-between gap-2 rounded-md px-2.5 text-left text-xs transition-colors",
                          row.isActive
                            ? "bg-[var(--accent-soft)] font-semibold text-[var(--accent)]"
                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-1.5 truncate">
                          {row.isSolved && (
                            <CheckCircle2 className="h-3 w-3 shrink-0 text-[var(--hl-green)]" />
                          )}
                          <span className="truncate">
                            {row.problem.id}. {row.problem.title}
                          </span>
                        </span>
                        <span className="flex shrink-0 items-center gap-1">
                          {row.isBm && (
                            <Bookmark className="h-3 w-3 fill-current text-[var(--accent)]" />
                          )}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer actions with Astryx Buttons */}
      <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-3 py-2">
        <Button
          label="Random"
          size="sm"
          variant="secondary"
          icon={<Shuffle className="h-3 w-3" />}
          onClick={handleRandomUnsolved}
        />
        <div className="flex items-center gap-1">
          <Button
            label="Export progress"
            size="sm"
            variant="ghost"
            isIconOnly
            icon={<Download className="h-3.5 w-3.5" />}
            tooltip="Export progress JSON"
            onClick={handleExport}
          />
          <Button
            label="Import progress"
            size="sm"
            variant="ghost"
            isIconOnly
            icon={<Upload className="h-3.5 w-3.5" />}
            tooltip="Import progress JSON"
            onClick={() => fileInputRef.current?.click()}
          />
          <Button
            label="Reset progress"
            size="sm"
            variant="ghost"
            isIconOnly
            icon={<RotateCcw className="h-3.5 w-3.5" />}
            tooltip="Reset progress"
            onClick={handleReset}
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImport}
          />
        </div>
      </div>
    </aside>
  );
}
