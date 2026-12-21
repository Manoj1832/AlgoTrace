# AlgoTrace — Project Plan (Top Interview 150 & NeetCode 250)

## Objective
Build a complete, offline-capable interactive DSA learning platform covering **298 unique LeetCode problems** across **25 categories** — all **150 official problems** from LeetCode's Top Interview 150 study plan plus all **148 unique additions** from NeetCode 250 (102 overlaps deduplicated) — with synchronized step-by-step simulations, Java & Python 3 solutions, custom inputs, dry-run tables, a LeetCode-style question viewer, and interview prep tooling.

## Architecture & Tech Stack
- **Framework:** Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- **Styling & UI:** Tailwind CSS v4 + Astryx (`@astryxdesign/core`) + `react-resizable-panels` (light/dark themes)
- **Motion & Icons:** Framer Motion (respecting `prefers-reduced-motion`), Lucide React
- **Code Highlighting:** Shiki (Java & Python 3 grammars)
- **Visualization:** Purpose-built SVG & DOM components (Array, Pointer, SlidingWindow, HashMap, Stack, Queue/Deque, LinkedList, Tree, Graph, Matrix, Heap, IntervalTimeline, Staircase, HouseRow, RecursionTree, DP, StringTrace)
- **State & Persistence:** Zustand + `localStorage` (progress, bookmarks, revision status, personal notes, language preference, theme, panel layouts, export/import JSON)
- **Data Tables & Virtualization:** `@tanstack/react-table` v9 + `@tanstack/react-virtual`
- **Testing & CI/CD:** Vitest 4 (engine, regression, string trace, output & depth suites + Python 3 `ast.parse` check), Oxlint, ESLint 10, Turborepo, GitHub Actions, Vercel

## Simulation Engine Design
- **Trace Engine v2** (`src/engine/core/TraceEngine.ts` + `src/engine/core/stepViewFilter.ts`): immutable snapshots, strict read/write invariants, cancellable playback scheduler, and `Essential` / `Full` / `Output` playback views over one event stream.
- **String Trace Engine** (`src/engine/simulation/stringPrograms.mjs`): instrumented Java/Python-paired string algorithms verified against an oracle and native `javac`/`python3` marker ordering.
- **Lazy-loaded problem modules** (`src/problems/registry.ts`): Top Interview 150 handcrafted modules load individually; NeetCode 250 additions live in 9 lazy-loaded modules under `src/problems/neetcode250/`.
- **Color system:** Blue (current), Green (result/success), Red (removed/invalid), Yellow (comparing), Purple (pointer/recursion), Orange (modified), Grey (unvisited/inactive) — always paired with labels/markers.

## Category Counts (25 Categories = 298 Unique Problems)
1. Array / String (36)
2. Two Pointers (10)
3. Sliding Window (8)
4. Matrix (5)
5. Hashmap (9)
6. Intervals (9)
7. Stack (15)
8. Linked List (16)
9. Binary Tree General (27)
10. Binary Tree BFS (4)
11. Binary Search Tree (3)
12. Graph General (20)
13. Graph BFS (3)
14. Trie (4)
15. Backtracking (17)
16. Divide & Conquer (4)
17. Kadane's Algorithm (2)
18. Binary Search (15)
19. Heap (13)
20. Bit Manipulation (11)
21. Math (12)
22. 1D Dynamic Programming (16)
23. Multidimensional DP (21)
24. Advanced Graphs (10)
25. Greedy (8)

## Status
All 298 unique problems are implemented, tested via Vitest and CI checks, and deployed to production at https://algotrace-eta.vercel.app. See [PROGRESS.md](PROGRESS.md) for current verification metrics and open polish items.
