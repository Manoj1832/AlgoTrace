import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder, arrOfNum, arrOfStr, makeNCProblem, numVal, strVal } from "./helpers";

function parseJson<T>(val: unknown, fallback: T): T {
  if (typeof val === "string") {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return (val as T) ?? fallback;
}

function makeNodes(n: number, labels?: string[]) {
  return Array.from({ length: n }, (_, i) => ({ id: i, label: labels ? labels[i] : String(i) }));
}

function makeUF(n: number) {
  const parent = Array.from({ length: n }, (_, i) => i);
  const rank = new Array(n).fill(0);
  const find = (x: number): number => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]];
      x = parent[x];
    }
    return x;
  };
  const union = (a: number, b: number): boolean => {
    let ra = find(a);
    let rb = find(b);
    if (ra === rb) return false;
    if (rank[ra] < rank[rb]) [ra, rb] = [rb, ra];
    parent[rb] = ra;
    if (rank[ra] === rank[rb]) rank[ra]++;
    return true;
  };
  return { parent, find, union };
}

export const NC_GRAPHS: ProblemDefinition[] = [
  // ── Graphs (+14) ──
  makeNCProblem({
    id: 463,
    slug: "island-perimeter",
    title: "Island Perimeter",
    difficulty: "Easy",
    category: "graph-general",
    pattern: "Grid Edge Counting",
    visualizer: "graph",
    approachId: "grid-perimeter",
    approachName: "Count Land & Shared Edges",
    timeComplexity: "O(m · n)",
    spaceComplexity: "O(1)",
    problem: "Given a binary grid with one island (1 = land, 0 = water), return its perimeter.",
    intuition: [
      "Every land cell contributes 4 sides to the perimeter.",
      "If the cell above is land, subtract 2 shared sides.",
      "If the cell to the left is land, subtract 2 shared sides.",
    ],
    whyItWorks: "Checking only top and left neighbors counts every internal shared border exactly once.",
    commonMistake: ["Subtracting 1 instead of 2 per shared edge (both cells lose a border)."],
    edgeCases: ["Single land cell [[1]] → 4", "Full row of land [[1,1,1]] → 8"],
    followUp: ["How would you solve it if there are multiple islands?", "Use DFS from a chosen land cell instead of scanning the entire grid."],
    hint: "Add 4 for each 1; subtract 2 if up or left is also 1.",
    javaCode: `class Solution {
    public int islandPerimeter(int[][] grid) {
        int perim = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (grid[r][c] == 1) {
                    perim += 4;
                    if (r > 0 && grid[r - 1][c] == 1) perim -= 2;
                    if (c > 0 && grid[r][c - 1] == 1) perim -= 2;
                }
            }
        }
        return perim;
    }
}`,
    pythonCode: `class Solution:
    def islandPerimeter(self, grid: list[list[int]]) -> int:
        perim = 0
        for r in range(len(grid)):
            for c in range(len(grid[0])):
                if grid[r][c] == 1:
                    perim += 4
                    if r > 0 and grid[r - 1][c] == 1: perim -= 2
                    if c > 0 and grid[r][c - 1] == 1: perim -= 2
        return perim`,
    inputFields: [{ key: "grid", label: "grid JSON", type: "string", placeholder: "[[0,1,0,0],[1,1,1,0],[0,1,0,0],[1,1,0,0]]" }],
    examples: [
      {
        name: "Example 1",
        inputLabel: "4×4 island",
        input: { grid: [[0, 1, 0, 0], [1, 1, 1, 0], [0, 1, 0, 0], [1, 1, 0, 0]] },
        expectedOutput: 16,
      },
      { name: "Single Cell", inputLabel: "[[1]]", input: { grid: [[1]] }, expectedOutput: 4 },
    ],
    dryRunColumns: ["cell", "delta", "perim"],
    simulate: (input) => {
      const grid = parseJson<number[][]>(input.grid, [[0, 1, 0, 0], [1, 1, 1, 0], [0, 1, 0, 0], [1, 1, 0, 0]]);
      const sb = new StepBuilder();
      let perim = 0;
      sb.add({
        operation: "Init perim = 0",
        javaLines: [3],
        pythonLines: [3],
        variables: { perim },
        dataStructures: { grid: grid.map((r) => [...r]), gridTitle: "island grid" },
        explanation: "Scan grid row by row to tally land edges.",
        dryRun: { cell: "-", delta: 0, perim: 0 },
      });
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[0].length; c++) {
          if (grid[r][c] === 1) {
            let delta = 4;
            const reasons = ["+4 land"];
            if (r > 0 && grid[r - 1][c] === 1) {
              delta -= 2;
              reasons.push("-2 top");
            }
            if (c > 0 && grid[r][c - 1] === 1) {
              delta -= 2;
              reasons.push("-2 left");
            }
            perim += delta;
            sb.add({
              operation: `(${r},${c}) ${reasons.join(" ")}`,
              javaLines: [6, 7, 8, 9],
              pythonLines: [6, 7, 8, 9],
              variables: { r, c, delta, perim },
              dataStructures: { grid: grid.map((row) => [...row]), gridTitle: `perim = ${perim}` },
              highlights: [{ target: "cell", key: `${r},${c}`, color: "green", label: delta >= 0 ? `+${delta}` : String(delta) }],
              explanation: `Land at (${r},${c}): ${reasons.join(", ")} → perimeter ${perim}.`,
              isIterationBoundary: true,
              dryRun: { cell: `(${r},${c})`, delta, perim },
            });
          }
        }
      }
      sb.add({
        operation: `Return ${perim}`,
        javaLines: [13],
        pythonLines: [10],
        variables: { result: perim },
        dataStructures: { grid: grid.map((r) => [...r]), gridTitle: "island grid" },
        explanation: `Final island perimeter is ${perim}.`,
        output: perim,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 953,
    slug: "verifying-an-alien-dictionary",
    title: "Verifying an Alien Dictionary",
    difficulty: "Easy",
    category: "graph-general",
    pattern: "Custom Lexicographic Order",
    visualizer: "array",
    approachId: "order-rank-map",
    approachName: "Rank Map Adjacent Check",
    timeComplexity: "O(total chars)",
    spaceComplexity: "O(1)",
    problem: "Given words and a 26-letter alien alphabet order, return true if words are sorted lexicographically.",
    intuition: [
      "Map every character in order to its numeric rank 0..25.",
      "Compare each adjacent pair (words[i], words[i+1]) character by character.",
      "At the first mismatch, left rank must be smaller; if one is a prefix, shorter must come first.",
    ],
    whyItWorks: "Lexicographic order is transitive, so checking every adjacent pair proves the entire list is sorted.",
    commonMistake: ["Forgetting prefix case like ['apple', 'app'] which is invalid."],
    edgeCases: ["Identical words ['a','a'] → true", "Prefix longer first ['apple','app'] → false"],
    followUp: ["How would you recover an unknown order from sorted words?", "Build a precedence graph and run topological sort (#269)."],
    hint: "Find first differing index; return false if rank1 > rank2 or len1 > len2.",
    javaCode: `class Solution {
    public boolean isAlienSorted(String[] words, String order) {
        int[] rank = new int[26];
        for (int i = 0; i < 26; i++) rank[order.charAt(i) - 'a'] = i;
        for (int i = 0; i < words.length - 1; i++) {
            String a = words[i], b = words[i + 1];
            int minLen = Math.min(a.length(), b.length());
            int j = 0;
            while (j < minLen && a.charAt(j) == b.charAt(j)) j++;
            if (j == minLen) {
                if (a.length() > b.length()) return false;
            } else if (rank[a.charAt(j) - 'a'] > rank[b.charAt(j) - 'a']) {
                return false;
            }
        }
        return true;
    }
}`,
    pythonCode: `class Solution:
    def isAlienSorted(self, words: list[str], order: str) -> bool:
        rank = {c: i for i, c in enumerate(order)}
        for a, b in zip(words, words[1:]):
            for c1, c2 in zip(a, b):
                if c1 != c2:
                    if rank[c1] > rank[c2]: return False
                    break
            else:
                if len(a) > len(b): return False
        return True`,
    inputFields: [
      { key: "words", label: "words", type: "string-array", placeholder: '["hello","leetcode"]' },
      { key: "order", label: "order", type: "string", placeholder: "hlabcdefgijkmnopqrstuvwxyz" },
    ],
    examples: [
      {
        name: "Example 1",
        inputLabel: "hello, leetcode",
        input: { words: ["hello", "leetcode"], order: "hlabcdefgijkmnopqrstuvwxyz" },
        expectedOutput: true,
      },
      {
        name: "Prefix Invalid",
        inputLabel: "apple, app",
        input: { words: ["apple", "app"], order: "abcdefghijklmnopqrstuvwxyz" },
        expectedOutput: false,
      },
    ],
    dryRunColumns: ["pair", "diff", "ok"],
    simulate: (input) => {
      const words = arrOfStr(input.words, ["hello", "leetcode"]);
      const order = strVal(input.order, "hlabcdefgijkmnopqrstuvwxyz");
      const rank: Record<string, number> = {};
      for (let i = 0; i < order.length; i++) rank[order[i]] = i;
      const sb = new StepBuilder();
      for (let i = 0; i < words.length - 1; i++) {
        const a = words[i];
        const b = words[i + 1];
        let j = 0;
        const minLen = Math.min(a.length, b.length);
        while (j < minLen && a[j] === b[j]) j++;
        if (j === minLen) {
          const ok = a.length <= b.length;
          sb.add({
            operation: `Prefix check "${a}" vs "${b}"`,
            javaLines: [10, 11],
            pythonLines: [9, 10],
            variables: { a, b, ok },
            pointers: { a: i, b: i + 1 },
            dataStructures: { array: words, arrayLabel: "words", map: { [a]: a.length, [b]: b.length }, mapTitle: "lengths" },
            highlights: [{ target: "array", key: i, color: ok ? "green" : "red" }, { target: "array", key: i + 1, color: ok ? "green" : "red" }],
            explanation: ok ? `"${a}" is shorter prefix of "${b}".` : `"${a}" is longer than prefix "${b}" → false.`,
            isIterationBoundary: true,
            dryRun: { pair: `${a}/${b}`, diff: "prefix", ok: String(ok) },
            ...(ok ? {} : { output: false, isOutputStep: true }),
          });
          if (!ok) return sb.build();
        } else {
          const ra = rank[a[j]] ?? 0;
          const rb = rank[b[j]] ?? 0;
          const ok = ra < rb;
          sb.add({
            operation: `Compare ${a[j]}(${ra}) vs ${b[j]}(${rb})`,
            javaLines: [12, 13],
            pythonLines: [6, 7],
            variables: { a, b, j, c1: a[j], c2: b[j], ra, rb },
            pointers: { a: i, b: i + 1 },
            dataStructures: { array: words, arrayLabel: "words", map: { [a[j]]: ra, [b[j]]: rb }, mapTitle: "alien rank" },
            highlights: [{ target: "array", key: i, color: ok ? "green" : "red" }, { target: "array", key: i + 1, color: ok ? "green" : "red" }],
            explanation: ok ? `${a[j]} comes before ${b[j]} in alien order.` : `${a[j]} comes after ${b[j]} → return false.`,
            isIterationBoundary: true,
            dryRun: { pair: `${a}/${b}`, diff: `${a[j]} vs ${b[j]}`, ok: String(ok) },
            ...(ok ? {} : { output: false, isOutputStep: true }),
          });
          if (!ok) return sb.build();
        }
      }
      sb.add({
        operation: "Return true",
        javaLines: [16],
        pythonLines: [11],
        variables: { result: true },
        dataStructures: { array: words, arrayLabel: "words" },
        explanation: "All adjacent word pairs respect the alien alphabet.",
        output: true,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 997,
    slug: "find-the-town-judge",
    title: "Find the Town Judge",
    difficulty: "Easy",
    category: "graph-general",
    pattern: "In-Degree − Out-Degree",
    visualizer: "graph",
    approachId: "net-trust-degree",
    approachName: "Net Trust Score",
    timeComplexity: "O(n + E)",
    spaceComplexity: "O(n)",
    problem: "Given n people (1..n) and directed trust pairs [a, b], find the person trusted by everyone else who trusts nobody, or return -1.",
    intuition: [
      "Maintain score[person] = inDegree - outDegree.",
      "For each [a, b], decrement score[a] and increment score[b].",
      "The judge is the unique person with score == n - 1.",
    ],
    whyItWorks: "Trusting nobody keeps outDegree = 0 while being trusted by all n-1 others gives inDegree = n-1.",
    commonMistake: ["Returning early before processing all edges, or missing n = 1 case."],
    edgeCases: ["n = 1, trust = [] → 1", "Mutual trust cycle → -1"],
    followUp: ["Can two people both have score n - 1?", "No, because they cannot both trust nobody while being trusted by the other."],
    hint: "Compute inDegree - outDegree for 1..n; return i where score[i] == n - 1.",
    javaCode: `class Solution {
    public int findJudge(int n, int[][] trust) {
        int[] score = new int[n + 1];
        for (int[] t : trust) {
            score[t[0]]--;
            score[t[1]]++;
        }
        for (int i = 1; i <= n; i++) {
            if (score[i] == n - 1) return i;
        }
        return -1;
    }
}`,
    pythonCode: `class Solution:
    def findJudge(self, n: int, trust: list[list[int]]) -> int:
        score = [0] * (n + 1)
        for a, b in trust:
            score[a] -= 1
            score[b] += 1
        for i in range(1, n + 1):
            if score[i] == n - 1: return i
        return -1`,
    inputFields: [
      { key: "n", label: "n", type: "number", placeholder: "3" },
      { key: "trust", label: "trust JSON", type: "string", placeholder: "[[1,3],[2,3]]" },
    ],
    examples: [
      { name: "Example 1", inputLabel: "n=3, [[1,3],[2,3]]", input: { n: 3, trust: [[1, 3], [2, 3]] }, expectedOutput: 3 },
      { name: "No Judge", inputLabel: "n=3, [[1,3],[2,3],[3,1]]", input: { n: 3, trust: [[1, 3], [2, 3], [3, 1]] }, expectedOutput: -1 },
    ],
    dryRunColumns: ["edge", "scores"],
    simulate: (input) => {
      const n = numVal(input.n, 3);
      const trust = parseJson<[number, number][]>(input.trust, [[1, 3], [2, 3]]);
      const score = new Array(n + 1).fill(0);
      const nodes = Array.from({ length: n }, (_, i) => ({ id: i + 1, label: String(i + 1) }));
      const edges = trust.map(([from, to]) => ({ from, to, directed: true }));
      const sb = new StepBuilder();
      for (const [a, b] of trust) {
        score[a]--;
        score[b]++;
        const map: Record<string, number> = {};
        for (let i = 1; i <= n; i++) map[String(i)] = score[i];
        sb.add({
          operation: `${a} trusts ${b}`,
          javaLines: [5, 6],
          pythonLines: [5, 6],
          variables: { a, b, scoreA: score[a], scoreB: score[b] },
          dataStructures: { graph: { nodes, edges }, graphTitle: "Trust Graph", map, mapTitle: "in − out" },
          highlights: [{ target: "node", key: a, color: "red", label: "out" }, { target: "node", key: b, color: "green", label: "in" }],
          explanation: `score[${a}]=${score[a]}, score[${b}]=${score[b]}.`,
          isIterationBoundary: true,
          dryRun: { edge: `${a}→${b}`, scores: JSON.stringify(score.slice(1)) },
        });
      }
      const judge = score.slice(1).findIndex((v) => v === n - 1);
      const ans = judge === -1 ? -1 : judge + 1;
      const map: Record<string, number> = {};
      for (let i = 1; i <= n; i++) map[String(i)] = score[i];
      sb.add({
        operation: `Return ${ans}`,
        javaLines: [9, 11],
        pythonLines: [8, 9],
        variables: { result: ans, target: n - 1 },
        dataStructures: { graph: { nodes, edges }, graphTitle: "Trust Graph", map, mapTitle: "in − out" },
        highlights: ans !== -1 ? [{ target: "node", key: ans, color: "green", label: "judge" }] : [],
        explanation: ans !== -1 ? `Person ${ans} has net trust score ${n - 1}.` : `No person reaches score ${n - 1}.`,
        output: ans,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 695,
    slug: "max-area-of-island",
    title: "Max Area of Island",
    difficulty: "Medium",
    category: "graph-general",
    pattern: "DFS Flood Fill",
    visualizer: "graph",
    approachId: "dfs-flood-area",
    approachName: "DFS Flood Fill Area",
    timeComplexity: "O(m · n)",
    spaceComplexity: "O(m · n)",
    problem: "Return the maximum number of connected 1-cells (4-directionally) in a binary grid.",
    intuition: [
      "Iterate over every cell; when you hit unvisited land (1), launch DFS.",
      "Sink each visited land cell to 0 so it is never counted twice.",
      "Sum 1 + area of all 4 neighbors and update best max area.",
    ],
    whyItWorks: "Each connected component is visited once and its exact size is returned.",
    commonMistake: ["Forgetting bounds checks or counting diagonally adjacent cells."],
    edgeCases: ["All water [[0,0]] → 0", "Single land [[1]] → 1"],
    followUp: ["How do you avoid modifying input grid?", "Keep a visited boolean matrix or set."],
    hint: "dfs(r,c) marks grid[r][c]=0 and sums 4 neighbors.",
    javaCode: `class Solution {
    public int maxAreaOfIsland(int[][] grid) {
        int best = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (grid[r][c] == 1) best = Math.max(best, dfs(grid, r, c));
            }
        }
        return best;
    }
    private int dfs(int[][] g, int r, int c) {
        if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] == 0) return 0;
        g[r][c] = 0;
        return 1 + dfs(g, r + 1, c) + dfs(g, r - 1, c) + dfs(g, r, c + 1) + dfs(g, r, c - 1);
    }
}`,
    pythonCode: `class Solution:
    def maxAreaOfIsland(self, grid: list[list[int]]) -> int:
        def dfs(r: int, c: int) -> int:
            if r < 0 or c < 0 or r >= len(grid) or c >= len(grid[0]) or grid[r][c] == 0:
                return 0
            grid[r][c] = 0
            return 1 + dfs(r+1,c) + dfs(r-1,c) + dfs(r,c+1) + dfs(r,c-1)
        return max((dfs(r, c) for r in range(len(grid)) for c in range(len(grid[0])) if grid[r][c]), default=0)`,
    inputFields: [{ key: "grid", label: "grid JSON", type: "string", placeholder: "[[0,0,1,0],[1,1,1,0],[0,1,0,0],[1,1,0,0]]" }],
    examples: [
      { name: "Example 1", inputLabel: "4×4 grid", input: { grid: [[0, 0, 1, 0], [1, 1, 1, 0], [0, 1, 0, 0], [1, 0, 0, 0]] }, expectedOutput: 5 },
      { name: "All Water", inputLabel: "[[0,0],[0,0]]", input: { grid: [[0, 0], [0, 0]] }, expectedOutput: 0 },
    ],
    dryRunColumns: ["start", "area", "best"],
    simulate: (input) => {
      const grid = parseJson<number[][]>(input.grid, [[0, 0, 1, 0], [1, 1, 1, 0], [0, 1, 0, 0], [1, 0, 0, 0]]).map((r) => [...r]);
      const R = grid.length;
      const C = grid[0].length;
      const sb = new StepBuilder();
      let best = 0;
      const flood = (sr: number, sc: number) => {
        const stack: [number, number][] = [[sr, sc]];
        let area = 0;
        const cells: { target: "cell"; key: string; color: "green" | "blue" }[] = [];
        while (stack.length > 0) {
          const [r, c] = stack.pop()!;
          if (r < 0 || c < 0 || r >= R || c >= C || grid[r][c] !== 1) continue;
          grid[r][c] = 0;
          area++;
          cells.push({ target: "cell", key: `${r},${c}`, color: "green" });
          stack.push([r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]);
          sb.add({
            operation: `Visit (${r},${c}) · area=${area}`,
            javaLines: [13, 14],
            pythonLines: [6, 7],
            variables: { r, c, area, best: Math.max(best, area) },
            dataStructures: { grid: grid.map((row) => [...row]), gridTitle: `island area=${area}`, stack: stack.slice(0, 6).map(([rr, cc]) => `(${rr},${cc})`), stackTitle: "DFS stack" },
            highlights: [...cells.slice(0, -1), { target: "cell", key: `${r},${c}`, color: "blue", label: String(area) }],
            explanation: `Sank land cell (${r},${c}) — current island area is ${area}.`,
            isIterationBoundary: true,
            dryRun: { start: `(${sr},${sc})`, area, best: Math.max(best, area) },
          });
        }
        return { area, cells };
      };
      if (grid.every((row) => row.every((v) => v === 0))) {
        sb.add({ operation: "Scan grid (all water)", javaLines: [4, 5], pythonLines: [8], variables: { best: 0 }, dataStructures: { grid: grid.map((r) => [...r]), gridTitle: "all water" }, explanation: "No land cells (1) found in grid.", dryRun: { start: "none", area: 0, best: 0 } });
      }
      for (let r = 0; r < R; r++) {
        for (let c = 0; c < C; c++) {
          if (grid[r][c] === 1) {
            const { area, cells } = flood(r, c);
            best = Math.max(best, area);
            sb.add({
              operation: `Finished island (${r},${c}): area=${area}`,
              javaLines: [6],
              pythonLines: [8],
              variables: { r, c, area, best },
              dataStructures: { grid: grid.map((row) => [...row]), gridTitle: `sunk island · best=${best}` },
              highlights: cells,
              explanation: `Island starting at (${r},${c}) has total area ${area}. Best = ${best}.`,
              dryRun: { start: `(${r},${c})`, area, best },
            });
          }
        }
      }
      sb.add({
        operation: `Return ${best}`,
        javaLines: [9],
        pythonLines: [8],
        variables: { result: best },
        dataStructures: { grid: grid.map((r) => [...r]), gridTitle: "done" },
        explanation: `Maximum island area is ${best}.`,
        output: best,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 286,
    slug: "walls-and-gates",
    title: "Walls and Gates",
    difficulty: "Medium",
    category: "graph-general",
    pattern: "Multi-Source BFS",
    visualizer: "graph",
    approachId: "multi-bfs-gates",
    approachName: "Multi-Source BFS from Gates",
    timeComplexity: "O(m · n)",
    spaceComplexity: "O(m · n)",
    problem: "Fill each empty room (INF = 2147483647) with the distance to its nearest gate (0). Walls are -1.",
    intuition: [
      "Push every gate (0) into the BFS queue simultaneously.",
      "Expand level by level to adjacent INF rooms.",
      "First visit guarantees the shortest distance from any gate.",
    ],
    whyItWorks: "Unweighted BFS waves leave all gates at distance 0, so every room is reached via a minimum-step path.",
    commonMistake: ["Running separate BFS from every empty room causes O((mn)^2) time."],
    edgeCases: ["Unreachable room stays INF", "No gates leaves all rooms INF"],
    followUp: ["Why not DFS?", "DFS does not guarantee shortest path on first visit, so cells get revisited."],
    hint: "Start BFS with all 0-cells in the queue; update INF neighbors to dist + 1.",
    javaCode: `class Solution {
    public void wallsAndGates(int[][] rooms) {
        int m = rooms.length, n = rooms[0].length, INF = 2147483647;
        Deque<int[]> q = new ArrayDeque<>();
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (rooms[r][c] == 0) q.offer(new int[]{r, c});
        int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            for (int[] d : dirs) {
                int nr = cur[0] + d[0], nc = cur[1] + d[1];
                if (nr >= 0 && nc >= 0 && nr < m && nc < n && rooms[nr][nc] == INF) {
                    rooms[nr][nc] = rooms[cur[0]][cur[1]] + 1;
                    q.offer(new int[]{nr, nc});
                }
            }
        }
    }
}`,
    pythonCode: `class Solution:
    def wallsAndGates(self, rooms: list[list[int]]) -> None:
        m, n, INF = len(rooms), len(rooms[0]), 2147483647
        q = deque((r, c) for r in range(m) for c in range(n) if rooms[r][c] == 0)
        while q:
            r, c = q.popleft()
            for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < m and 0 <= nc < n and rooms[nr][nc] == INF:
                    rooms[nr][nc] = rooms[r][c] + 1
                    q.append((nr, nc))`,
    inputFields: [{ key: "rooms", label: "rooms JSON (use 999 for INF)", type: "string", placeholder: "[[999,-1,0,999],[999,999,999,-1],[999,-1,999,-1],[0,-1,999,999]]" }],
    examples: [
      {
        name: "Example 1",
        inputLabel: "4×4 rooms (999=INF)",
        input: { rooms: [[999, -1, 0, 999], [999, 999, 999, -1], [999, -1, 999, -1], [0, -1, 999, 999]] },
        expectedOutput: [[3, -1, 0, 1], [2, 2, 1, -1], [1, -1, 2, -1], [0, -1, 3, 4]],
      },
    ],
    dryRunColumns: ["pop", "updated", "queue"],
    simulate: (input) => {
      const INF = 999;
      const rooms = parseJson<number[][]>(input.rooms, [[INF, -1, 0, INF], [INF, INF, INF, -1], [INF, -1, INF, -1], [0, -1, INF, INF]]).map((r) => [...r]);
      const m = rooms.length;
      const n = rooms[0].length;
      const q: [number, number][] = [];
      for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) if (rooms[r][c] === 0) q.push([r, c]);
      const fmt = () => rooms.map((r) => r.map((v) => (v === INF ? "∞" : v)));
      const sb = new StepBuilder();
      sb.add({
        operation: `Seed ${q.length} gates`,
        javaLines: [4, 5, 6, 7],
        pythonLines: [4],
        variables: { gates: q.length },
        dataStructures: { grid: fmt(), gridTitle: "rooms", queue: q.map(([r, c]) => `(${r},${c})`), queueTitle: "BFS queue" },
        explanation: `Enqueue all gates (0) as distance-0 wave sources.`,
        dryRun: { pop: "init", updated: "-", queue: q.length },
      });
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      while (q.length > 0) {
        const [r, c] = q.shift()!;
        const touched: string[] = [];
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nc >= 0 && nr < m && nc < n && rooms[nr][nc] === INF) {
            rooms[nr][nc] = rooms[r][c] + 1;
            q.push([nr, nc]);
            touched.push(`(${nr},${nc})=${rooms[nr][nc]}`);
          }
        }
        if (touched.length > 0) {
          sb.add({
            operation: `Expand (${r},${c})`,
            javaLines: [10, 13, 14, 15],
            pythonLines: [6, 9, 10, 11],
            variables: { r, c, dist: rooms[r][c] },
            dataStructures: { grid: fmt(), gridTitle: "rooms", queue: q.map(([rr, cc]) => `(${rr},${cc})`), queueTitle: "BFS queue" },
            highlights: [{ target: "cell", key: `${r},${c}`, color: "blue", label: String(rooms[r][c]) }],
            explanation: `Updated ${touched.join(", ")}.`,
            isIterationBoundary: true,
            dryRun: { pop: `(${r},${c})`, updated: touched.join(","), queue: q.length },
          });
        }
      }
      sb.add({
        operation: "Done",
        javaLines: [18],
        pythonLines: [11],
        variables: { done: true },
        dataStructures: { grid: fmt(), gridTitle: "filled rooms" },
        explanation: "Every reachable room now holds its shortest distance to a gate.",
        output: rooms,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 994,
    slug: "rotting-oranges",
    title: "Rotting Oranges",
    difficulty: "Medium",
    category: "graph-general",
    pattern: "Multi-Source BFS Levels",
    visualizer: "graph",
    approachId: "bfs-minutes",
    approachName: "Level-Order BFS Rot Spread",
    timeComplexity: "O(m · n)",
    spaceComplexity: "O(m · n)",
    problem: "Each minute, fresh oranges (1) adjacent to rotten oranges (2) become rotten. Return minutes until none are fresh, or -1.",
    intuition: [
      "Count fresh oranges and enqueue all initially rotten cells.",
      "Process one full BFS layer per minute.",
      "Return minutes if fresh == 0, else -1.",
    ],
    whyItWorks: "Processing queue.size() nodes per tick ensures all oranges rotting simultaneously advance together.",
    commonMistake: ["Incrementing minutes after the final empty wave or missing isolated fresh oranges."],
    edgeCases: ["No fresh oranges → 0", "Fresh orange trapped by 0s → -1"],
    followUp: ["What if grid has diagonal spreading?", "Use 8 direction vectors instead of 4."],
    hint: "Run BFS level by level while q is non-empty and fresh > 0.",
    javaCode: `class Solution {
    public int orangesRotting(int[][] grid) {
        int m = grid.length, n = grid[0].length, fresh = 0, mins = 0;
        Deque<int[]> q = new ArrayDeque<>();
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == 2) q.offer(new int[]{r, c});
                if (grid[r][c] == 1) fresh++;
            }
        int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
        while (!q.isEmpty() && fresh > 0) {
            int sz = q.size();
            for (int i = 0; i < sz; i++) {
                int[] cur = q.poll();
                for (int[] d : dirs) {
                    int nr = cur[0] + d[0], nc = cur[1] + d[1];
                    if (nr >= 0 && nc >= 0 && nr < m && nc < n && grid[nr][nc] == 1) {
                        grid[nr][nc] = 2; fresh--;
                        q.offer(new int[]{nr, nc});
                    }
                }
            }
            mins++;
        }
        return fresh == 0 ? mins : -1;
    }
}`,
    pythonCode: `class Solution:
    def orangesRotting(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])
        q = deque((r, c) for r in range(m) for c in range(n) if grid[r][c] == 2)
        fresh = sum(grid[r][c] == 1 for r in range(m) for c in range(n))
        mins = 0
        while q and fresh > 0:
            for _ in range(len(q)):
                r, c = q.popleft()
                for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < m and 0 <= nc < n and grid[nr][nc] == 1:
                        grid[nr][nc] = 2; fresh -= 1
                        q.append((nr, nc))
            mins += 1
        return mins if fresh == 0 else -1`,
    inputFields: [{ key: "grid", label: "grid JSON", type: "string", placeholder: "[[2,1,1],[1,1,0],[0,1,1]]" }],
    examples: [
      { name: "Example 1", inputLabel: "3×3 grid", input: { grid: [[2, 1, 1], [1, 1, 0], [0, 1, 1]] }, expectedOutput: 4 },
      { name: "Isolated Fresh", inputLabel: "unreachable orange", input: { grid: [[2, 1, 1], [0, 1, 1], [1, 0, 1]] }, expectedOutput: -1 },
    ],
    dryRunColumns: ["min", "rotted", "fresh"],
    simulate: (input) => {
      const grid = parseJson<number[][]>(input.grid, [[2, 1, 1], [1, 1, 0], [0, 1, 1]]).map((r) => [...r]);
      const m = grid.length;
      const n = grid[0].length;
      const q: [number, number][] = [];
      let fresh = 0;
      for (let r = 0; r < m; r++) {
        for (let c = 0; c < n; c++) {
          if (grid[r][c] === 2) q.push([r, c]);
          if (grid[r][c] === 1) fresh++;
        }
      }
      const sb = new StepBuilder();
      let mins = 0;
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      while (q.length > 0 && fresh > 0) {
        const sz = q.length;
        const rotted: string[] = [];
        for (let i = 0; i < sz; i++) {
          const [r, c] = q.shift()!;
          for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr >= 0 && nc >= 0 && nr < m && nc < n && grid[nr][nc] === 1) {
              grid[nr][nc] = 2;
              fresh--;
              q.push([nr, nc]);
              rotted.push(`(${nr},${nc})`);
            }
          }
        }
        mins++;
        sb.add({
          operation: `Minute ${mins}`,
          javaLines: [12, 18, 23],
          pythonLines: [8, 13, 15],
          variables: { mins, fresh, rotted: rotted.length },
          dataStructures: { grid: grid.map((r) => [...r]), gridTitle: `Minute ${mins} · fresh=${fresh}`, queue: q.map(([r, c]) => `(${r},${c})`), queueTitle: "rotten queue" },
          explanation: `Rotted ${rotted.length} fresh orange(s). ${fresh} remain.`,
          isIterationBoundary: true,
          dryRun: { min: mins, rotted: rotted.length, fresh },
        });
      }
      const ans = fresh === 0 ? mins : -1;
      sb.add({
        operation: `Return ${ans}`,
        javaLines: [25],
        pythonLines: [16],
        variables: { result: ans, fresh },
        dataStructures: { grid: grid.map((r) => [...r]), gridTitle: "final grid" },
        explanation: fresh === 0 ? `All oranges rotted in ${mins} minute(s).` : `${fresh} fresh orange(s) unreachable → -1.`,
        output: ans,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 417,
    slug: "pacific-atlantic-water-flow",
    title: "Pacific Atlantic Water Flow",
    difficulty: "Medium",
    category: "graph-general",
    pattern: "Reverse Multi-Ocean DFS",
    visualizer: "graph",
    approachId: "reverse-ocean-dfs",
    approachName: "Reverse Uphill Search",
    timeComplexity: "O(m · n)",
    spaceComplexity: "O(m · n)",
    problem: "Find all grid coordinates where rain water can flow downhill (<=) to both the Pacific (top/left) and Atlantic (bottom/right) oceans.",
    intuition: [
      "Instead of flowing downhill from every cell, climb uphill from each ocean border.",
      "Collect reachable cells into Pacific and Atlantic sets.",
      "Return the intersection of both sets.",
    ],
    whyItWorks: "A cell flows down to an ocean iff the ocean can climb up (>=) back to that cell.",
    commonMistake: ["Using strict > instead of >= (water flows to equal height too)."],
    edgeCases: ["1×1 grid always returns [[0,0]]"],
    followUp: ["Can we optimize memory using bitmasks?", "Store 2 bits per cell (1 = Pacific, 2 = Atlantic, 3 = both)."],
    hint: "DFS uphill from top/left for Pacific and bottom/right for Atlantic.",
    javaCode: `class Solution {
    public List<List<Integer>> pacificAtlantic(int[][] h) {
        int m = h.length, n = h[0].length;
        boolean[][] pac = new boolean[m][n], atl = new boolean[m][n];
        for (int r = 0; r < m; r++) { dfs(h, pac, r, 0); dfs(h, atl, r, n - 1); }
        for (int c = 0; c < n; c++) { dfs(h, pac, 0, c); dfs(h, atl, m - 1, c); }
        List<List<Integer>> res = new ArrayList<>();
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                if (pac[r][c] && atl[r][c]) res.add(List.of(r, c));
        return res;
    }
    private void dfs(int[][] h, boolean[][] vis, int r, int c) {
        vis[r][c] = true;
        int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
        for (int[] d : dirs) {
            int nr = r + d[0], nc = c + d[1];
            if (nr >= 0 && nc >= 0 && nr < h.length && nc < h[0].length && !vis[nr][nc] && h[nr][nc] >= h[r][c])
                dfs(h, vis, nr, nc);
        }
    }
}`,
    pythonCode: `class Solution:
    def pacificAtlantic(self, heights: list[list[int]]) -> list[list[int]]:
        m, n = len(heights), len(heights[0])
        def reach(starts: list[tuple[int, int]]) -> set[tuple[int, int]]:
            vis = set(starts)
            stack = list(starts)
            while stack:
                r, c = stack.pop()
                for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < m and 0 <= nc < n and (nr, nc) not in vis and heights[nr][nc] >= heights[r][c]:
                        vis.add((nr, nc)); stack.append((nr, nc))
            return vis
        pac = reach([(0, c) for c in range(n)] + [(r, 0) for r in range(m)])
        atl = reach([(m - 1, c) for c in range(n)] + [(r, n - 1) for r in range(m)])
        return [[r, c] for r in range(m) for c in range(n) if (r, c) in pac and (r, c) in atl]`,
    inputFields: [{ key: "heights", label: "heights JSON", type: "string", placeholder: "[[1,2,2,3,5],[3,2,3,4,4],[2,4,5,3,1],[6,7,1,4,5],[5,1,1,2,4]]" }],
    examples: [
      {
        name: "Example 1",
        inputLabel: "5×5 heights",
        input: { heights: [[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]] },
        expectedOutput: [[0, 4], [1, 3], [1, 4], [2, 2], [3, 0], [3, 1], [4, 0]],
      },
      { name: "1×1 Grid", inputLabel: "[[1]]", input: { heights: [[1]] }, expectedOutput: [[0, 0]] },
    ],
    dryRunColumns: ["ocean", "count"],
    simulate: (input) => {
      const h = parseJson<number[][]>(input.heights, [[1, 2, 2, 3, 5], [3, 2, 3, 4, 4], [2, 4, 5, 3, 1], [6, 7, 1, 4, 5], [5, 1, 1, 2, 4]]);
      const m = h.length;
      const n = h[0].length;
      const sb = new StepBuilder();
      const climbWave = (label: string, color: "blue" | "purple", starts: [number, number][]) => {
        const vis = new Set(starts.map(([r, c]) => `${r},${c}`));
        let wave = [...starts];
        let step = 0;
        sb.add({
          operation: `${label}: border seed (${vis.size})`,
          javaLines: [5, 6],
          pythonLines: [5, 6],
          variables: { ocean: label, wave: step, count: vis.size },
          dataStructures: { grid: h.map((r) => [...r]), gridTitle: `${label} wave ${step}` },
          highlights: [...vis].map((k) => ({ target: "cell", key: k, color })),
          explanation: `Seed ${label} border with ${vis.size} cell(s).`,
          dryRun: { ocean: label, count: vis.size },
        });
        while (wave.length > 0) {
          const next: [number, number][] = [];
          for (const [r, c] of wave) {
            for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const nr = r + dr, nc = c + dc;
              const key = `${nr},${nc}`;
              if (nr >= 0 && nc >= 0 && nr < m && nc < n && !vis.has(key) && h[nr][nc] >= h[r][c]) {
                vis.add(key);
                next.push([nr, nc]);
              }
            }
          }
          wave = next;
          step++;
          if (wave.length > 0) {
            sb.add({
              operation: `${label}: wave ${step} (+${wave.length})`,
              javaLines: [18, 19],
              pythonLines: [11, 12],
              variables: { ocean: label, wave: step, added: wave.length, count: vis.size },
              dataStructures: { grid: h.map((r) => [...r]), gridTitle: `${label} reachable=${vis.size}` },
              highlights: [...vis].map((k) => ({ target: "cell", key: k, color })),
              explanation: `Climbed uphill to ${wave.length} new cell(s) in wave ${step}.`,
              isIterationBoundary: true,
              dryRun: { ocean: label, count: vis.size },
            });
          }
        }
        return vis;
      };
      const pacStarts: [number, number][] = [];
      const atlStarts: [number, number][] = [];
      for (let r = 0; r < m; r++) {
        pacStarts.push([r, 0]);
        atlStarts.push([r, n - 1]);
      }
      for (let c = 0; c < n; c++) {
        pacStarts.push([0, c]);
        atlStarts.push([m - 1, c]);
      }
      const pac = climbWave("Pacific", "blue", pacStarts);
      const atl = climbWave("Atlantic", "purple", atlStarts);
      const res: number[][] = [];
      for (let r = 0; r < m; r++) for (let c = 0; c < n; c++) if (pac.has(`${r},${c}`) && atl.has(`${r},${c}`)) res.push([r, c]);
      sb.add({
        operation: `Intersect (${res.length} cells)`,
        javaLines: [10, 11],
        pythonLines: [16],
        variables: { result: res },
        dataStructures: { grid: h.map((r) => [...r]), gridTitle: "Both oceans", ans: res.map((p) => `[${p[0]},${p[1]}]`) },
        highlights: res.map(([r, c]) => ({ target: "cell", key: `${r},${c}`, color: "green", label: "★" })),
        explanation: `Found ${res.length} cells reaching both oceans.`,
        output: res,
        isOutputStep: true,
        dryRun: { ocean: "Both", count: res.length },
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 752,
    slug: "open-the-lock",
    title: "Open the Lock",
    difficulty: "Medium",
    category: "graph-general",
    pattern: "State-Space BFS",
    visualizer: "queue",
    approachId: "bfs-lock",
    approachName: "BFS Over 4-Digit States",
    timeComplexity: "O(10^4)",
    spaceComplexity: "O(10^4)",
    problem: "Start at '0000', turning one wheel up or down per step while avoiding deadends. Return minimum moves to reach target, or -1.",
    intuition: [
      "Model each 4-digit code as a graph node with 8 neighbors.",
      "Pre-mark deadends as visited.",
      "Run BFS from '0000' level by level until target appears.",
    ],
    whyItWorks: "Each wheel turn has uniform cost 1, so BFS finds the shortest path in state space.",
    commonMistake: ["Forgetting to check if '0000' itself is in deadends."],
    edgeCases: ["deadends contains '0000' → -1", "target = '0000' → 0"],
    followUp: ["How to speed up large searches?", "Bidirectional BFS from both '0000' and target."],
    hint: "Use BFS with visited initialized to deadends.",
    javaCode: `class Solution {
    public int openLock(String[] deadends, String target) {
        Set<String> vis = new HashSet<>(Arrays.asList(deadends));
        if (vis.contains("0000")) return -1;
        Deque<String> q = new ArrayDeque<>();
        q.offer("0000"); vis.add("0000");
        int steps = 0;
        while (!q.isEmpty()) {
            for (int sz = q.size(); sz > 0; sz--) {
                String cur = q.poll();
                if (cur.equals(target)) return steps;
                for (int i = 0; i < 4; i++) {
                    int d = cur.charAt(i) - '0';
                    for (int delta : new int[]{-1, 1}) {
                        String nxt = cur.substring(0, i) + ((d + delta + 10) % 10) + cur.substring(i + 1);
                        if (vis.add(nxt)) q.offer(nxt);
                    }
                }
            }
            steps++;
        }
        return -1;
    }
}`,
    pythonCode: `class Solution:
    def openLock(self, deadends: list[str], target: str) -> int:
        vis = set(deadends)
        if "0000" in vis: return -1
        q = deque(["0000"])
        vis.add("0000")
        steps = 0
        while q:
            for _ in range(len(q)):
                cur = q.popleft()
                if cur == target: return steps
                for i in range(4):
                    d = int(cur[i])
                    for delta in (-1, 1):
                        nxt = cur[:i] + str((d + delta) % 10) + cur[i+1:]
                        if nxt not in vis:
                            vis.add(nxt); q.append(nxt)
            steps += 1
        return -1`,
    inputFields: [
      { key: "deadends", label: "deadends", type: "string-array", placeholder: '["8888"]' },
      { key: "target", label: "target", type: "string", placeholder: "0009" },
    ],
    examples: [
      { name: "Short Turn", inputLabel: 'target="0009"', input: { deadends: ["8888"], target: "0009" }, expectedOutput: 1 },
      { name: "Blocked Start", inputLabel: 'dead=["0000"]', input: { deadends: ["0000"], target: "8888" }, expectedOutput: -1 },
    ],
    dryRunColumns: ["depth", "frontier", "found"],
    simulate: (input) => {
      const deadends = arrOfStr(input.deadends, ["8888"]);
      const target = strVal(input.target, "0009");
      const vis = new Set(deadends);
      const sb = new StepBuilder();
      if (vis.has("0000")) {
        sb.add({ operation: "Start blocked", javaLines: [4], pythonLines: [4], variables: { result: -1 }, dataStructures: { queue: [] }, explanation: '"0000" is in deadends → return -1.', output: -1, isOutputStep: true });
        return sb.build();
      }
      let q = ["0000"];
      vis.add("0000");
      let steps = 0;
      while (q.length > 0 && steps <= 12) {
        const found = q.includes(target);
        sb.add({
          operation: `Level ${steps} (${q.length} states)`,
          javaLines: [9, 10, 11],
          pythonLines: [9, 10, 11],
          variables: { steps, frontierSize: q.length, found },
          dataStructures: { queue: q.slice(0, 8), queueTitle: `depth ${steps} (sample)` },
          highlights: found ? [{ target: "queue", key: q.slice(0, 8).indexOf(target), color: "green" }] : [],
          explanation: found ? `Reached target "${target}" in ${steps} move(s).` : `Expanding ${q.length} state(s) at depth ${steps}.`,
          isIterationBoundary: true,
          dryRun: { depth: steps, frontier: q.length, found: String(found) },
          ...(found ? { output: steps, isOutputStep: true } : {}),
        });
        if (found) return sb.build();
        const next: string[] = [];
        for (const cur of q) {
          for (let i = 0; i < 4; i++) {
            const d = Number(cur[i]);
            for (const delta of [-1, 1]) {
              const nxt = cur.slice(0, i) + ((d + delta + 10) % 10) + cur.slice(i + 1);
              if (!vis.has(nxt)) {
                vis.add(nxt);
                next.push(nxt);
              }
            }
          }
        }
        q = next;
        steps++;
      }
      sb.add({ operation: "Return -1", javaLines: [22], pythonLines: [19], variables: { result: -1 }, dataStructures: { queue: [] }, explanation: `Target "${target}" is unreachable.`, output: -1, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 261,
    slug: "graph-valid-tree",
    title: "Graph Valid Tree",
    difficulty: "Medium",
    category: "graph-general",
    pattern: "Union-Find Cycle Check",
    visualizer: "graph",
    approachId: "uf-valid-tree",
    approachName: "Union-Find (E = n − 1 & Acyclic)",
    timeComplexity: "O(n · α(n))",
    spaceComplexity: "O(n)",
    problem: "Given n nodes and undirected edges, return true if they form a single connected acyclic tree.",
    intuition: [
      "A tree on n nodes must have exactly n - 1 edges.",
      "Process every edge with Union-Find.",
      "If both endpoints already share a root, a cycle exists → return false.",
    ],
    whyItWorks: "An undirected graph with n - 1 edges and zero cycles is necessarily connected and a valid tree.",
    commonMistake: ["Checking only cycles while forgetting disconnected components (edges.length != n - 1)."],
    edgeCases: ["n = 1, edges = [] → true", "Cycle with n - 1 edges → false"],
    followUp: ["How to verify via DFS?", "Track parent pointer, fail on revisiting non-parent, then verify visited.size == n."],
    hint: "First verify edges.length == n - 1, then ensure union(u,v) never returns false.",
    javaCode: `class Solution {
    public boolean validTree(int n, int[][] edges) {
        if (edges.length != n - 1) return false;
        int[] p = new int[n];
        for (int i = 0; i < n; i++) p[i] = i;
        for (int[] e : edges) {
            int ra = find(p, e[0]), rb = find(p, e[1]);
            if (ra == rb) return false;
            p[ra] = rb;
        }
        return true;
    }
    private int find(int[] p, int x) {
        return p[x] == x ? x : (p[x] = find(p, p[x]));
    }
}`,
    pythonCode: `class Solution:
    def validTree(self, n: int, edges: list[list[int]]) -> bool:
        if len(edges) != n - 1: return False
        p = list(range(n))
        def find(x: int) -> int:
            while p[x] != x:
                p[x] = p[p[x]]; x = p[x]
            return x
        for a, b in edges:
            ra, rb = find(a), find(b)
            if ra == rb: return False
            p[ra] = rb
        return True`,
    inputFields: [
      { key: "n", label: "n", type: "number", placeholder: "5" },
      { key: "edges", label: "edges JSON", type: "string", placeholder: "[[0,1],[0,2],[0,3],[1,4]]" },
    ],
    examples: [
      { name: "Valid Tree", inputLabel: "n=5, 4 edges", input: { n: 5, edges: [[0, 1], [0, 2], [0, 3], [1, 4]] }, expectedOutput: true },
      { name: "Has Cycle", inputLabel: "n=5, 5 edges", input: { n: 5, edges: [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]] }, expectedOutput: false },
    ],
    dryRunColumns: ["edge", "roots", "ok"],
    simulate: (input) => {
      const n = numVal(input.n, 5);
      const edgesRaw = parseJson<[number, number][]>(input.edges, [[0, 1], [0, 2], [0, 3], [1, 4]]);
      const nodes = makeNodes(n);
      const edges = edgesRaw.map(([from, to]) => ({ from, to }));
      const sb = new StepBuilder();
      if (edgesRaw.length !== n - 1) {
        sb.add({
          operation: `edges(${edgesRaw.length}) != n-1(${n - 1})`,
          javaLines: [3],
          pythonLines: [3],
          variables: { edgeCount: edgesRaw.length, needed: n - 1 },
          dataStructures: { graph: { nodes, edges }, graphTitle: "Graph" },
          explanation: `A tree with ${n} nodes requires exactly ${n - 1} edges.`,
          output: false,
          isOutputStep: true,
        });
        return sb.build();
      }
      const uf = makeUF(n);
      for (const [a, b] of edgesRaw) {
        const ra = uf.find(a);
        const rb = uf.find(b);
        const ok = uf.union(a, b);
        sb.add({
          operation: `union(${a}, ${b})`,
          javaLines: [7, 8, 9],
          pythonLines: [10, 11, 12],
          variables: { a, b, ra, rb },
          dataStructures: { graph: { nodes, edges }, graphTitle: "Union-Find Tree", array: [...uf.parent], arrayLabel: "parent[]" },
          highlights: [{ target: "node", key: a, color: ok ? "green" : "red" }, { target: "node", key: b, color: ok ? "green" : "red" }],
          explanation: ok ? `Merged roots ${ra} and ${rb}.` : `Cycle detected between ${a} and ${b}!`,
          isIterationBoundary: true,
          dryRun: { edge: `${a}-${b}`, roots: `${ra}/${rb}`, ok: String(ok) },
          ...(ok ? {} : { output: false, isOutputStep: true }),
        });
        if (!ok) return sb.build();
      }
      sb.add({
        operation: "Return true",
        javaLines: [11],
        pythonLines: [13],
        variables: { result: true },
        dataStructures: { graph: { nodes, edges }, graphTitle: "Valid Tree" },
        explanation: "Connected and acyclic — graph is a valid tree.",
        output: true,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1462,
    slug: "course-schedule-iv",
    title: "Course Schedule IV",
    difficulty: "Medium",
    category: "graph-general",
    pattern: "Transitive Closure",
    visualizer: "graph",
    approachId: "floyd-reach",
    approachName: "Floyd-Warshall Reachability",
    timeComplexity: "O(n³ + q)",
    spaceComplexity: "O(n²)",
    problem: "Given course prerequisites [u, v] (u before v), answer queries [u, v]: is u a direct or indirect prerequisite of v?",
    intuition: [
      "Build an n × n boolean matrix reach[u][v].",
      "For each intermediate course k, if reach[i][k] and reach[k][j], set reach[i][j] = true.",
      "Answer every query in O(1).",
    ],
    whyItWorks: "Floyd-Warshall computes transitive closure across all paths in one clean triple loop.",
    commonMistake: ["Putting k as the innermost loop instead of the outermost loop."],
    edgeCases: ["Empty prerequisites → all queries false"],
    followUp: ["How to speed up for sparse graphs?", "Topological sort propagating prerequisite bitsets."],
    hint: "Iterate k outer, then i, j: reach[i][j] |= reach[i][k] && reach[k][j].",
    javaCode: `class Solution {
    public List<Boolean> checkIfPrerequisite(int n, int[][] pre, int[][] queries) {
        boolean[][] reach = new boolean[n][n];
        for (int[] p : pre) reach[p[0]][p[1]] = true;
        for (int k = 0; k < n; k++)
            for (int i = 0; i < n; i++)
                for (int j = 0; j < n; j++)
                    if (reach[i][k] && reach[k][j]) reach[i][j] = true;
        List<Boolean> ans = new ArrayList<>();
        for (int[] q : queries) ans.add(reach[q[0]][q[1]]);
        return ans;
    }
}`,
    pythonCode: `class Solution:
    def checkIfPrerequisite(self, n: int, pre: list[list[int]], queries: list[list[int]]) -> list[bool]:
        reach = [[False] * n for _ in range(n)]
        for u, v in pre: reach[u][v] = True
        for k in range(n):
            for i in range(n):
                for j in range(n):
                    if reach[i][k] and reach[k][j]: reach[i][j] = True
        return [reach[u][v] for u, v in queries]`,
    inputFields: [
      { key: "n", label: "n", type: "number", placeholder: "3" },
      { key: "pre", label: "prerequisites JSON", type: "string", placeholder: "[[1,2],[1,0],[2,0]]" },
      { key: "queries", label: "queries JSON", type: "string", placeholder: "[[1,0],[1,2]]" },
    ],
    examples: [
      { name: "Example 1", inputLabel: "n=3, 2 queries", input: { n: 3, pre: [[1, 2], [1, 0], [2, 0]], queries: [[1, 0], [1, 2]] }, expectedOutput: [true, true] },
      { name: "No Prereq", inputLabel: "n=2, []", input: { n: 2, pre: [], queries: [[1, 0], [0, 1]] }, expectedOutput: [false, false] },
    ],
    dryRunColumns: ["query", "reachable"],
    simulate: (input) => {
      const n = numVal(input.n, 3);
      const pre = parseJson<[number, number][]>(input.pre, [[1, 2], [1, 0], [2, 0]]);
      const queries = parseJson<[number, number][]>(input.queries, [[1, 0], [1, 2]]);
      const reach = Array.from({ length: n }, () => new Array<boolean>(n).fill(false));
      const nodes = makeNodes(n);
      const edges = pre.map(([from, to]) => ({ from, to, directed: true }));
      const toGrid = () => reach.map((row) => row.map((v) => (v ? 1 : 0)));
      const sb = new StepBuilder();
      for (const [u, v] of pre) {
        reach[u][v] = true;
        sb.add({
          operation: `Direct edge ${u} → ${v}`,
          javaLines: [4],
          pythonLines: [4],
          variables: { u, v },
          dataStructures: { graph: { nodes, edges }, grid: toGrid(), gridTitle: "reach[u][v]" },
          highlights: [{ target: "cell", key: `${u},${v}`, color: "blue", label: "1" }, { target: "node", key: u, color: "yellow" }, { target: "node", key: v, color: "green" }],
          explanation: `Mark direct prerequisite: ${u} before ${v}.`,
          dryRun: { query: `edge ${u}→${v}`, reachable: "true" },
        });
      }
      if (pre.length === 0) {
        sb.add({
          operation: "No direct edges",
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { edges: 0 },
          dataStructures: { graph: { nodes, edges }, grid: toGrid(), gridTitle: "reach[u][v]" },
          explanation: "Start with an all-false reachability matrix.",
          dryRun: { query: "init", reachable: "false" },
        });
      }
      for (let k = 0; k < n; k++) {
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < n; j++) {
            if (reach[i][k] && reach[k][j] && !reach[i][j]) {
              reach[i][j] = true;
              sb.add({
                operation: `Via ${k}: ${i} → ${j}`,
                javaLines: [5, 6, 7, 8],
                pythonLines: [5, 6, 7, 8],
                variables: { k, i, j },
                dataStructures: { graph: { nodes, edges }, grid: toGrid(), gridTitle: `via intermediate ${k}` },
                highlights: [{ target: "cell", key: `${i},${j}`, color: "orange", label: "new" }, { target: "cell", key: `${i},${k}`, color: "yellow" }, { target: "cell", key: `${k},${j}`, color: "yellow" }],
                explanation: `Since ${i} → ${k} and ${k} → ${j}, mark ${i} → ${j}.`,
                isIterationBoundary: true,
                dryRun: { query: `${i}→${k}→${j}`, reachable: "true" },
              });
            }
          }
        }
      }
      const ans: boolean[] = [];
      for (const [u, v] of queries) {
        const hit = reach[u][v];
        ans.push(hit);
        sb.add({
          operation: `Query (${u}, ${v}) → ${hit}`,
          javaLines: [10],
          pythonLines: [9],
          variables: { u, v, hit },
          dataStructures: { graph: { nodes, edges }, grid: toGrid(), gridTitle: "reach[u][v]", ans: [...ans] },
          highlights: [{ target: "cell", key: `${u},${v}`, color: hit ? "green" : "red", label: hit ? "T" : "F" }],
          explanation: `reach[${u}][${v}] is ${hit}.`,
          isIterationBoundary: true,
          dryRun: { query: `(${u},${v})`, reachable: String(hit) },
        });
      }
      sb.add({
        operation: "Return answers",
        javaLines: [11],
        pythonLines: [9],
        variables: { result: ans },
        dataStructures: { graph: { nodes, edges }, grid: toGrid(), gridTitle: "reach[u][v]", ans },
        explanation: `Answered all ${queries.length} prerequisite queries.`,
        output: ans,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 323,
    slug: "number-of-connected-components-in-an-undirected-graph",
    title: "Number of Connected Components in an Undirected Graph",
    difficulty: "Medium",
    category: "graph-general",
    pattern: "Union-Find Components",
    visualizer: "graph",
    approachId: "uf-components",
    approachName: "Union-Find Counting",
    timeComplexity: "O(n + E · α(n))",
    spaceComplexity: "O(n)",
    problem: "Given n nodes (0..n-1) and undirected edges, return the number of connected components.",
    intuition: [
      "Start with count = n isolated components.",
      "For each edge [a, b], run union(a, b).",
      "Decrement count whenever two distinct components merge.",
    ],
    whyItWorks: "Every successful merge strictly reduces the total number of disjoint components by 1.",
    commonMistake: ["Decrementing count even when a and b are already connected."],
    edgeCases: ["No edges → n components", "Fully connected → 1"],
    followUp: ["Alternative approach?", "DFS/BFS counting how many times an unvisited node starts a traversal."],
    hint: "Initialize count = n; subtract 1 per successful union.",
    javaCode: `class Solution {
    public int countComponents(int n, int[][] edges) {
        int[] p = new int[n];
        for (int i = 0; i < n; i++) p[i] = i;
        int count = n;
        for (int[] e : edges) {
            int ra = find(p, e[0]), rb = find(p, e[1]);
            if (ra != rb) { p[ra] = rb; count--; }
        }
        return count;
    }
    private int find(int[] p, int x) {
        return p[x] == x ? x : (p[x] = find(p, p[x]));
    }
}`,
    pythonCode: `class Solution:
    def countComponents(self, n: int, edges: list[list[int]]) -> int:
        p = list(range(n))
        def find(x: int) -> int:
            while p[x] != x:
                p[x] = p[p[x]]; x = p[x]
            return x
        count = n
        for a, b in edges:
            ra, rb = find(a), find(b)
            if ra != rb:
                p[ra] = rb; count -= 1
        return count`,
    inputFields: [
      { key: "n", label: "n", type: "number", placeholder: "5" },
      { key: "edges", label: "edges JSON", type: "string", placeholder: "[[0,1],[1,2],[3,4]]" },
    ],
    examples: [
      { name: "2 Components", inputLabel: "n=5, [[0,1],[1,2],[3,4]]", input: { n: 5, edges: [[0, 1], [1, 2], [3, 4]] }, expectedOutput: 2 },
      { name: "1 Component", inputLabel: "n=5, connected", input: { n: 5, edges: [[0, 1], [1, 2], [2, 3], [3, 4]] }, expectedOutput: 1 },
    ],
    dryRunColumns: ["edge", "merged", "count"],
    simulate: (input) => {
      const n = numVal(input.n, 5);
      const raw = parseJson<[number, number][]>(input.edges, [[0, 1], [1, 2], [3, 4]]);
      const uf = makeUF(n);
      let count = n;
      const nodes = makeNodes(n);
      const edges = raw.map(([from, to]) => ({ from, to }));
      const sb = new StepBuilder();
      for (const [a, b] of raw) {
        const merged = uf.union(a, b);
        if (merged) count--;
        sb.add({
          operation: `union(${a},${b})`,
          javaLines: [7, 8],
          pythonLines: [10, 11, 12],
          variables: { a, b, merged, count },
          dataStructures: { graph: { nodes, edges }, graphTitle: `components = ${count}`, array: [...uf.parent], arrayLabel: "parent[]" },
          highlights: [{ target: "node", key: a, color: merged ? "green" : "yellow" }, { target: "node", key: b, color: merged ? "green" : "yellow" }],
          explanation: merged ? `Merged components → ${count} left.` : `Already connected.`,
          isIterationBoundary: true,
          dryRun: { edge: `${a}-${b}`, merged: String(merged), count },
        });
      }
      sb.add({ operation: `Return ${count}`, javaLines: [10], pythonLines: [13], variables: { result: count }, dataStructures: { graph: { nodes, edges }, graphTitle: `components = ${count}` }, explanation: `Total connected components: ${count}.`, output: count, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 684,
    slug: "redundant-connection",
    title: "Redundant Connection",
    difficulty: "Medium",
    category: "graph-general",
    pattern: "Union-Find Cycle Edge",
    visualizer: "graph",
    approachId: "uf-redundant",
    approachName: "First Cycle-Forming Edge",
    timeComplexity: "O(n · α(n))",
    spaceComplexity: "O(n)",
    problem: "Given a tree plus one extra edge (1-indexed nodes), return the edge that creates a cycle (the last such edge in input order).",
    intuition: [
      "Add edges one by one into a Union-Find structure.",
      "Before merging (u, v), check if find(u) == find(v).",
      "The first edge whose endpoints already share a root closes the cycle.",
    ],
    whyItWorks: "Because there is exactly one extra edge, the edge creating the cycle is also the last one encountered in input order.",
    commonMistake: ["Allocating parent of size n instead of n + 1 for 1-indexed vertices."],
    edgeCases: ["Triangle [[1,2],[1,3],[2,3]] → [2,3]"],
    followUp: ["What if the graph is directed?", "Redundant Connection II (#685) handles both cycle and two-parent nodes."],
    hint: "Return the edge where find(u) == find(v).",
    javaCode: `class Solution {
    public int[] findRedundantConnection(int[][] edges) {
        int[] p = new int[edges.length + 1];
        for (int i = 0; i < p.length; i++) p[i] = i;
        for (int[] e : edges) {
            int ra = find(p, e[0]), rb = find(p, e[1]);
            if (ra == rb) return e;
            p[ra] = rb;
        }
        return new int[0];
    }
    private int find(int[] p, int x) {
        return p[x] == x ? x : (p[x] = find(p, p[x]));
    }
}`,
    pythonCode: `class Solution:
    def findRedundantConnection(self, edges: list[list[int]]) -> list[int]:
        p = list(range(len(edges) + 1))
        def find(x: int) -> int:
            while p[x] != x:
                p[x] = p[p[x]]; x = p[x]
            return x
        for a, b in edges:
            ra, rb = find(a), find(b)
            if ra == rb: return [a, b]
            p[ra] = rb
        return []`,
    inputFields: [{ key: "edges", label: "edges JSON", type: "string", placeholder: "[[1,2],[1,3],[2,3]]" }],
    examples: [
      { name: "Triangle", inputLabel: "[[1,2],[1,3],[2,3]]", input: { edges: [[1, 2], [1, 3], [2, 3]] }, expectedOutput: [2, 3] },
      { name: "5-Node Cycle", inputLabel: "5 edges", input: { edges: [[1, 2], [2, 3], [3, 4], [1, 4], [1, 5]] }, expectedOutput: [1, 4] },
    ],
    dryRunColumns: ["edge", "roots", "status"],
    simulate: (input) => {
      const raw = parseJson<[number, number][]>(input.edges, [[1, 2], [1, 3], [2, 3]]);
      const n = raw.length;
      const uf = makeUF(n + 1);
      const nodes = Array.from({ length: n }, (_, i) => ({ id: i + 1, label: String(i + 1) }));
      const edges = raw.map(([from, to]) => ({ from, to }));
      const sb = new StepBuilder();
      for (const [a, b] of raw) {
        const ra = uf.find(a);
        const rb = uf.find(b);
        const ok = uf.union(a, b);
        sb.add({
          operation: ok ? `Add (${a},${b})` : `Cycle at (${a},${b})!`,
          javaLines: [6, 7, 8],
          pythonLines: [9, 10, 11],
          variables: { a, b, ra, rb },
          dataStructures: { graph: { nodes, edges }, graphTitle: "Graph", array: uf.parent.slice(1), arrayLabel: "parent[1..n]" },
          highlights: [{ target: "node", key: a, color: ok ? "green" : "red" }, { target: "node", key: b, color: ok ? "green" : "red" }],
          explanation: ok ? `United ${ra} and ${rb}.` : `${a} and ${b} already share root ${ra} → return [${a}, ${b}].`,
          isIterationBoundary: true,
          dryRun: { edge: `[${a},${b}]`, roots: `${ra}/${rb}`, status: ok ? "ok" : "CYCLE" },
          ...(ok ? {} : { output: [a, b], isOutputStep: true }),
        });
        if (!ok) return sb.build();
      }
      sb.add({ operation: "Return []", javaLines: [10], pythonLines: [12], variables: { result: [] }, dataStructures: { graph: { nodes, edges } }, explanation: "No cycle found.", output: [], isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 721,
    slug: "accounts-merge",
    title: "Accounts Merge",
    difficulty: "Medium",
    category: "graph-general",
    pattern: "Union-Find on Account IDs",
    visualizer: "hashmap",
    approachId: "uf-accounts",
    approachName: "Email → Account Union-Find",
    timeComplexity: "O(E log E)",
    spaceComplexity: "O(E)",
    problem: "Merge accounts that share at least one common email, returning each account's name followed by its sorted unique emails.",
    intuition: [
      "Track emailToAccount[email] = first account index seen with that email.",
      "If an email repeats in account i, union(i, emailToAccount[email]).",
      "Group all emails by find(account), sort each group, prepend the owner name.",
    ],
    whyItWorks: "Sharing an email transitively links accounts into connected components.",
    commonMistake: ["Forgetting to sort emails lexicographically or deduplicating emails."],
    edgeCases: ["Two different people can have the same name with disjoint emails"],
    followUp: ["Alternative to Union-Find?", "Build an email adjacency list and run DFS per unvisited email."],
    hint: "Map each email to its first account index and union overlapping accounts.",
    javaCode: `class Solution {
    public List<List<String>> accountsMerge(List<List<String>> accounts) {
        int n = accounts.size();
        int[] p = new int[n];
        for (int i = 0; i < n; i++) p[i] = i;
        Map<String, Integer> owner = new HashMap<>();
        for (int i = 0; i < n; i++) {
            for (int j = 1; j < accounts.get(i).size(); j++) {
                String e = accounts.get(i).get(j);
                if (owner.containsKey(e)) p[find(p, i)] = find(p, owner.get(e));
                else owner.put(e, i);
            }
        }
        Map<Integer, TreeSet<String>> groups = new HashMap<>();
        for (var entry : owner.entrySet())
            groups.computeIfAbsent(find(p, entry.getValue()), k -> new TreeSet<>()).add(entry.getKey());
        List<List<String>> res = new ArrayList<>();
        for (var g : groups.entrySet()) {
            List<String> row = new ArrayList<>();
            row.add(accounts.get(g.getKey()).get(0));
            row.addAll(g.getValue());
            res.add(row);
        }
        return res;
    }
    private int find(int[] p, int x) { return p[x] == x ? x : (p[x] = find(p, p[x])); }
}`,
    pythonCode: `class Solution:
    def accountsMerge(self, accounts: list[list[str]]) -> list[list[str]]:
        p = list(range(len(accounts)))
        def find(x: int) -> int:
            while p[x] != x: p[x] = p[p[x]]; x = p[x]
            return x
        owner: dict[str, int] = {}
        for i, acc in enumerate(accounts):
            for e in acc[1:]:
                if e in owner: p[find(i)] = find(owner[e])
                else: owner[e] = i
        groups: dict[int, list[str]] = defaultdict(list)
        for e, idx in owner.items(): groups[find(idx)].append(e)
        return [[accounts[i][0], *sorted(es)] for i, es in groups.items()]`,
    inputFields: [{ key: "accounts", label: "accounts JSON", type: "string", placeholder: '[["John","a@m","b@m"],["John","b@m","c@m"],["Mary","m@m"]]' }],
    examples: [
      {
        name: "Merge Shared",
        inputLabel: "3 accounts",
        input: { accounts: [["John", "a@m", "b@m"], ["John", "b@m", "c@m"], ["Mary", "m@m"]] },
        expectedOutput: [["John", "a@m", "b@m", "c@m"], ["Mary", "m@m"]],
      },
    ],
    dryRunColumns: ["acct", "ownerMap"],
    simulate: (input) => {
      const accounts = parseJson<string[][]>(input.accounts, [["John", "a@m", "b@m"], ["John", "b@m", "c@m"], ["Mary", "m@m"]]);
      const p = accounts.map((_, i) => i);
      const find = (x: number): number => {
        while (p[x] !== x) {
          p[x] = p[p[x]];
          x = p[x];
        }
        return x;
      };
      const owner = new Map<string, number>();
      const sb = new StepBuilder();
      for (let i = 0; i < accounts.length; i++) {
        for (let j = 1; j < accounts[i].length; j++) {
          const e = accounts[i][j];
          if (owner.has(e)) {
            p[find(i)] = find(owner.get(e)!);
          } else {
            owner.set(e, i);
          }
        }
        sb.add({
          operation: `Process #${i} (${accounts[i][0]})`,
          javaLines: [9, 10, 11],
          pythonLines: [9, 10, 11],
          variables: { accountIdx: i, name: accounts[i][0] },
          dataStructures: { map: Object.fromEntries(owner.entries()), mapTitle: "email → account", array: [...p], arrayLabel: "parent[]" },
          explanation: `Processed emails for ${accounts[i][0]} (account ${i}).`,
          isIterationBoundary: true,
          dryRun: { acct: `${i}:${accounts[i][0]}`, ownerMap: owner.size },
        });
      }
      const groups = new Map<number, string[]>();
      for (const [e, idx] of owner.entries()) {
        const root = find(idx);
        const list = groups.get(root) ?? [];
        list.push(e);
        groups.set(root, list);
      }
      const res = [...groups.entries()].map(([root, es]) => [accounts[root][0], ...es.sort()]);
      sb.add({ operation: `Return ${res.length} accounts`, javaLines: [24], pythonLines: [14], variables: { result: res }, dataStructures: { map: Object.fromEntries(owner.entries()), mapTitle: "merged", ans: res.map((r) => `${r[0]}(${r.length - 1})`) }, explanation: `Merged into ${res.length} unique account(s).`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 310,
    slug: "minimum-height-trees",
    title: "Minimum Height Trees",
    difficulty: "Medium",
    category: "graph-general",
    pattern: "Topological Leaf Peeling",
    visualizer: "graph",
    approachId: "leaf-peeling",
    approachName: "Iterative Leaf Removal",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    problem: "Given an undirected tree of n nodes, return all root labels that produce trees of minimum possible height (1 or 2 centers).",
    intuition: [
      "A tree has at most 2 centroids (the middle of its longest path).",
      "Repeatedly peel off all current leaf nodes (degree == 1) in BFS layers.",
      "Stop when <= 2 nodes remain.",
    ],
    whyItWorks: "Removing every outermost layer shrinks all paths symmetrically until only the center node(s) survive.",
    commonMistake: ["Peeling one leaf at a time instead of layer by layer."],
    edgeCases: ["n = 1 → [0]", "n = 2 → [0, 1]"],
    followUp: ["Why at most 2 MHT roots?", "A longest path has either 1 midpoint (even length) or 2 midpoints (odd length)."],
    hint: "Peel degree-1 leaves round by round while remaining > 2.",
    javaCode: `class Solution {
    public List<Integer> findMinHeightTrees(int n, int[][] edges) {
        if (n <= 2) {
            List<Integer> res = new ArrayList<>();
            for (int i = 0; i < n; i++) res.add(i);
            return res;
        }
        List<Set<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new HashSet<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        List<Integer> leaves = new ArrayList<>();
        for (int i = 0; i < n; i++) if (adj.get(i).size() == 1) leaves.add(i);
        int rem = n;
        while (rem > 2) {
            rem -= leaves.size();
            List<Integer> next = new ArrayList<>();
            for (int leaf : leaves) {
                int nb = adj.get(leaf).iterator().next();
                adj.get(nb).remove(leaf);
                if (adj.get(nb).size() == 1) next.add(nb);
            }
            leaves = next;
        }
        return leaves;
    }
}`,
    pythonCode: `class Solution:
    def findMinHeightTrees(self, n: int, edges: list[list[int]]) -> list[int]:
        if n <= 2: return list(range(n))
        adj = [set() for _ in range(n)]
        for u, v in edges: adj[u].add(v); adj[v].add(u)
        leaves = [i for i in range(n) if len(adj[i]) == 1]
        rem = n
        while rem > 2:
            rem -= len(leaves)
            nxt = []
            for leaf in leaves:
                nb = adj[leaf].pop()
                adj[nb].remove(leaf)
                if len(adj[nb]) == 1: nxt.append(nb)
            leaves = nxt
        return leaves`,
    inputFields: [
      { key: "n", label: "n", type: "number", placeholder: "4" },
      { key: "edges", label: "edges JSON", type: "string", placeholder: "[[1,0],[1,2],[1,3]]" },
    ],
    examples: [
      { name: "Star Tree", inputLabel: "n=4, center 1", input: { n: 4, edges: [[1, 0], [1, 2], [1, 3]] }, expectedOutput: [1] },
      { name: "Two Centers", inputLabel: "n=6, centers 3,4", input: { n: 6, edges: [[3, 0], [3, 1], [3, 2], [3, 4], [5, 4]] }, expectedOutput: [3, 4] },
    ],
    dryRunColumns: ["peeled", "remaining"],
    simulate: (input) => {
      const n = numVal(input.n, 4);
      const raw = parseJson<[number, number][]>(input.edges, [[1, 0], [1, 2], [1, 3]]);
      const nodes = makeNodes(n);
      const edges = raw.map(([from, to]) => ({ from, to }));
      const sb = new StepBuilder();
      if (n <= 2) {
        const res = Array.from({ length: n }, (_, i) => i);
        sb.add({ operation: `Return [${res.join(",")}]`, javaLines: [3, 4, 5], pythonLines: [3], variables: { result: res }, dataStructures: { graph: { nodes, edges } }, explanation: `With n=${n}, every node is a centroid.`, output: res, isOutputStep: true });
        return sb.build();
      }
      const adj = Array.from({ length: n }, () => new Set<number>());
      for (const [u, v] of raw) { adj[u].add(v); adj[v].add(u); }
      let leaves = Array.from({ length: n }, (_, i) => i).filter((i) => adj[i].size === 1);
      let rem = n;
      while (rem > 2) {
        const peeled = [...leaves];
        rem -= leaves.length;
        const next: number[] = [];
        for (const leaf of leaves) {
          const nb = [...adj[leaf]][0];
          adj[leaf].delete(nb);
          adj[nb].delete(leaf);
          if (adj[nb].size === 1) next.push(nb);
        }
        sb.add({
          operation: `Peel [${peeled.join(",")}]`,
          javaLines: [15, 18, 19, 20],
          pythonLines: [9, 12, 13, 14],
          variables: { peeled, remaining: rem },
          dataStructures: { graph: { nodes, edges }, graphTitle: `remaining = ${rem}`, queue: next, queueTitle: "new leaves" },
          highlights: peeled.map((l) => ({ target: "node", key: l, color: "red", label: "peel" })),
          explanation: `Removed leaf layer [${peeled.join(", ")}]. ${rem} node(s) remain.`,
          isIterationBoundary: true,
          dryRun: { peeled: JSON.stringify(peeled), remaining: rem },
        });
        leaves = next;
      }
      sb.add({ operation: `Centers [${leaves.join(",")}]`, javaLines: [24], pythonLines: [16], variables: { result: leaves }, dataStructures: { graph: { nodes, edges }, graphTitle: "MHT centroids" }, highlights: leaves.map((l) => ({ target: "node", key: l, color: "green", label: "root" })), explanation: `Minimum height tree roots: [${leaves.join(", ")}].`, output: leaves, isOutputStep: true });
      return sb.build();
    },
  }),

  // ── Advanced Graphs (+10) ──
  makeNCProblem({
    id: 1631,
    slug: "path-with-minimum-effort",
    title: "Path With Minimum Effort",
    difficulty: "Medium",
    category: "advanced-graphs",
    pattern: "Minimax Dijkstra",
    visualizer: "graph",
    approachId: "dijkstra-effort",
    approachName: "Dijkstra (Min Max Jump)",
    timeComplexity: "O(m·n log(m·n))",
    spaceComplexity: "O(m · n)",
    problem: "Find a path from (0,0) to (m-1,n-1) minimizing the maximum absolute height difference between consecutive cells.",
    intuition: [
      "Treat each cell as a node; edge cost is |h[r][c] - h[nr][nc]|.",
      "Path effort is max(currentEffort, edgeCost), not sum.",
      "Use Dijkstra's min-heap; the first time you pop (m-1,n-1) is optimal.",
    ],
    whyItWorks: "Max-edge cost is monotonic along any path, so Dijkstra's greedy pop order remains exact.",
    commonMistake: ["Summing edge weights instead of taking Math.max."],
    edgeCases: ["1×1 grid → effort 0"],
    followUp: ["Alternative approach?", "Binary search on effort threshold + BFS connectivity check."],
    hint: "Relax nextEffort = max(effort, abs(h[nr][nc] - h[r][c])).",
    javaCode: `class Solution {
    public int minimumEffortPath(int[][] h) {
        int m = h.length, n = h[0].length;
        int[][] dist = new int[m][n];
        for (int[] row : dist) Arrays.fill(row, Integer.MAX_VALUE);
        dist[0][0] = 0;
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[0] - b[0]);
        pq.offer(new int[]{0, 0, 0});
        int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            int eff = cur[0], r = cur[1], c = cur[2];
            if (r == m - 1 && c == n - 1) return eff;
            if (eff > dist[r][c]) continue;
            for (int[] d : dirs) {
                int nr = r + d[0], nc = c + d[1];
                if (nr >= 0 && nc >= 0 && nr < m && nc < n) {
                    int ne = Math.max(eff, Math.abs(h[nr][nc] - h[r][c]));
                    if (ne < dist[nr][nc]) { dist[nr][nc] = ne; pq.offer(new int[]{ne, nr, nc}); }
                }
            }
        }
        return 0;
    }
}`,
    pythonCode: `class Solution:
    def minimumEffortPath(self, heights: list[list[int]]) -> int:
        m, n = len(heights), len(heights[0])
        dist = [[float("inf")] * n for _ in range(m)]
        dist[0][0] = 0
        pq = [(0, 0, 0)]
        while pq:
            eff, r, c = heapq.heappop(pq)
            if r == m - 1 and c == n - 1: return eff
            if eff > dist[r][c]: continue
            for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < m and 0 <= nc < n:
                    ne = max(eff, abs(heights[nr][nc] - heights[r][c]))
                    if ne < dist[nr][nc]:
                        dist[nr][nc] = ne; heapq.heappush(pq, (ne, nr, nc))
        return 0`,
    inputFields: [{ key: "heights", label: "heights JSON", type: "string", placeholder: "[[1,2,2],[3,8,2],[5,3,5]]" }],
    examples: [
      { name: "Example 1", inputLabel: "3×3 grid", input: { heights: [[1, 2, 2], [3, 8, 2], [5, 3, 5]] }, expectedOutput: 2 },
      { name: "Flat Path", inputLabel: "3×3 flat", input: { heights: [[1, 2, 3], [3, 8, 4], [5, 3, 5]] }, expectedOutput: 1 },
    ],
    dryRunColumns: ["pop", "effort"],
    simulate: (input) => {
      const h = parseJson<number[][]>(input.heights, [[1, 2, 2], [3, 8, 2], [5, 3, 5]]);
      const m = h.length;
      const n = h[0].length;
      const dist = Array.from({ length: m }, () => new Array(n).fill(Infinity));
      dist[0][0] = 0;
      const pq: [number, number, number][] = [[0, 0, 0]];
      const sb = new StepBuilder();
      while (pq.length > 0) {
        pq.sort((a, b) => a[0] - b[0]);
        const [eff, r, c] = pq.shift()!;
        if (eff > dist[r][c]) continue;
        sb.add({
          operation: `Pop (${r},${c}) eff=${eff}`,
          javaLines: [11, 12, 13],
          pythonLines: [8, 9],
          variables: { r, c, eff },
          dataStructures: { grid: h.map((row) => [...row]), gridTitle: `effort = ${eff}`, heap: pq.slice(0, 6).map(([e, rr, cc]) => `${e}@(${rr},${cc})`), heapTitle: "min-heap" },
          highlights: [{ target: "cell", key: `${r},${c}`, color: r === m - 1 && c === n - 1 ? "green" : "blue", label: `e=${eff}` }],
          explanation: r === m - 1 && c === n - 1 ? `Reached target with min effort ${eff}.` : `Expand (${r},${c}) with current bottleneck effort ${eff}.`,
          isIterationBoundary: true,
          dryRun: { pop: `(${r},${c})`, effort: eff },
          ...(r === m - 1 && c === n - 1 ? { output: eff, isOutputStep: true } : {}),
        });
        if (r === m - 1 && c === n - 1) return sb.build();
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr >= 0 && nc >= 0 && nr < m && nc < n) {
            const ne = Math.max(eff, Math.abs(h[nr][nc] - h[r][c]));
            if (ne < dist[nr][nc]) {
              dist[nr][nc] = ne;
              pq.push([ne, nr, nc]);
            }
          }
        }
      }
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 743,
    slug: "network-delay-time",
    title: "Network Delay Time",
    difficulty: "Medium",
    category: "advanced-graphs",
    pattern: "Dijkstra Shortest Path",
    visualizer: "graph",
    approachId: "dijkstra-delay",
    approachName: "Dijkstra from Source k",
    timeComplexity: "O(E log V)",
    spaceComplexity: "O(V + E)",
    problem: "Given directed weighted edges [u, v, w] and source k, return the time for all n nodes (1..n) to receive the signal, or -1.",
    intuition: [
      "Run Dijkstra's algorithm starting at node k with distance 0.",
      "Track shortest finalized distance for every reachable node.",
      "Return max distance if all n nodes are reached, otherwise -1.",
    ],
    whyItWorks: "Non-negative weights let Dijkstra finalize nodes in non-decreasing arrival time order.",
    commonMistake: ["Using 0-indexed arrays without adjusting 1-indexed node labels."],
    edgeCases: ["Disconnected node → -1", "n = 1 → 0"],
    followUp: ["What if edge weights can be negative?", "Switch to Bellman-Ford."],
    hint: "Pop min (time, node); record first visit; return max if len(visited) == n.",
    javaCode: `class Solution {
    public int networkDelayTime(int[][] times, int n, int k) {
        List<List<int[]>> adj = new ArrayList<>();
        for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
        for (int[] t : times) adj.get(t[0]).add(new int[]{t[1], t[2]});
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[0] - b[0]);
        pq.offer(new int[]{0, k});
        Map<Integer, Integer> dist = new HashMap<>();
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            if (dist.containsKey(cur[1])) continue;
            dist.put(cur[1], cur[0]);
            for (int[] e : adj.get(cur[1]))
                if (!dist.containsKey(e[0])) pq.offer(new int[]{cur[0] + e[1], e[0]});
        }
        return dist.size() == n ? Collections.max(dist.values()) : -1;
    }
}`,
    pythonCode: `class Solution:
    def networkDelayTime(self, times: list[list[int]], n: int, k: int) -> int:
        adj = defaultdict(list)
        for u, v, w in times: adj[u].append((v, w))
        pq, dist = [(0, k)], {}
        while pq:
            t, u = heapq.heappop(pq)
            if u in dist: continue
            dist[u] = t
            for v, w in adj[u]:
                if v not in dist: heapq.heappush(pq, (t + w, v))
        return max(dist.values()) if len(dist) == n else -1`,
    inputFields: [
      { key: "n", label: "n", type: "number", placeholder: "4" },
      { key: "k", label: "k", type: "number", placeholder: "2" },
      { key: "times", label: "times JSON", type: "string", placeholder: "[[2,1,1],[2,3,1],[3,4,1]]" },
    ],
    examples: [
      { name: "Example 1", inputLabel: "n=4, k=2", input: { n: 4, k: 2, times: [[2, 1, 1], [2, 3, 1], [3, 4, 1]] }, expectedOutput: 2 },
      { name: "Unreachable", inputLabel: "n=2, k=2", input: { n: 2, k: 2, times: [[1, 2, 1]] }, expectedOutput: -1 },
    ],
    dryRunColumns: ["node", "time", "visited"],
    simulate: (input) => {
      const n = numVal(input.n, 4);
      const k = numVal(input.k, 2);
      const times = parseJson<[number, number, number][]>(input.times, [[2, 1, 1], [2, 3, 1], [3, 4, 1]]);
      const adj = new Map<number, [number, number][]>();
      for (const [u, v, w] of times) {
        const list = adj.get(u) ?? [];
        list.push([v, w]);
        adj.set(u, list);
      }
      const nodes = Array.from({ length: n }, (_, i) => ({ id: i + 1, label: String(i + 1) }));
      const edges = times.map(([from, to, weight]) => ({ from, to, weight, directed: true }));
      const pq: [number, number][] = [[0, k]];
      const dist: Record<string, number> = {};
      const sb = new StepBuilder();
      while (pq.length > 0) {
        pq.sort((a, b) => a[0] - b[0]);
        const [t, u] = pq.shift()!;
        if (dist[u] !== undefined) continue;
        dist[u] = t;
        for (const [v, w] of adj.get(u) ?? []) {
          if (dist[v] === undefined) pq.push([t + w, v]);
        }
        sb.add({
          operation: `Settle node ${u} at t=${t}`,
          javaLines: [11, 12, 14],
          pythonLines: [8, 9, 11],
          variables: { node: u, time: t, visited: Object.keys(dist).length },
          dataStructures: { graph: { nodes, edges }, graphTitle: "Dijkstra", map: { ...dist }, mapTitle: "dist", heap: pq.map(([tt, vv]) => `${tt}→${vv}`), heapTitle: "min-heap" },
          highlights: [{ target: "node", key: u, color: "green", label: `t=${t}` }],
          explanation: `Shortest signal time to node ${u} is ${t}.`,
          isIterationBoundary: true,
          dryRun: { node: u, time: t, visited: Object.keys(dist).length },
        });
      }
      const ans = Object.keys(dist).length === n ? Math.max(...Object.values(dist)) : -1;
      sb.add({ operation: `Return ${ans}`, javaLines: [16], pythonLines: [12], variables: { result: ans }, dataStructures: { graph: { nodes, edges }, graphTitle: "Done", map: { ...dist } }, explanation: ans === -1 ? "Not all nodes received the signal." : `Max delay time across all ${n} nodes is ${ans}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 332,
    slug: "reconstruct-itinerary",
    title: "Reconstruct Itinerary",
    difficulty: "Hard",
    category: "advanced-graphs",
    pattern: "Hierholzer Eulerian Path",
    visualizer: "graph",
    approachId: "hierholzer",
    approachName: "Hierholzer Post-Order DFS",
    timeComplexity: "O(E log E)",
    spaceComplexity: "O(E)",
    problem: "Use every airline ticket [from, to] once starting at 'JFK', returning the lexicographically smallest valid itinerary.",
    intuition: [
      "Sort outgoing destinations from each airport in a min-heap (or reverse list).",
      "DFS greedily taking the smallest unused ticket until stuck.",
      "Push airports onto the result on backtrack (post-order), then reverse.",
    ],
    whyItWorks: "Post-order captures dead-end tails first and splices cycles seamlessly in Eulerian path order.",
    commonMistake: ["Appending airports in pre-order gets stuck on dead-end branches."],
    edgeCases: ["Multiple identical tickets between same pair"],
    followUp: ["Why not backtracking DFS?", "Backtracking can hit exponential blowup on duplicate loops; Hierholzer is O(E log E)."],
    hint: "Pop smallest neighbor recursively; append node after loop finishes, then reverse.",
    javaCode: `class Solution {
    public List<String> findItinerary(List<List<String>> tickets) {
        Map<String, PriorityQueue<String>> adj = new HashMap<>();
        for (var t : tickets)
            adj.computeIfAbsent(t.get(0), k -> new PriorityQueue<>()).offer(t.get(1));
        LinkedList<String> route = new LinkedList<>();
        dfs("JFK", adj, route);
        return route;
    }
    private void dfs(String u, Map<String, PriorityQueue<String>> adj, LinkedList<String> route) {
        var pq = adj.get(u);
        while (pq != null && !pq.isEmpty()) dfs(pq.poll(), adj, route);
        route.addFirst(u);
    }
}`,
    pythonCode: `class Solution:
    def findItinerary(self, tickets: list[list[str]]) -> list[str]:
        adj = defaultdict(list)
        for u, v in sorted(tickets, reverse=True): adj[u].append(v)
        route = []
        def dfs(u: str) -> None:
            while adj[u]: dfs(adj[u].pop())
            route.append(u)
        dfs("JFK")
        return route[::-1]`,
    inputFields: [{ key: "tickets", label: "tickets JSON", type: "string", placeholder: '[["MUC","LHR"],["JFK","MUC"],["SFO","SJC"],["LHR","SFO"]]' }],
    examples: [
      {
        name: "Linear Route",
        inputLabel: "4 tickets",
        input: { tickets: [["MUC", "LHR"], ["JFK", "MUC"], ["SFO", "SJC"], ["LHR", "SFO"]] },
        expectedOutput: ["JFK", "MUC", "LHR", "SFO", "SJC"],
      },
    ],
    dryRunColumns: ["airport", "routeBack"],
    simulate: (input) => {
      const tickets = parseJson<[string, string][]>(input.tickets, [["MUC", "LHR"], ["JFK", "MUC"], ["SFO", "SJC"], ["LHR", "SFO"]]);
      const adj = new Map<string, string[]>();
      const airports = new Set<string>();
      for (const [u, v] of tickets) {
        airports.add(u);
        airports.add(v);
        const list = adj.get(u) ?? [];
        list.push(v);
        adj.set(u, list);
      }
      for (const list of adj.values()) list.sort().reverse();
      const route: string[] = [];
      const sb = new StepBuilder();
      const nodes = [...airports].map((id) => ({ id, label: id }));
      const edges = tickets.map(([from, to]) => ({ from, to, directed: true }));
      const dfs = (u: string) => {
        const list = adj.get(u) ?? [];
        while (list.length > 0) {
          const v = list.pop()!;
          dfs(v);
        }
        route.push(u);
        sb.add({
          operation: `Finalize ${u}`,
          javaLines: [12, 13],
          pythonLines: [7, 8],
          variables: { airport: u, stackLen: route.length },
          dataStructures: { graph: { nodes, edges }, graphTitle: "Hierholzer Post-Order", stack: [...route], stackTitle: "post-order" },
          highlights: [{ target: "node", key: u, color: "green" }],
          explanation: `No unused tickets left from ${u}; record in post-order.`,
          isIterationBoundary: true,
          dryRun: { airport: u, routeBack: route.join("←") },
        });
      };
      dfs("JFK");
      const ans = [...route].reverse();
      sb.add({ operation: "Reverse itinerary", javaLines: [8], pythonLines: [10], variables: { result: ans }, dataStructures: { graph: { nodes, edges }, graphTitle: "Final Route", ans }, explanation: `Eulerian itinerary: ${ans.join(" → ")}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1584,
    slug: "min-cost-to-connect-all-points",
    title: "Min Cost to Connect All Points",
    difficulty: "Medium",
    category: "advanced-graphs",
    pattern: "Prim's MST",
    visualizer: "graph",
    approachId: "prim-mst",
    approachName: "Prim's Minimum Spanning Tree",
    timeComplexity: "O(n² log n)",
    spaceComplexity: "O(n)",
    problem: "Connect all 2D points using minimum total Manhattan distance |x1-x2| + |y1-y2|.",
    intuition: [
      "Start MST from point 0 with cost 0.",
      "Always add the cheapest unvisited point reachable from the MST.",
      "Add its cost and update distances to remaining points.",
    ],
    whyItWorks: "Prim's greedy cut property ensures the cheapest bridge across the MST boundary belongs to an optimal MST.",
    commonMistake: ["Using Euclidean distance instead of Manhattan distance."],
    edgeCases: ["Single point → cost 0"],
    followUp: ["When is Prim O(n²) better than heap Prim?", "Complete dense graphs: linear min scan avoids O(n² log n) heap pushes."],
    hint: "Pop lowest cost unvisited point from min-heap; add to MST total.",
    javaCode: `class Solution {
    public int minCostConnectPoints(int[][] points) {
        int n = points.length, total = 0, used = 0;
        boolean[] vis = new boolean[n];
        int[] minDist = new int[n];
        Arrays.fill(minDist, Integer.MAX_VALUE);
        minDist[0] = 0;
        while (used < n) {
            int u = -1;
            for (int i = 0; i < n; i++)
                if (!vis[i] && (u == -1 || minDist[i] < minDist[u])) u = i;
            vis[u] = true; total += minDist[u]; used++;
            for (int v = 0; v < n; v++)
                if (!vis[v]) minDist[v] = Math.min(minDist[v],
                    Math.abs(points[u][0] - points[v][0]) + Math.abs(points[u][1] - points[v][1]));
        }
        return total;
    }
}`,
    pythonCode: `class Solution:
    def minCostConnectPoints(self, points: list[list[int]]) -> int:
        n = len(points)
        vis = [False] * n
        dist = [float("inf")] * n
        dist[0] = 0
        total = 0
        for _ in range(n):
            u = min((i for i in range(n) if not vis[i]), key=lambda i: dist[i])
            vis[u] = True; total += dist[u]
            for v in range(n):
                if not vis[v]:
                    d = abs(points[u][0] - points[v][0]) + abs(points[u][1] - points[v][1])
                    if d < dist[v]: dist[v] = d
        return total`,
    inputFields: [{ key: "points", label: "points JSON", type: "string", placeholder: "[[0,0],[2,2],[3,10],[5,2],[7,0]]" }],
    examples: [
      { name: "Example 1", inputLabel: "5 points", input: { points: [[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]] }, expectedOutput: 20 },
      { name: "Single Point", inputLabel: "[[0,0]]", input: { points: [[0, 0]] }, expectedOutput: 0 },
    ],
    dryRunColumns: ["addNode", "edgeCost", "total"],
    simulate: (input) => {
      const pts = parseJson<[number, number][]>(input.points, [[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]);
      const n = pts.length;
      const vis = new Array(n).fill(false);
      const dist = new Array(n).fill(Infinity);
      const parent = new Array(n).fill(-1);
      dist[0] = 0;
      let total = 0;
      const nodes = pts.map(([x, y], i) => ({ id: i, label: `${x},${y}` }));
      const chosen: { from: number; to: number; weight: number }[] = [];
      const sb = new StepBuilder();
      for (let step = 0; step < n; step++) {
        let u = -1;
        for (let i = 0; i < n; i++) if (!vis[i] && (u === -1 || dist[i] < dist[u])) u = i;
        vis[u] = true;
        total += dist[u];
        if (parent[u] !== -1) chosen.push({ from: parent[u], to: u, weight: dist[u] });
        for (let v = 0; v < n; v++) {
          if (!vis[v]) {
            const d = Math.abs(pts[u][0] - pts[v][0]) + Math.abs(pts[u][1] - pts[v][1]);
            if (d < dist[v]) { dist[v] = d; parent[v] = u; }
          }
        }
        sb.add({
          operation: `Add pt ${u} (+${dist[u]})`,
          javaLines: [12, 13, 14],
          pythonLines: [9, 10, 14],
          variables: { u, cost: dist[u], total },
          dataStructures: { graph: { nodes, edges: [...chosen] }, graphTitle: `MST total = ${total}`, array: dist.map((d) => (d === Infinity ? "∞" : d)), arrayLabel: "minDist" },
          highlights: [{ target: "node", key: u, color: "green", label: `+${dist[u]}` }],
          explanation: `Connected point (${pts[u][0]},${pts[u][1]}) with edge weight ${dist[u]}. Total = ${total}.`,
          isIterationBoundary: true,
          dryRun: { addNode: u, edgeCost: dist[u], total },
        });
      }
      sb.add({ operation: `Return ${total}`, javaLines: [17], pythonLines: [15], variables: { result: total }, dataStructures: { graph: { nodes, edges: [...chosen] }, graphTitle: `MST total = ${total}` }, explanation: `Minimum spanning tree cost is ${total}.`, output: total, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 778,
    slug: "swim-in-rising-water",
    title: "Swim in Rising Water",
    difficulty: "Hard",
    category: "advanced-graphs",
    pattern: "Dijkstra Minimax Elevation",
    visualizer: "graph",
    approachId: "dijkstra-swim",
    approachName: "Priority Queue Flood",
    timeComplexity: "O(n² log n)",
    spaceComplexity: "O(n²)",
    problem: "Given an n×n elevation grid, return the earliest time t when a path exists from (0,0) to (n-1,n-1) through cells <= t.",
    intuition: [
      "Always expand the reachable cell with the lowest elevation.",
      "Track the maximum elevation encountered along the way.",
      "The moment you reach (n-1,n-1), that max elevation is the minimum time t.",
    ],
    whyItWorks: "Water rises evenly, so expanding the lowest boundary cell simulates flooding in exact chronological order.",
    commonMistake: ["Returning grid[r][c] instead of max(timeSoFar, grid[r][c])."],
    edgeCases: ["1×1 grid [[0]] → 0"],
    followUp: ["Can you solve in O(n² log(n²)) without a heap?", "Binary search t in [0, n²-1] and run DFS."],
    hint: "Use a min-heap ordered by cell elevation; track running max t.",
    javaCode: `class Solution {
    public int swimInWater(int[][] grid) {
        int n = grid.length, time = 0;
        boolean[][] vis = new boolean[n][n];
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[0] - b[0]);
        pq.offer(new int[]{grid[0][0], 0, 0});
        vis[0][0] = true;
        int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            time = Math.max(time, cur[0]);
            if (cur[1] == n - 1 && cur[2] == n - 1) return time;
            for (int[] d : dirs) {
                int nr = cur[1] + d[0], nc = cur[2] + d[1];
                if (nr >= 0 && nc >= 0 && nr < n && nc < n && !vis[nr][nc]) {
                    vis[nr][nc] = true;
                    pq.offer(new int[]{grid[nr][nc], nr, nc});
                }
            }
        }
        return time;
    }
}`,
    pythonCode: `class Solution:
    def swimInWater(self, grid: list[list[int]]) -> int:
        n = len(grid)
        vis = {(0, 0)}
        pq = [(grid[0][0], 0, 0)]
        time = 0
        while pq:
            h, r, c = heapq.heappop(pq)
            time = max(time, h)
            if r == n - 1 and c == n - 1: return time
            for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < n and 0 <= nc < n and (nr, nc) not in vis:
                    vis.add((nr, nc)); heapq.heappush(pq, (grid[nr][nc], nr, nc))
        return time`,
    inputFields: [{ key: "grid", label: "grid JSON", type: "string", placeholder: "[[0,2],[1,3]]" }],
    examples: [
      { name: "2×2 Grid", inputLabel: "[[0,2],[1,3]]", input: { grid: [[0, 2], [1, 3]] }, expectedOutput: 3 },
      { name: "3×3 Grid", inputLabel: "3×3 spiral", input: { grid: [[0, 1, 2], [7, 8, 3], [6, 5, 4]] }, expectedOutput: 4 },
    ],
    dryRunColumns: ["cell", "elev", "waterLevel"],
    simulate: (input) => {
      const grid = parseJson<number[][]>(input.grid, [[0, 2], [1, 3]]);
      const n = grid.length;
      const vis = new Set(["0,0"]);
      const pq: [number, number, number][] = [[grid[0][0], 0, 0]];
      let time = 0;
      const sb = new StepBuilder();
      while (pq.length > 0) {
        pq.sort((a, b) => a[0] - b[0]);
        const [h, r, c] = pq.shift()!;
        time = Math.max(time, h);
        sb.add({
          operation: `Flood (${r},${c}) t=${time}`,
          javaLines: [10, 11, 12],
          pythonLines: [8, 9, 10],
          variables: { r, c, elev: h, time },
          dataStructures: { grid: grid.map((row) => [...row]), gridTitle: `water level = ${time}`, heap: pq.slice(0, 6).map(([e, rr, cc]) => `${e}@(${rr},${cc})`) },
          highlights: [{ target: "cell", key: `${r},${c}`, color: r === n - 1 && c === n - 1 ? "green" : "blue", label: `t=${time}` }],
          explanation: r === n - 1 && c === n - 1 ? `Target reached at t=${time}!` : `Popped lowest cell (${r},${c}) with elevation ${h}.`,
          isIterationBoundary: true,
          dryRun: { cell: `(${r},${c})`, elev: h, waterLevel: time },
          ...(r === n - 1 && c === n - 1 ? { output: time, isOutputStep: true } : {}),
        });
        if (r === n - 1 && c === n - 1) return sb.build();
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const nr = r + dr;
          const nc = c + dc;
          const key = `${nr},${nc}`;
          if (nr >= 0 && nc >= 0 && nr < n && nc < n && !vis.has(key)) {
            vis.add(key);
            pq.push([grid[nr][nc], nr, nc]);
          }
        }
      }
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 269,
    slug: "alien-dictionary",
    title: "Alien Dictionary",
    difficulty: "Hard",
    category: "advanced-graphs",
    pattern: "Kahn's Topological Sort",
    visualizer: "graph",
    approachId: "kahn-alien",
    approachName: "Precedence Graph + Kahn BFS",
    timeComplexity: "O(total chars)",
    spaceComplexity: "O(1) alphabet",
    problem: "Given a sorted list of words in an unknown alien language, recover a valid character ordering or return '' if impossible.",
    intuition: [
      "Compare adjacent words; the first differing pair (c1, c2) adds edge c1 → c2.",
      "If a longer word precedes its own prefix, return ''.",
      "Run Kahn's topological sort; a cycle means output length < total unique letters.",
    ],
    whyItWorks: "Adjacent constraints define a partial order DAG whose linear extension is a valid alphabet.",
    commonMistake: ["Forgetting duplicate edges when incrementing in-degree, or missing prefix invalidity."],
    edgeCases: ["['abc','ab'] → ''", "Cycle ['z','x','z'] → ''"],
    followUp: ["How to verify uniqueness of the order?", "At every Kahn BFS step, queue size must be exactly 1."],
    hint: "Use a Set per adjacency list so in-degree counts unique constraints only.",
    javaCode: `class Solution {
    public String alienOrder(String[] words) {
        Map<Character, Set<Character>> adj = new HashMap<>();
        Map<Character, Integer> indeg = new HashMap<>();
        for (String w : words) for (char c : w.toCharArray()) { adj.putIfAbsent(c, new HashSet<>()); indeg.putIfAbsent(c, 0); }
        for (int i = 0; i < words.length - 1; i++) {
            String a = words[i], b = words[i + 1];
            int len = Math.min(a.length(), b.length()), j = 0;
            while (j < len && a.charAt(j) == b.charAt(j)) j++;
            if (j == len) { if (a.length() > b.length()) return ""; }
            else if (adj.get(a.charAt(j)).add(b.charAt(j))) indeg.merge(b.charAt(j), 1, Integer::sum);
        }
        Deque<Character> q = new ArrayDeque<>();
        for (var e : indeg.entrySet()) if (e.getValue() == 0) q.offer(e.getKey());
        StringBuilder sb = new StringBuilder();
        while (!q.isEmpty()) {
            char u = q.poll(); sb.append(u);
            for (char v : adj.get(u)) if (indeg.merge(v, -1, Integer::sum) == 0) q.offer(v);
        }
        return sb.length() == indeg.size() ? sb.toString() : "";
    }
}`,
    pythonCode: `class Solution:
    def alienOrder(self, words: list[str]) -> str:
        adj = {c: set() for w in words for c in w}
        indeg = {c: 0 for c in adj}
        for a, b in zip(words, words[1:]):
            for c1, c2 in zip(a, b):
                if c1 != c2:
                    if c2 not in adj[c1]: adj[c1].add(c2); indeg[c2] += 1
                    break
            else:
                if len(a) > len(b): return ""
        q = deque(c for c, d in indeg.items() if d == 0)
        out = []
        while q:
            u = q.popleft(); out.append(u)
            for v in adj[u]:
                indeg[v] -= 1
                if indeg[v] == 0: q.append(v)
        return "".join(out) if len(out) == len(indeg) else ""`,
    inputFields: [{ key: "words", label: "words", type: "string-array", placeholder: '["wrt","wrf","er","ett","rftt"]' }],
    examples: [
      { name: "Example 1", inputLabel: "5 alien words", input: { words: ["wrt", "wrf", "er", "ett", "rftt"] }, expectedOutput: "wertf" },
      { name: "Cycle Invalid", inputLabel: "['z','x','z']", input: { words: ["z", "x", "z"] }, expectedOutput: "" },
    ],
    dryRunColumns: ["char", "out"],
    simulate: (input) => {
      const words = arrOfStr(input.words, ["wrt", "wrf", "er", "ett", "rftt"]);
      const adj = new Map<string, Set<string>>();
      const indeg = new Map<string, number>();
      for (const w of words) for (const c of w) { if (!adj.has(c)) { adj.set(c, new Set()); indeg.set(c, 0); } }
      const sb = new StepBuilder();
      for (let i = 0; i < words.length - 1; i++) {
        const a = words[i];
        const b = words[i + 1];
        const len = Math.min(a.length, b.length);
        let j = 0;
        while (j < len && a[j] === b[j]) j++;
        if (j === len) {
          if (a.length > b.length) {
            sb.add({ operation: "Invalid prefix", javaLines: [10], pythonLines: [11], variables: { result: "" }, dataStructures: { array: words }, explanation: `"${a}" precedes prefix "${b}" → impossible.`, output: "", isOutputStep: true });
            return sb.build();
          }
        } else if (!adj.get(a[j])!.has(b[j])) {
          adj.get(a[j])!.add(b[j]);
          indeg.set(b[j], (indeg.get(b[j]) ?? 0) + 1);
        }
      }
      const nodes = [...adj.keys()].map((id) => ({ id, label: id }));
      const edges: { from: string; to: string; directed: boolean }[] = [];
      for (const [u, vs] of adj.entries()) for (const v of vs) edges.push({ from: u, to: v, directed: true });
      const q = [...indeg.entries()].filter(([, d]) => d === 0).map(([c]) => c);
      let out = "";
      while (q.length > 0) {
        const u = q.shift()!;
        out += u;
        for (const v of adj.get(u)!) {
          indeg.set(v, indeg.get(v)! - 1);
          if (indeg.get(v) === 0) q.push(v);
        }
        sb.add({
          operation: `Emit '${u}'`,
          javaLines: [17, 18],
          pythonLines: [15, 16, 17, 18],
          variables: { char: u, out },
          dataStructures: { graph: { nodes, edges }, graphTitle: "Precedence DAG", queue: [...q], ans: out },
          highlights: [{ target: "node", key: u, color: "green" }],
          explanation: `Popped zero-indegree letter '${u}'. Order so far: "${out}".`,
          isIterationBoundary: true,
          dryRun: { char: u, out },
        });
      }
      const ans = out.length === indeg.size ? out : "";
      sb.add({ operation: `Return "${ans}"`, javaLines: [20], pythonLines: [19], variables: { result: ans }, dataStructures: { graph: { nodes, edges }, graphTitle: "Done", ans }, explanation: ans ? `Valid alien order: "${ans}".` : "Cycle detected — no valid ordering exists.", output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 787,
    slug: "cheapest-flights-within-k-stops",
    title: "Cheapest Flights Within K Stops",
    difficulty: "Medium",
    category: "advanced-graphs",
    pattern: "Bellman-Ford (k+1 Rounds)",
    visualizer: "graph",
    approachId: "bellman-ford-k",
    approachName: "Bounded Bellman-Ford",
    timeComplexity: "O(k · E)",
    spaceComplexity: "O(n)",
    problem: "Find the cheapest flight price from src to dst using at most k intermediate stops (k+1 edges), or return -1.",
    intuition: [
      "Keep prices[node] = cheapest cost using at most current number of edges.",
      "Repeat k + 1 times: copy prices into tmp and relax every flight [u, v, w].",
      "Using tmp prevents chaining multiple flights inside a single stop round.",
    ],
    whyItWorks: "After round i, prices[v] holds the exact minimum cost from src to v using at most i edges.",
    commonMistake: ["Updating prices in place instead of writing into a copy tmp."],
    edgeCases: ["No route within k stops → -1"],
    followUp: ["Why not plain Dijkstra?", "A cheaper route with too many stops can overwrite a valid slightly costlier route."],
    hint: "Clone prices into tmp each round so at most 1 extra edge is used per iteration.",
    javaCode: `class Solution {
    public int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
        int[] dist = new int[n];
        Arrays.fill(dist, Integer.MAX_VALUE);
        dist[src] = 0;
        for (int i = 0; i <= k; i++) {
            int[] tmp = dist.clone();
            for (int[] f : flights) {
                if (dist[f[0]] != Integer.MAX_VALUE)
                    tmp[f[1]] = Math.min(tmp[f[1]], dist[f[0]] + f[2]);
            }
            dist = tmp;
        }
        return dist[dst] == Integer.MAX_VALUE ? -1 : dist[dst];
    }
}`,
    pythonCode: `class Solution:
    def findCheapestPrice(self, n: int, flights: list[list[int]], src: int, dst: int, k: int) -> int:
        dist = [float("inf")] * n
        dist[src] = 0
        for _ in range(k + 1):
            tmp = dist.copy()
            for u, v, w in flights:
                if dist[u] + w < tmp[v]:
                    tmp[v] = dist[u] + w
            dist = tmp
        return -1 if dist[dst] == float("inf") else dist[dst]`,
    inputFields: [
      { key: "n", label: "n", type: "number", placeholder: "4" },
      { key: "flights", label: "flights JSON", type: "string", placeholder: "[[0,1,100],[1,2,100],[2,0,100],[1,3,600],[2,3,200]]" },
      { key: "src", label: "src", type: "number", placeholder: "0" },
      { key: "dst", label: "dst", type: "number", placeholder: "3" },
      { key: "k", label: "k", type: "number", placeholder: "1" },
    ],
    examples: [
      { name: "k=1 Stop", inputLabel: "0→3, k=1", input: { n: 4, flights: [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], src: 0, dst: 3, k: 1 }, expectedOutput: 700 },
      { name: "k=2 Stops", inputLabel: "0→3, k=2", input: { n: 4, flights: [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], src: 0, dst: 3, k: 2 }, expectedOutput: 400 },
    ],
    dryRunColumns: ["round", "dist"],
    simulate: (input) => {
      const n = numVal(input.n, 4);
      const flights = parseJson<[number, number, number][]>(input.flights, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]]);
      const src = numVal(input.src, 0);
      const dst = numVal(input.dst, 3);
      const k = numVal(input.k, 1);
      let dist = new Array(n).fill(Infinity);
      dist[src] = 0;
      const nodes = makeNodes(n);
      const edges = flights.map(([from, to, weight]) => ({ from, to, weight, directed: true }));
      const sb = new StepBuilder();
      for (let i = 0; i <= k; i++) {
        const tmp = [...dist];
        for (const [u, v, w] of flights) {
          if (dist[u] !== Infinity && dist[u] + w < tmp[v]) tmp[v] = dist[u] + w;
        }
        dist = tmp;
        const fmt = dist.map((d) => (d === Infinity ? "∞" : d));
        sb.add({
          operation: `Round ${i + 1} (${i} stops)`,
          javaLines: [7, 10, 12],
          pythonLines: [6, 9, 10],
          variables: { edgesUsed: i + 1, dstCost: dist[dst] === Infinity ? "∞" : dist[dst] },
          dataStructures: { graph: { nodes, edges }, graphTitle: `Max ${i} stop(s)`, array: fmt, arrayLabel: "dist[]" },
          highlights: dist[dst] !== Infinity ? [{ target: "node", key: dst, color: "green" }] : [],
          explanation: `After using up to ${i + 1} flight(s): dist = [${fmt.join(", ")}].`,
          isIterationBoundary: true,
          dryRun: { round: i + 1, dist: JSON.stringify(fmt) },
        });
      }
      const ans = dist[dst] === Infinity ? -1 : dist[dst];
      sb.add({ operation: `Return ${ans}`, javaLines: [14], pythonLines: [11], variables: { result: ans }, dataStructures: { graph: { nodes, edges }, graphTitle: "Done" }, explanation: ans === -1 ? `Destination ${dst} unreachable in ${k} stop(s).` : `Cheapest fare is ${ans}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1489,
    slug: "find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree",
    title: "Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree",
    difficulty: "Hard",
    category: "advanced-graphs",
    pattern: "Kruskal MST Edge Testing",
    visualizer: "graph",
    approachId: "kruskal-classify",
    approachName: "Kruskal Skip / Force Test",
    timeComplexity: "O(E² · α(n))",
    spaceComplexity: "O(n + E)",
    problem: "Given weighted undirected edges, partition edge indices into critical (must be in every MST) and pseudo-critical (in some but not all MSTs).",
    intuition: [
      "Compute baseline MST weight with Kruskal's algorithm.",
      "Skip edge i: if MST weight increases (or disconnects), i is critical.",
      "Otherwise force edge i first: if MST weight still equals baseline, i is pseudo-critical.",
    ],
    whyItWorks: "Directly tests both necessary (critical) and achievable-optimal (pseudo-critical) edge membership.",
    commonMistake: ["Losing original edge indices after sorting by weight."],
    edgeCases: ["Disconnected graph returns weight Infinity"],
    followUp: ["Can we speed this up?", "Tarjan bridge finding per equal-weight edge layer runs in O(E log E)."],
    hint: "Sort edges with original index; run Kruskal with skipIdx and forceIdx.",
    javaCode: `class Solution {
    public List<List<Integer>> findCriticalAndPseudoCriticalEdges(int n, int[][] edges) {
        int m = edges.length;
        int[][] ext = new int[m][4];
        for (int i = 0; i < m; i++) ext[i] = new int[]{edges[i][0], edges[i][1], edges[i][2], i};
        Arrays.sort(ext, (a, b) -> a[2] - b[2]);
        int base = kruskal(n, ext, -1, -1);
        List<Integer> crit = new ArrayList<>(), pseudo = new ArrayList<>();
        for (int i = 0; i < m; i++) {
            if (kruskal(n, ext, i, -1) > base) crit.add(ext[i][3]);
            else if (kruskal(n, ext, -1, i) == base) pseudo.add(ext[i][3]);
        }
        return List.of(crit, pseudo);
    }
    private int kruskal(int n, int[][] ext, int skip, int force) {
        int[] p = new int[n]; for (int i = 0; i < n; i++) p[i] = i;
        int cost = 0, used = 0;
        if (force != -1) { p[find(p, ext[force][0])] = find(p, ext[force][1]); cost += ext[force][2]; used++; }
        for (int i = 0; i < ext.length; i++) {
            if (i == skip) continue;
            int a = find(p, ext[i][0]), b = find(p, ext[i][1]);
            if (a != b) { p[a] = b; cost += ext[i][2]; used++; }
        }
        return used == n - 1 ? cost : Integer.MAX_VALUE;
    }
    private int find(int[] p, int x) { return p[x] == x ? x : (p[x] = find(p, p[x])); }
}`,
    pythonCode: `class Solution:
    def findCriticalAndPseudoCriticalEdges(self, n: int, edges: list[list[int]]) -> list[list[int]]:
        ext = sorted([(u, v, w, i) for i, (u, v, w) in enumerate(edges)], key=lambda x: x[2])
        def kruskal(skip: int = -1, force: int = -1) -> int:
            p = list(range(n))
            def find(x: int) -> int:
                while p[x] != x: p[x] = p[p[x]]; x = p[x]
                return x
            cost = used = 0
            if force != -1:
                u, v, w, _ = ext[force]
                p[find(u)] = find(v); cost += w; used += 1
            for i, (u, v, w, _) in enumerate(ext):
                if i == skip: continue
                ra, rb = find(u), find(v)
                if ra != rb: p[ra] = rb; cost += w; used += 1
            return cost if used == n - 1 else 10**9
        base = kruskal()
        crit, pseudo = [], []
        for i, (_, _, _, idx) in enumerate(ext):
            if kruskal(skip=i) > base: crit.append(idx)
            elif kruskal(force=i) == base: pseudo.append(idx)
        return [crit, pseudo]`,
    inputFields: [
      { key: "n", label: "n", type: "number", placeholder: "4" },
      { key: "edges", label: "edges JSON", type: "string", placeholder: "[[0,1,1],[1,2,1],[2,3,1],[0,3,1]]" },
    ],
    examples: [
      { name: "Uniform Square", inputLabel: "n=4, all weight 1", input: { n: 4, edges: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 3, 1]] }, expectedOutput: [[], [0, 1, 2, 3]] },
      { name: "Mixed Edges", inputLabel: "n=5, 7 edges", input: { n: 5, edges: [[0, 1, 1], [1, 2, 1], [2, 3, 2], [0, 3, 2], [0, 4, 3], [3, 4, 3], [1, 4, 6]] }, expectedOutput: [[0, 1], [2, 3, 4, 5]] },
    ],
    dryRunColumns: ["edge", "role", "skipCost"],
    simulate: (input) => {
      const n = numVal(input.n, 4);
      const raw = parseJson<[number, number, number][]>(input.edges, [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 3, 1]]);
      const ext = raw.map(([u, v, w], i) => [u, v, w, i]).sort((a, b) => a[2] - b[2]);
      const kruskal = (skip: number, force: number) => {
        const uf = makeUF(n);
        let cost = 0;
        let used = 0;
        if (force !== -1) { uf.union(ext[force][0], ext[force][1]); cost += ext[force][2]; used++; }
        for (let i = 0; i < ext.length; i++) {
          if (i === skip) continue;
          if (uf.union(ext[i][0], ext[i][1])) { cost += ext[i][2]; used++; }
        }
        return used === n - 1 ? cost : Infinity;
      };
      const base = kruskal(-1, -1);
      const crit: number[] = [];
      const pseudo: number[] = [];
      const nodes = makeNodes(n);
      const edges = raw.map(([from, to, weight]) => ({ from, to, weight }));
      const sb = new StepBuilder();
      for (let i = 0; i < ext.length; i++) {
        const idx = ext[i][3];
        const sc = kruskal(i, -1);
        let role = "non-MST";
        if (sc > base) { crit.push(idx); role = "critical"; }
        else if (kruskal(-1, i) === base) { pseudo.push(idx); role = "pseudo"; }
        sb.add({
          operation: `Edge #${idx} → ${role}`,
          javaLines: [10, 11],
          pythonLines: [21, 22],
          variables: { edgeIdx: idx, base, skipCost: sc === Infinity ? "∞" : sc, role },
          dataStructures: { graph: { nodes, edges }, graphTitle: `MST base = ${base}`, ans: [`crit:[${crit}]`, `pseudo:[${pseudo}]`] },
          explanation: `Edge #${idx} (${ext[i][0]}-${ext[i][1]}, w=${ext[i][2]}) classified as ${role}.`,
          isIterationBoundary: true,
          dryRun: { edge: `#${idx}`, role, skipCost: sc === Infinity ? "∞" : sc },
        });
      }
      sb.add({ operation: "Return classification", javaLines: [13], pythonLines: [23], variables: { result: [crit, pseudo] }, dataStructures: { graph: { nodes, edges }, graphTitle: "Done" }, explanation: `Critical: [${crit}], Pseudo-critical: [${pseudo}].`, output: [crit, pseudo], isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 2392,
    slug: "build-a-matrix-with-conditions",
    title: "Build a Matrix With Conditions",
    difficulty: "Hard",
    category: "advanced-graphs",
    pattern: "Dual Topological Sort",
    visualizer: "graph",
    approachId: "dual-topo",
    approachName: "Separate Row & Col Topo Sorts",
    timeComplexity: "O(k² + E)",
    spaceComplexity: "O(k²)",
    problem: "Place numbers 1..k in a k×k matrix so rowConditions [a above b] and colConditions [a left of b] both hold, or return [].",
    intuition: [
      "Row constraints and column constraints are completely independent!",
      "Run topological sort on rowConditions to assign each value's row index.",
      "Run topological sort on colConditions to assign each value's col index.",
    ],
    whyItWorks: "If both DAGs are acyclic, placing v at (rowPos[v], colPos[v]) satisfies every constraint simultaneously.",
    commonMistake: ["Forgetting to return empty matrix when either graph has a cycle."],
    edgeCases: ["Cycle in row or col graph → []"],
    followUp: ["Can two numbers collide?", "No — both rowPos and colPos are permutations of 0..k-1."],
    hint: "Topo-sort rows and cols independently; set mat[row[v]][col[v]] = v.",
    javaCode: `class Solution {
    public int[][] buildMatrix(int k, int[][] rowCond, int[][] colCond) {
        List<Integer> ro = topo(k, rowCond), co = topo(k, colCond);
        if (ro.isEmpty() || co.isEmpty()) return new int[0][0];
        int[][] mat = new int[k][k];
        int[] colPos = new int[k + 1];
        for (int c = 0; c < k; c++) colPos[co.get(c)] = c;
        for (int r = 0; r < k; r++) mat[r][colPos[ro.get(r)]] = ro.get(r);
        return mat;
    }
    private List<Integer> topo(int k, int[][] cond) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i <= k; i++) adj.add(new ArrayList<>());
        int[] deg = new int[k + 1];
        for (int[] c : cond) { adj.get(c[0]).add(c[1]); deg[c[1]]++; }
        Deque<Integer> q = new ArrayDeque<>();
        for (int i = 1; i <= k; i++) if (deg[i] == 0) q.offer(i);
        List<Integer> order = new ArrayList<>();
        while (!q.isEmpty()) {
            int u = q.poll(); order.add(u);
            for (int v : adj.get(u)) if (--deg[v] == 0) q.offer(v);
        }
        return order.size() == k ? order : List.of();
    }
}`,
    pythonCode: `class Solution:
    def buildMatrix(self, k: int, rowCond: list[list[int]], colCond: list[list[int]]) -> list[list[int]]:
        def topo(cond: list[list[int]]) -> list[int]:
            adj = defaultdict(list)
            deg = [0] * (k + 1)
            for u, v in cond: adj[u].append(v); deg[v] += 1
            q = deque(i for i in range(1, k + 1) if deg[i] == 0)
            out = []
            while q:
                u = q.popleft(); out.append(u)
                for v in adj[u]:
                    deg[v] -= 1
                    if deg[v] == 0: q.append(v)
            return out if len(out) == k else []
        ro, co = topo(rowCond), topo(colCond)
        if not ro or not co: return []
        col_pos = {v: i for i, v in enumerate(co)}
        mat = [[0] * k for _ in range(k)]
        for r, v in enumerate(ro): mat[r][col_pos[v]] = v
        return mat`,
    inputFields: [
      { key: "k", label: "k", type: "number", placeholder: "3" },
      { key: "rowCond", label: "rowConditions JSON", type: "string", placeholder: "[[1,2],[3,2]]" },
      { key: "colCond", label: "colConditions JSON", type: "string", placeholder: "[[2,1],[3,2]]" },
    ],
    examples: [
      {
        name: "Example 1",
        inputLabel: "k=3",
        input: { k: 3, rowCond: [[1, 2], [3, 2]], colCond: [[2, 1], [3, 2]] },
        expectedOutput: [[0, 0, 1], [3, 0, 0], [0, 2, 0]],
      },
      { name: "Row Cycle", inputLabel: "k=3, impossible", input: { k: 3, rowCond: [[1, 2], [2, 1]], colCond: [[2, 1]] }, expectedOutput: [] },
    ],
    dryRunColumns: ["phase", "order"],
    simulate: (input) => {
      const k = numVal(input.k, 3);
      const rc = parseJson<[number, number][]>(input.rowCond, [[1, 2], [3, 2]]);
      const cc = parseJson<[number, number][]>(input.colCond, [[2, 1], [3, 2]]);
      const sb = new StepBuilder();
      const nodes = Array.from({ length: k }, (_, i) => ({ id: i + 1, label: String(i + 1) }));
      const runTopo = (label: string, cond: [number, number][]) => {
        const adj = Array.from({ length: k + 1 }, () => [] as number[]);
        const deg = new Array(k + 1).fill(0);
        for (const [u, v] of cond) { adj[u].push(v); deg[v]++; }
        const q: number[] = [];
        for (let i = 1; i <= k; i++) if (deg[i] === 0) q.push(i);
        const out: number[] = [];
        const edges = cond.map(([from, to]) => ({ from, to, directed: true }));
        sb.add({
          operation: `${label}: seed zero-indegree`,
          javaLines: [17, 18],
          pythonLines: [7],
          variables: { phase: label, indegree: deg.slice(1) },
          dataStructures: { graph: { nodes, edges }, graphTitle: `${label} constraints`, queue: [...q], queueTitle: "queue" },
          explanation: `${label} initial nodes with indegree 0: [${q.join(", ")}].`,
          dryRun: { phase: label, order: `seed [${q.join(",")}]` },
        });
        while (q.length > 0) {
          const u = q.shift()!;
          out.push(u);
          for (const v of adj[u]) if (--deg[v] === 0) q.push(v);
          sb.add({
            operation: `${label}: pop ${u}`,
            javaLines: [20, 21],
            pythonLines: [10, 11, 12, 13],
            variables: { phase: label, popped: u, order: [...out] },
            dataStructures: { graph: { nodes, edges }, graphTitle: `${label} topo`, queue: [...q], array: [...out], arrayLabel: `${label}Order` },
            highlights: [{ target: "node", key: u, color: "green", label: `#${out.length}` }],
            explanation: `Popped ${u}; order is now [${out.join(", ")}].`,
            isIterationBoundary: true,
            dryRun: { phase: label, order: `[${out.join(",")}]` },
          });
        }
        return out.length === k ? out : [];
      };
      const ro = runTopo("row", rc);
      const co = runTopo("col", cc);
      if (!ro.length || !co.length) {
        sb.add({ operation: "Cycle detected", javaLines: [4], pythonLines: [16], variables: { ro, co }, dataStructures: { array: ro, arrayLabel: "rowOrder", queue: co, queueTitle: "colOrder" }, explanation: "At least one constraint graph contains a cycle → return [].", output: [], isOutputStep: true, dryRun: { phase: "error", order: "cycle" } });
        return sb.build();
      }
      const mat = Array.from({ length: k }, () => new Array(k).fill(0));
      const colPos = new Map<number, number>();
      co.forEach((v, c) => colPos.set(v, c));
      for (let r = 0; r < k; r++) {
        const v = ro[r];
        const c = colPos.get(v)!;
        mat[r][c] = v;
        sb.add({
          operation: `Place ${v} at (${r}, ${c})`,
          javaLines: [8],
          pythonLines: [19],
          variables: { value: v, row: r, col: c },
          dataStructures: { grid: mat.map((row) => [...row]), gridTitle: `placed ${r + 1}/${k}`, array: ro, arrayLabel: "rowOrder" },
          highlights: [{ target: "cell", key: `${r},${c}`, color: "green", label: String(v) }],
          explanation: `Value ${v} sits at row ${r} and column ${c}.`,
          isIterationBoundary: true,
          dryRun: { phase: "place", order: `${v}@(${r},${c})` },
        });
      }
      sb.add({ operation: "Return matrix", javaLines: [9], pythonLines: [20], variables: { result: mat }, dataStructures: { grid: mat.map((row) => [...row]), gridTitle: "final matrix" }, highlights: ro.map((v, r) => ({ target: "cell", key: `${r},${colPos.get(v)!}`, color: "green" })), explanation: "All row and column constraints satisfied.", output: mat, isOutputStep: true, dryRun: { phase: "done", order: "complete" } });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 2709,
    slug: "greatest-common-divisor-traversal",
    title: "Greatest Common Divisor Traversal",
    difficulty: "Hard",
    category: "advanced-graphs",
    pattern: "Prime-Factor Union-Find",
    visualizer: "graph",
    approachId: "prime-factor-uf",
    approachName: "Union-Find via Prime Factors",
    timeComplexity: "O(n · √M)",
    spaceComplexity: "O(n + M)",
    problem: "Return true if you can walk between every pair of indices using steps where gcd(nums[i], nums[j]) > 1.",
    intuition: [
      "Two numbers share gcd > 1 iff they share at least one prime factor.",
      "Map each prime factor to the first index containing it.",
      "Union every later index sharing that prime; finally verify 1 connected component.",
    ],
    whyItWorks: "Factoring connects numbers via prime hubs in near-linear time instead of checking O(n²) pairs.",
    commonMistake: ["Forgetting edge case nums = [1] (trivially true) vs [1, 2] (false)."],
    edgeCases: ["[1] → true", "[1, 1] → false"],
    followUp: ["How to factor faster for large arrays?", "Precompute smallest prime factor (SPF) sieve up to max(nums)."],
    hint: "Factor each nums[i]; union i with firstIdx[prime].",
    javaCode: `class Solution {
    public boolean canTraverseAllPairs(int[] nums) {
        int n = nums.length;
        if (n == 1) return true;
        int[] p = new int[n];
        for (int i = 0; i < n; i++) p[i] = i;
        Map<Integer, Integer> first = new HashMap<>();
        for (int i = 0; i < n; i++) {
            int x = nums[i];
            if (x == 1) return false;
            for (int f = 2; f * f <= x; f++) {
                if (x % f == 0) {
                    if (first.containsKey(f)) p[find(p, i)] = find(p, first.get(f));
                    else first.put(f, i);
                    while (x % f == 0) x /= f;
                }
            }
            if (x > 1) {
                if (first.containsKey(x)) p[find(p, i)] = find(p, first.get(x));
                else first.put(x, i);
            }
        }
        int root = find(p, 0);
        for (int i = 1; i < n; i++) if (find(p, i) != root) return false;
        return true;
    }
    private int find(int[] p, int x) { return p[x] == x ? x : (p[x] = find(p, p[x])); }
}`,
    pythonCode: `class Solution:
    def canTraverseAllPairs(self, nums: list[int]) -> bool:
        n = len(nums)
        if n == 1: return True
        p = list(range(n))
        def find(x: int) -> int:
            while p[x] != x: p[x] = p[p[x]]; x = p[x]
            return x
        first: dict[int, int] = {}
        for i, x in enumerate(nums):
            if x == 1: return False
            f = 2
            while f * f <= x:
                if x % f == 0:
                    if f in first: p[find(i)] = find(first[f])
                    else: first[f] = i
                    while x % f == 0: x //= f
                f += 1
            if x > 1:
                if x in first: p[find(i)] = find(first[x])
                else: first[x] = i
        return len({find(i) for i in range(n)}) == 1`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[2,3,6]" }],
    examples: [
      { name: "Connected via 6", inputLabel: "[2,3,6]", input: { nums: [2, 3, 6] }, expectedOutput: true },
      { name: "Disconnected", inputLabel: "[3,9,5]", input: { nums: [3, 9, 5] }, expectedOutput: false },
    ],
    dryRunColumns: ["i", "val", "primes"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [2, 3, 6]);
      const n = nums.length;
      const sb = new StepBuilder();
      if (n === 1) {
        sb.add({ operation: "Return true", javaLines: [4], pythonLines: [4], variables: { result: true }, dataStructures: { array: nums }, explanation: "Single element is trivially connected.", output: true, isOutputStep: true });
        return sb.build();
      }
      const uf = makeUF(n);
      const first = new Map<number, number>();
      const edges: { from: number; to: number; weight?: string }[] = [];
      for (let i = 0; i < n; i++) {
        let x = nums[i];
        if (x === 1) {
          sb.add({ operation: "Found 1 → false", javaLines: [10], pythonLines: [11], variables: { i, val: 1 }, dataStructures: { array: nums }, explanation: "gcd(1, y) is always 1 so index is isolated.", output: false, isOutputStep: true });
          return sb.build();
        }
        const ps: number[] = [];
        for (let f = 2; f * f <= x; f++) {
          if (x % f === 0) {
            ps.push(f);
            if (first.has(f)) { uf.union(i, first.get(f)!); edges.push({ from: first.get(f)!, to: i, weight: String(f) }); }
            else first.set(f, i);
            while (x % f === 0) x = Math.floor(x / f);
          }
        }
        if (x > 1) {
          ps.push(x);
          if (first.has(x)) { uf.union(i, first.get(x)!); edges.push({ from: first.get(x)!, to: i, weight: String(x) }); }
          else first.set(x, i);
        }
        sb.add({
          operation: `Factor nums[${i}]=${nums[i]}`,
          javaLines: [11, 13, 18],
          pythonLines: [13, 15, 20],
          variables: { i, val: nums[i], primes: ps },
          dataStructures: { graph: { nodes: nums.map((v, idx) => ({ id: idx, label: String(v) })), edges: [...edges] }, graphTitle: "Prime Factor Links", map: Object.fromEntries(first.entries()), mapTitle: "prime → idx" },
          highlights: [{ target: "node", key: i, color: "blue" }],
          explanation: `Prime factors of ${nums[i]}: [${ps.join(", ")}].`,
          isIterationBoundary: true,
          dryRun: { i, val: nums[i], primes: ps.join(",") },
        });
      }
      const root = uf.find(0);
      const ans = nums.every((_, i) => uf.find(i) === root);
      sb.add({ operation: `Return ${ans}`, javaLines: [24, 25], pythonLines: [22], variables: { result: ans }, dataStructures: { graph: { nodes: nums.map((v, idx) => ({ id: idx, label: String(v) })), edges }, graphTitle: ans ? "Single component" : "Disconnected" }, explanation: ans ? "All indices belong to one GCD component." : "Multiple disjoint components exist.", output: ans, isOutputStep: true });
      return sb.build();
    },
  }),
];
