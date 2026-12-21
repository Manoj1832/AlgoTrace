"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { Language, Theme, WorkspaceMode } from "@/engine/types";

export interface ProgressSnapshot {
  solvedIds: number[];
  revisionIds: number[];
  bookmarkedIds: number[];
  notes: Record<number, string>;
  lastVisitedId: number;
  recentIds: number[];
}

interface AppState {
  // Preferences
  language: Language;
  theme: Theme;
  mode: WorkspaceMode;
  sidebarCollapsed: boolean;
  dryRunCollapsed: boolean;

  // Learning progress
  solvedIds: number[];
  revisionIds: number[];
  bookmarkedIds: number[];
  notes: Record<number, string>;
  lastVisitedId: number;
  recentIds: number[];

  // Actions
  setLanguage: (language: Language) => void;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setMode: (mode: WorkspaceMode) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setDryRunCollapsed: (collapsed: boolean) => void;

  toggleSolved: (id: number) => void;
  toggleRevision: (id: number) => void;
  toggleBookmark: (id: number) => void;
  setNote: (id: number, text: string) => void;
  visitProblem: (id: number) => void;

  exportProgress: () => string;
  importProgress: (json: string) => { ok: boolean; error?: string };
  resetProgress: () => void;
}

const DEFAULT_PROGRESS: ProgressSnapshot = {
  solvedIds: [],
  revisionIds: [],
  bookmarkedIds: [],
  notes: {},
  lastVisitedId: 1,
  recentIds: [1],
};

function toggleId(list: number[], id: number): number[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      language: "java",
      theme: "light",
      mode: "learn",
      sidebarCollapsed: false,
      dryRunCollapsed: false,
      ...DEFAULT_PROGRESS,

      setLanguage: (language) => set({ language }),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((s) => ({ theme: s.theme === "dark" ? "light" : "dark" })),
      setMode: (mode) => set({ mode }),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
      setDryRunCollapsed: (dryRunCollapsed) => set({ dryRunCollapsed }),

      toggleSolved: (id) =>
        set((s) => ({ solvedIds: toggleId(s.solvedIds, id) })),
      toggleRevision: (id) =>
        set((s) => ({ revisionIds: toggleId(s.revisionIds, id) })),
      toggleBookmark: (id) =>
        set((s) => ({ bookmarkedIds: toggleId(s.bookmarkedIds, id) })),
      setNote: (id, text) =>
        set((s) => ({ notes: { ...s.notes, [id]: text } })),
      visitProblem: (id) =>
        set((s) => ({
          lastVisitedId: id,
          recentIds: [id, ...s.recentIds.filter((x) => x !== id)].slice(0, 12),
        })),

      exportProgress: () => {
        const s = get();
        const payload: ProgressSnapshot = {
          solvedIds: s.solvedIds,
          revisionIds: s.revisionIds,
          bookmarkedIds: s.bookmarkedIds,
          notes: s.notes,
          lastVisitedId: s.lastVisitedId,
          recentIds: s.recentIds,
        };
        return JSON.stringify(payload, null, 2);
      },

      importProgress: (json) => {
        try {
          const parsed = JSON.parse(json) as Partial<ProgressSnapshot>;
          if (!parsed || typeof parsed !== "object") {
            return { ok: false, error: "Invalid JSON structure." };
          }
          set({
            solvedIds: Array.isArray(parsed.solvedIds)
              ? parsed.solvedIds.filter((n) => typeof n === "number")
              : [],
            revisionIds: Array.isArray(parsed.revisionIds)
              ? parsed.revisionIds.filter((n) => typeof n === "number")
              : [],
            bookmarkedIds: Array.isArray(parsed.bookmarkedIds)
              ? parsed.bookmarkedIds.filter((n) => typeof n === "number")
              : [],
            notes:
              parsed.notes && typeof parsed.notes === "object"
                ? parsed.notes
                : {},
            lastVisitedId:
              typeof parsed.lastVisitedId === "number"
                ? parsed.lastVisitedId
                : 1,
            recentIds: Array.isArray(parsed.recentIds)
              ? parsed.recentIds.filter((n) => typeof n === "number")
              : [1],
          });
          return { ok: true };
        } catch {
          return { ok: false, error: "Failed to parse JSON file." };
        }
      },

      resetProgress: () => set({ ...DEFAULT_PROGRESS }),
    }),
    {
      name: "dsa-visualizer-top150-v1",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
