# PROGRESS — AlgoTrace (Top Interview 150 & NeetCode 250)

Last updated: 2026-12-21
Status: **298 / 298 Unique Problems Implemented — 150 Top Interview 150 + 148 Unique NeetCode 250 (102 Overlaps Skipped)**

## Audit Snapshot
- **Engine**: `src/engine/core/TraceEngine.ts` (v2: private scan cursor, immutable frozen `Snapshot`, strict `read`/`test` immutability, frame & target slot validation, `#failure` latch, prefix-only `outputSource`, revision-guarded cancellable `Player.play`/`Player.once`) + `src/engine/core/stepViewFilter.ts` (`traceKind`-aware `Essential` / `Full` / `Output` views, `Step Into` / `Step Over` / `Step Out`, `Next decision` / `Next output`) + `src/engine/simulation/stringPrograms.mjs` (10 instrumented string algorithms, `MAX_STRING_OPS = 16,000`, `StringTraceVisualizer.tsx`).
- **NeetCode 250 Expansion**: Added all 148 unique missing problems from the official NeetCode 250 list across 9 lazy-loaded modules in `src/problems/neetcode250/` (`arrays-hashing`, `two-pointers-sw`, `stack-bs`, `linked-list`, `trees`, `heap-trie-bt`, `graphs`, `dp`, `greedy-intervals-math-bit`) + 2 new categories (`advanced-graphs`, `greedy`). All 102 overlaps with Top Interview 150 are skipped so there are zero duplicate IDs or slugs.
- **Known Gap**: Optional visual browser QA pass across `1366×768` / `1280×720` / `390×844` and local `javac`/`python3` differential checks across the non-string solutions.
- **Regression Suite**: `regression-spec.test.ts` (**7 / 7**) + `trace-engine-spec.test.ts` (**18 / 18**) + `string-traces.test.ts` (**21 / 21**) + `engine.test.ts` (**3 / 3**) + `phase2.test.ts` (**300 / 300**) + `simulation-outputs.test.ts` (**2 / 2**: all 577 outputs, step invariants, Python syntax & depth checks) + `scripts/verify-string-traces.mjs` (**32 / 32** exact JS / Python 3 / Java marker & result parity + oracle).
- **Verification**: `pnpm turbo run oxlint lint typecheck test build` (**5 / 5 tasks green**), `tsc --noEmit` (0 errors), ESLint (0 errors, 2 TanStack compiler warnings), Oxlint (0 errors), Vitest 4.1.12 (**351 / 351 passed** across 6 files, including `simulation-outputs.test.ts` checking all 577 example outputs, Python 3 `ast.parse` syntax, and depth guards on 14 upgraded visualizations), `next build` clean.
- **Cleanup**: Removed leftover `apps/solid` template and CI upload step; renamed `package.json` to `algotrace`; added root `README.md` and updated `PROJECT_PLAN.md` to reflect 298 problems across 25 categories.

## Category Breakdown (25 Categories = 298 Unique Problems)

| # | Category | Total | Top 150 | NeetCode 250 Added |
|---|----------|-------|---------|--------------------|
| 01 | Array / String | 36 | 24 | +12 |
| 02 | Two Pointers | 10 | 5 | +5 |
| 03 | Sliding Window | 8 | 4 | +4 |
| 04 | Matrix | 5 | 5 | 0 |
| 05 | Hashmap | 9 | 9 | 0 |
| 06 | Intervals | 9 | 4 | +5 |
| 07 | Stack | 15 | 5 | +10 |
| 08 | Linked List | 16 | 11 | +5 |
| 09 | Binary Tree General | 27 | 14 | +13 |
| 10 | Binary Tree BFS | 4 | 4 | 0 |
| 11 | Binary Search Tree | 3 | 3 | 0 |
| 12 | Graph General | 20 | 6 | +14 |
| 13 | Graph BFS | 3 | 3 | 0 |
| 14 | Trie | 4 | 3 | +1 |
| 15 | Backtracking | 17 | 7 | +10 |
| 16 | Divide & Conquer | 4 | 4 | 0 |
| 17 | Kadane's Algorithm | 2 | 2 | 0 |
| 18 | Binary Search | 15 | 7 | +8 |
| 19 | Heap | 13 | 4 | +9 |
| 20 | Bit Manipulation | 11 | 6 | +5 |
| 21 | Math | 12 | 6 | +6 |
| 22 | 1D DP | 16 | 5 | +11 |
| 23 | Multidimensional DP | 21 | 9 | +12 |
| 24 | Advanced Graphs | 10 | 0 | +10 |
| 25 | Greedy | 8 | 0 | +8 |
| **Total** | **25 categories** | **298** | **150** | **+148** |

## Key Modules
- `src/problems/catalog.ts` — 298 deduplicated catalog entries across 25 categories
- `src/problems/registry.ts` — checks handcrafted Top 150 first, then packs, then lazy-loaded `loadNeetCode250()`
- `src/problems/neetcode250/` — 9 focused modules (`helpers`, `arrays-hashing`, `two-pointers-sw`, `stack-bs`, `linked-list`, `trees`, `heap-trie-bt`, `graphs`, `dp`, `greedy-intervals-math-bit`)
- `src/components/visualizers/` — Array, Sliding Window, HashMap, Stack, Queue, Linked List, Tree, Graph, Matrix, Heap, Staircase, House Row, Interval Timeline, Recursion Tree, DP, and StringTrace visualizers
