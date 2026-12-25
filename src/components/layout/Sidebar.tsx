"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  Download,
  RotateCcw,
  Search,
  Shuffle,
  Upload,
} from "lucide-react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { CATALOG, CATEGORIES } from "@/problems/catalog";
import { useAppStore } from "@/stores/useAppStore";
import { cn } from "@/utils/cn";
import { FOLDER_ORDER, FolderIcon, type FolderColor } from "./FolderIcon";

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
    | {
        type: "category";
        id: string;
        name: string;
        count: number;
        solvedCount: number;
        color: FolderColor;
        isOpen: boolean;
      }
    | {
        type: "problem";
        problem: (typeof CATALOG)[number];
        isActive: boolean;
        isSolved: boolean;
        isBm: boolean;
        isLast: boolean;
      };

  const rows = useMemo<VirtualRow[]>(() => {
    const out: VirtualRow[] = [];
    CATEGORIES.forEach((cat, idx) => {
      const items = byCategory.get(cat.id) ?? [];
      if (items.length === 0) return;
      const isOpen = openCategories.has(cat.id) || query.trim().length > 0;
      const solvedCount = items.reduce((acc, p) => acc + (solvedSet.has(p.id) ? 1 : 0), 0);
      out.push({
        type: "category",
        id: cat.id,
        name: cat.name,
        count: items.length,
        solvedCount,
        color: FOLDER_ORDER[idx % FOLDER_ORDER.length],
        isOpen,
      });
      if (isOpen) {
        items.forEach((p, itemIdx) => {
          out.push({
            type: "problem",
            problem: p,
            isActive: p.id === activeProblemId,
            isSolved: solvedSet.has(p.id),
            isBm: bmSet.has(p.id),
            isLast: itemIdx === items.length - 1,
          });
        });
      }
    });
    return out;
  }, [byCategory, openCategories, query, activeProblemId, solvedSet, bmSet]);

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => listRef.current,
    estimateSize: () => 34,
    overscan: 8,
  });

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

  const progressPct = CATALOG.length > 0 ? Math.round((solvedIds.length / CATALOG.length) * 100) : 0;

  return (
    <aside className="flex h-full flex-col border-r border-[var(--line)] bg-[var(--paper)] text-[var(--ink)]">
      {/* Header matching designed-to-scale Course sidebar */}
      <div className="space-y-3 border-b border-[var(--line)] px-4 pt-4 pb-3">
        <div className="flex items-center gap-2 text-[14px] font-extrabold text-[var(--ink)]">
          <FolderIcon color="slate" size={16} />
          <span>Problems</span>
          <span className="ml-auto text-[11px] font-semibold tabular-nums text-[var(--muted)]">
            {CATALOG.length} problems
          </span>
        </div>

        <label className="flex h-9 items-center gap-2 rounded-[9px] border-[1.3px] border-[var(--line-strong)] bg-[var(--bg-elevated)] px-2.5 text-xs focus-within:border-[var(--stroke-on)]">
          <Search className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
          <input
            type="search"
            aria-label="Search problems"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by #id, title, pattern…"
            className="w-full min-w-0 bg-transparent text-[12px] font-medium text-[var(--ink)] outline-none placeholder:text-[var(--muted-2)]"
          />
        </label>

        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "revision", label: "Revise" },
              { id: "bookmarked", label: "Saved" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={cn(
                "h-7 cursor-pointer px-2 text-[11px]",
                filter === f.id ? "dts-btn-pop" : "dts-btn-ghost text-[var(--ink-2)]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Virtualized colored folder tree */}
      <div
        ref={listRef}
        onScroll={(e) => saveDrawerState({ scrollTop: e.currentTarget.scrollTop })}
        className="flex-1 overflow-y-auto px-3 py-2"
      >
        {filtered.length === 0 ? (
          <div
            role="status"
            className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center"
          >
            <p className="text-xs font-extrabold text-[var(--ink)]">
              No matching problems
            </p>
            <p className="text-[11px] text-[var(--muted)]">
              Try a different keyword or reset the active filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setFilter("all");
              }}
              className="dts-btn-ghost mt-1 h-7 cursor-pointer px-3 text-[11px]"
            >
              Clear filters
            </button>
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
                      className="flex h-full w-full cursor-pointer items-center gap-2 rounded-[7px] px-1 text-left text-[12.5px] font-bold text-[var(--ink)] hover:bg-[var(--bg-hover)]"
                    >
                      {row.isOpen ? (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
                      )}
                      <FolderIcon color={row.color} size={16} />
                      <span className="truncate">{row.name}</span>
                      <span className="ml-auto shrink-0 pl-1 text-[10.5px] font-semibold tabular-nums text-[var(--muted-2)]">
                        {row.solvedCount}/{row.count}
                      </span>
                    </button>
                  ) : (
                    <div className="relative flex h-full items-center pl-8 pr-0.5">
                      {/* Vertical + horizontal tree connector matching designed-to-scale */}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "pointer-events-none absolute left-[18px] top-0 border-l border-[var(--line-strong)]",
                          row.isLast ? "h-1/2" : "bottom-0"
                        )}
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-[18px] top-1/2 w-2.5 border-t border-[var(--line-strong)]"
                      />
                      <button
                        type="button"
                        data-active={row.isActive ? "true" : undefined}
                        onClick={() => {
                          onSelectProblem(row.problem.id);
                          onCloseMobile?.();
                        }}
                        className={cn(
                          "flex h-[28px] w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2 text-left text-[11.5px] transition-all",
                          row.isActive
                            ? "dts-btn-pop"
                            : "border border-transparent font-medium text-[var(--ink)] hover:bg-[var(--bg-hover)] hover:underline"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-1.5 truncate">
                          {row.isSolved && (
                            <Check className="h-3 w-3 shrink-0 text-[var(--hl-green)]" />
                          )}
                          <span className="truncate">
                            {row.problem.id}. {row.problem.title}
                          </span>
                        </span>
                        {row.isBm && (
                          <Bookmark className="h-3 w-3 shrink-0 fill-current text-[var(--accent)]" />
                        )}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Tactile Progress & utility footer */}
      <div className="space-y-2.5 border-t border-[var(--line)] bg-[var(--paper-2)] px-4 py-3">
        <div>
          <div className="mb-1.5 flex items-center justify-between text-[11.5px] font-extrabold uppercase tracking-wide text-[var(--ink)]">
            <span>Progress</span>
            <span className="tabular-nums text-[var(--ink-2)]">
              {solvedIds.length} / {CATALOG.length}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-[7px] border-[1.3px] border-[var(--stroke-2)] bg-[var(--bg-elevated)]">
            <div
              className="h-full border-r border-[var(--stroke-2)] transition-all duration-500"
              style={{
                width: `${progressPct}%`,
                background: "linear-gradient(var(--green), var(--green-2))",
              }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleRandomUnsolved}
            className="dts-btn-ghost inline-flex h-7 cursor-pointer items-center gap-1.5 px-2.5 text-[11px]"
          >
            <Shuffle className="h-3 w-3" />
            Random
          </button>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleExport}
              title="Export progress JSON"
              aria-label="Export progress"
              className="dts-btn-ghost grid h-7 w-7 cursor-pointer place-items-center"
            >
              <Download className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Import progress JSON"
              aria-label="Import progress"
              className="dts-btn-ghost grid h-7 w-7 cursor-pointer place-items-center"
            >
              <Upload className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              title="Reset progress"
              aria-label="Reset progress"
              className="dts-btn-ghost grid h-7 w-7 cursor-pointer place-items-center"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImport}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
