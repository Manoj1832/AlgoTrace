# AlgoTrace

Interactive algorithm simulation workspace covering **298 unique LeetCode problems** across **25 categories** — every problem from the official **Top Interview 150** plus all **148 unique additions from NeetCode 250** (102 overlaps deduplicated).

**Live:** https://algotrace-eta.vercel.app

## Highlights

- **Synchronized step-by-step playback** — Play, Pause, Next/Previous, Restart, Jump to decision/output, Step Into/Over/Out, speed control (`0.25x`–`4x`), keyboard shortcuts (`Space`, `←`, `→`, `R`), and `Essential` / `Full` / `Output` trace views powered by Trace Engine v2.
- **Purpose-built visualizers** — Array, Two Pointers, Sliding Window, HashMap, Stack, Queue, Linked List, Binary Tree/BST, Graph, Matrix, Heap, Interval Timeline, DP table, Staircase, House Row, Recursion Tree, and instrumented String Trace views.
- **Dual-language code panel** — Java (default) and Python 3 solutions with Shiki syntax highlighting, live line synchronization, global/local variable deltas, and approach switching.
- **LeetCode-style question viewer** — Click **View question** beside any problem title to read the description, examples (with one-click **Run example**), constraints/edge cases, collapsible hints, follow-ups, and reference links.
- **Custom inputs & dry-run table** — Edit inputs per problem with validation, inspect virtualized dry-run tables (`@tanstack/react-table` v9 + `@tanstack/react-virtual`), and track solved/revision/bookmark status and personal notes in `localStorage`.
- **Resizable IDE workspace** — Drag-to-resize panes (`react-resizable-panels`), fullscreen visualization/code toggles, temporary Problems drawer, Learn/Practice/Interview modes, and dark/light themes built with Astryx.

## Tech Stack

- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- Tailwind CSS v4 + Astryx (`@astryxdesign/core`) + Framer Motion + Lucide React
- Shiki (client-side Java & Python highlighting)
- `react-resizable-panels`, `@tanstack/react-table` v9, `@tanstack/react-virtual`, Zustand
- Vitest 4, ESLint 10, Oxlint, Turborepo, GitHub Actions, Vercel

## Development

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Verification

```bash
node scripts/verify-string-traces.mjs
pnpm turbo run oxlint lint typecheck test build
```

- `src/tests/phase2.test.ts` — validates catalog uniqueness (298 IDs, 298 slugs, 25 categories), loading, line bounds, and outputs.
- `src/tests/simulation-outputs.test.ts` — verifies every built-in example output across all 298 problems, step invariants, Python 3 `ast.parse` syntax validity, and non-regression depth checks on upgraded traces.
- `src/tests/trace-engine-spec.test.ts` & `src/tests/regression-spec.test.ts` — verifies Trace Engine v2 reversibility, cancellation, and view parity.
- `src/tests/string-traces.test.ts` & `scripts/verify-string-traces.mjs` — verifies the 10 instrumented string algorithms against an oracle and native Java/Python marker parity.

## Category Coverage (298 Unique Problems)

| Category | Count | Category | Count |
| --- | ---: | --- | ---: |
| Array / String | 36 | Trie | 4 |
| Two Pointers | 10 | Backtracking | 17 |
| Sliding Window | 8 | Divide & Conquer | 4 |
| Matrix | 5 | Kadane's Algorithm | 2 |
| Hashmap | 9 | Binary Search | 15 |
| Intervals | 9 | Heap | 13 |
| Stack | 15 | Bit Manipulation | 11 |
| Linked List | 16 | Math | 12 |
| Binary Tree General | 27 | 1D Dynamic Programming | 16 |
| Binary Tree BFS | 4 | Multidimensional DP | 21 |
| Binary Search Tree | 3 | Advanced Graphs | 10 |
| Graph General | 20 | Greedy | 8 |
| Graph BFS | 3 | **Total** | **298** |

## Project Layout

```text
src/
  app/                 Next.js App Router entry & global theme tokens
  components/
    layout/            Workspace, Problems drawer, BottomSection
    editor/            Shiki code panel & variable tracker
    simulation/        Playback controls, DryRunTable, QuestionModal, CustomInputModal
    visualizers/       Reusable algorithm visualizers
  engine/
    core/              TraceEngine v2 & stepViewFilter
    playback/          Cancellable playback hook
    simulation/        StepBuilder & instrumented stringPrograms.mjs
    types/             Shared TypeScript contracts
  problems/            Catalog, lazy registry, Top Interview 150 & NeetCode 250 modules
  stores/              Zustand persisted user progress store
  tests/               Vitest unit, regression, output & depth suites
scripts/
  verify-string-traces.mjs  Cross-runtime JS / Python 3 / Java marker verifier
```
