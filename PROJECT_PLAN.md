# DSA Visualizer — Top Interview 150: Project Plan

## Objective
Build a complete, offline-capable interactive DSA learning platform covering all **150 official problems** from LeetCode's Top Interview 150 study plan with synchronized step-by-step algorithm simulations, Java & Python 3 implementations, custom inputs, dry-run tables, and interview prep tooling.

## Architecture & Tech Stack
- **Framework:** Next.js App Router + TypeScript
- **Styling:** Tailwind CSS (neutral dark/light themes inspired by Linear, LeetCode, VS Code, Visualgo)
- **Motion & Icons:** Framer Motion (respecting `prefers-reduced-motion`), Lucide React
- **Code Highlighting:** Shiki (with Java & Python 3 grammars, bundled client-side for offline use)
- **Visualization:** Purpose-built SVG components (Array, Pointer, SlidingWindow, HashMap, Stack, Queue/Deque, LinkedList, Tree, Graph, Matrix, Heap, Trie, RecursionTree, CallStack, DP, Bit)
- **State & Persistence:** Zustand + `localStorage` (progress, bookmarks, revision status, personal notes, language preference, theme, export/import JSON)
- **Testing:** Vitest (unit + simulation verification + randomized differential tests where applicable), Playwright (browser verification), local `javac 21`/`java 25` and `python3 3.14` execution verification

## Simulation Engine Design
Deterministic, pure-function step generator per problem & approach:
```ts
export interface SimulationStep {
  id: number;
  operation: string;
  javaLines: number[];
  pythonLines: number[];
  variables: Record<string, unknown>;
  pointers: Record<string, number | string>;
  dataStructures: Record<string, unknown>;
  highlights: Highlight[];
  explanation: string;
  condition?: string;
  conditionResult?: boolean;
  output?: unknown;
  callStack?: StackFrame[];
  isIterationBoundary?: boolean;
  isOutputStep?: boolean;
  changedKeys?: string[];
  dryRun?: Record<string, string | number>;
}
```
- Immutable step snapshots with bounded step caps to protect 8 GB RAM / AMD Ryzen 3 7320U laptops.
- Lazy-loaded per-problem modules (`import()`) so only the active problem and visualizer load at runtime.
- Equivalent logical step indices across Java and Python 3 switching.

## Color System (Consistent Across All 150 Problems)
- **Blue:** Current element (`#3b82f6`)
- **Green:** Correct result / maximum / success (`#22c55e`)
- **Red:** Removed element / invalid condition (`#ef4444`)
- **Yellow:** Comparing elements (`#eab308`)
- **Purple:** Pointer or recursive call (`#a855f7`)
- **Orange:** Modified value (`#f97316`)
- **Grey:** Unvisited or inactive element (`#6b7280`)
Always paired with text labels and pointer markers (never color alone).

## Official Top Interview 150 Category Counts (Total: 150)
1. Array / String (24)
2. Two Pointers (5)
3. Sliding Window (4)
4. Matrix (5)
5. Hashmap (9)
6. Intervals (4)
7. Stack (5)
8. Linked List (11)
9. Binary Tree General (14)
10. Binary Tree BFS (4)
11. Binary Search Tree (3)
12. Graph General (6)
13. Graph BFS (3)
14. Trie (3)
15. Backtracking (7)
16. Divide and Conquer (4)
17. Kadane's Algorithm (2)
18. Binary Search (7)
19. Heap (4)
20. Bit Manipulation (6)
21. Math (6)
22. 1D Dynamic Programming (5)
23. Multidimensional Dynamic Programming (9)

## Phased Execution
- **Phase 1:** Scaffold Next.js app, design tokens, catalog of all 150 official problem entries (metadata only, strictly marked pending until fully implemented & tested), simulation engine, reusable SVG visualizers, 3-panel resizable workspace.
- **Phase 2:** Implement 10 representative problems end-to-end (1, 121, 20, 209, 141, 104, 200, 22, 35, 70) + verify UI, tests, Java & Python compilation/execution.
- **Phase 3:** Scale remaining 140 problems category by category in batches of 10, updating `PROGRESS.md` after every batch.
- **Phase 4:** Full testing, optimization, accessibility & mobile responsive polish.
- **Phase 5:** Final audit against all 150 official problems.
