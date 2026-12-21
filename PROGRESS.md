# PROGRESS — Trace (Top Interview 150)

Last updated: 2026-12-21
Status: **150 / 150 Handcrafted Exact Traces Complete — 0 Structured Pack Traces Remaining**

## Audit Snapshot
- **Engine**: `src/engine/core/TraceEngine.ts` (v2: private scan cursor, immutable frozen `Snapshot`, strict `read`/`test` immutability, frame & target slot validation, `#failure` latch, prefix-only `outputSource`, revision-guarded cancellable `Player.play`/`Player.once`) + `src/engine/core/stepViewFilter.ts` (`traceKind`-aware `Essential` / `Full` / `Output` views, `Step Into` / `Step Over` / `Step Out`, `Next decision` / `Next output`) + `src/engine/simulation/stringPrograms.mjs` (10 instrumented string algorithms, `MAX_STRING_OPS = 16,000`, `StringTraceVisualizer.tsx`).
- **Known Gap**: Optional visual browser QA pass across `1366×768` / `1280×720` / `390×844` and local `javac`/`python3` differential checks across the remaining 140 non-string solutions.
- **Completed Categories (23 / 23)**: 100% handcrafted across all 23 official LeetCode Top Interview 150 categories.
- **Regression Suite**: `regression-spec.test.ts` (**7 / 7**) + `trace-engine-spec.test.ts` (**18 / 18**) + `string-traces.test.ts` (**21 / 21**, incl. >800-step trace & >16,000-op hard error) + `scripts/verify-string-traces.mjs` (**32 / 32** exact JS / Python 3 / Java marker & result parity + oracle).
- **Verification**: `pnpm turbo run oxlint lint typecheck test build` (9/9 tasks green), `tsc --noEmit` (0 errors), ESLint (0 errors, 2 TanStack compiler warnings), Oxlint (0 errors), Vitest 4.1.12 (**201 / 201** passed across 5 files), `pnpm audit --audit-level=high` (**0 vulnerabilities**), `next build` + `@algotrace/solid` Vite build clean.

## Category Breakdown (23 Official Categories = 150)

| # | Category | Total | Handcrafted | Pack | Handcrafted IDs |
|---|----------|-------|-------------|------|-----------------|
| 01 | Array / String | 24 | 24 | 0 | All 24 handcrafted |
| 02 | Two Pointers | 5 | 5 | 0 | `#11, #15, #125, #167, #392` |
| 03 | Sliding Window | 4 | 4 | 0 | `#3, #30, #76, #209` |
| 04 | Matrix | 5 | 5 | 0 | `#36, #48, #54, #73, #289` |
| 05 | Hashmap | 9 | 9 | 0 | `#1, #49, #128, #202, #205, #219, #242, #290, #383` |
| 06 | Intervals | 4 | 4 | 0 | `#56, #57, #228, #452` |
| 07 | Stack | 5 | 5 | 0 | `#20, #71, #150, #155, #224` |
| 08 | Linked List | 11 | 11 | 0 | `#2, #19, #21, #25, #61, #82, #86, #92, #138, #141, #146` |
| 09 | Binary Tree General | 14 | 14 | 0 | All 14 handcrafted |
| 10 | Binary Tree BFS | 4 | 4 | 0 | `#102, #103, #199, #637` |
| 11 | Binary Search Tree | 3 | 3 | 0 | `#98, #230, #530` |
| 12 | Graph General | 6 | 6 | 0 | `#130, #133, #200, #207, #210, #399` |
| 13 | Graph BFS | 3 | 3 | 0 | `#127, #433, #909` |
| 14 | Trie | 3 | 3 | 0 | `#208, #211, #212` |
| 15 | Backtracking | 7 | 7 | 0 | `#17, #22, #39, #46, #52, #77, #79` |
| 16 | Divide & Conquer | 4 | 4 | 0 | `#23, #108, #148, #427` |
| 17 | Kadane's Algorithm | 2 | 2 | 0 | `#53, #918` |
| 18 | Binary Search | 7 | 7 | 0 | `#4, #33, #34, #35, #74, #153, #162` |
| 19 | Heap | 4 | 4 | 0 | `#215, #295, #373, #502` |
| 20 | Bit Manipulation | 6 | 6 | 0 | `#67, #136, #137, #190, #191, #201` |
| 21 | Math | 6 | 6 | 0 | `#9, #50, #66, #69, #149, #172` |
| 22 | 1D DP | 5 | 5 | 0 | `#70, #139, #198, #300, #322` |
| 23 | Multidimensional DP | 9 | 9 | 0 | `#5, #63, #64, #72, #97, #120, #123, #188, #221` |
| **Total** | **23 categories** | **150** | **150** | **0** | |

## Upgraded Components & UX
- `IntervalTimelineVisualizer.tsx` — proportional number-line bars, merged track, vertical arrows (`#452`)
- `StaircaseVisualizer.tsx` (`#70`), `HouseRowVisualizer.tsx` (`#198`)
- `RecursionTreeVisualizer.tsx` — top-down branching SVG tree with directed arrows, Call Stack & Valid Results
- `InputTraceBar.tsx` — always-visible top input strip supporting 2+ arrays/strings with per-input pointer highlighting
- `CodePanel.tsx` — Global vs Local variables with live `▲ +Δ` / `▼ Δ` delta badges
- `Sidebar.tsx` — persisted drawer state (`query`, `filter`, `openCategories`, `scrollTop`)
- `ExecutionEngine.ts` — `ProgramCounter`, `CallStackManager`, `FETCH` → `WRITEBACK` → `RETURN`

## Recent Engine Upgrades (`Trace-Engine` Refactor)
1. `src/engine/core/TraceEngine.ts` — `Replay` cursor with exact reversibility, frozen event patches, strict read/write/finish invariants, and `Player` ticketed cancellable scheduler.
2. `src/engine/core/stepViewFilter.ts` — semantic `Kind` classifier (`init`, `read`, `test`, `write`, `call`, `return`, `undo`, `output`, `finish`) powering `Essential` (default), `Full`, and `Output` playback modes over one event stream.
3. `src/engine/playback/usePlayback.ts` + `src/components/simulation/PlaybackControls.tsx` + `src/components/layout/Workspace.tsx` — wired `Essential | Full | Output` view switcher, compact step menu (`Next decision`, `Next output`, `Step into`, `Step over`, `Step out`), and inline notice when a raw step is hidden in Output mode.
4. `src/tests/trace-engine-spec.test.ts` — verified `Replay` invariants, `Player` cancellation, `#239` reference example (`k=3` → 6 emits `3,3,5,5,6,7`, `k=1` with 20 zeroes → 20 real output writes with no truncation), and view parity across `#228`, `#167`, `#77`, `#64`, `#88`, `#146`.
