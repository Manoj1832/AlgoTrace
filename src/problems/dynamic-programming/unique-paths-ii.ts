import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int uniquePathsWithObstacles(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        int[][] dp = new int[m][n];
        if (grid[0][0] == 1) return 0;
        dp[0][0] = 1;
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (grid[r][c] == 1) { dp[r][c] = 0; continue; }
                if (r > 0) dp[r][c] += dp[r - 1][c];
                if (c > 0) dp[r][c] += dp[r][c - 1];
            }
        }
        return dp[m - 1][n - 1];
    }
}`;

const PYTHON = `class Solution:
    def uniquePathsWithObstacles(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])
        if grid[0][0] == 1: return 0
        dp = [[0] * n for _ in range(m)]
        dp[0][0] = 1
        for r in range(m):
            for c in range(n):
                if grid[r][c] == 1: dp[r][c] = 0; continue
                if r > 0: dp[r][c] += dp[r - 1][c]
                if c > 0: dp[r][c] += dp[r][c - 1]
        return dp[m - 1][n - 1]`;

export const uniquePathsIIProblem: ProblemDefinition = {
  id: 63,
  slug: "unique-paths-ii",
  title: "Unique Paths II",
  difficulty: "Medium",
  category: "multidimensional-dp",
  pattern: "2D Grid Path Count DP",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/unique-paths-ii/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/unique-paths-ii/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0063.Unique%20Paths%20II" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/63/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/unique-paths-ii" },
  ],
  explanation: {
    problem: "Count unique paths from top-left to bottom-right moving only right or down while avoiding obstacles (1s).",
    intuition: ["Blocked cells have 0 paths through them.", "Open cells sum paths from top and left: dp[r][c] = dp[r-1][c] + dp[r][c-1].", "Return 0 immediately if the start cell is blocked."],
    whyItWorks: "Paths arriving from top and left are disjoint, so their counts add directly.",
    commonMistake: ["Not checking grid[0][0] == 1 before setting dp[0][0] = 1."],
    edgeCases: ["Blocked start or end cell → 0"],
    followUps: [{ question: "Optimize space?", answer: "Keep a single rolling 1D array of length n." }],
    hints: ["Set dp[r][c] = 0 on obstacles; otherwise sum top + left."],
  },
  inputFields: [{ key: "grid", label: "obstacleGrid (JSON 2D)", type: "string", placeholder: "[[0,0,0],[0,1,0],[0,0,0]]" }],
  validateInput: (input) => (Array.isArray(input.grid) && input.grid.length > 0 ? null : "Provide a valid obstacle grid."),
  examples: [
    { name: "Center Rock (2)", inputLabel: "3×3 center blocked", input: { grid: [[0, 0, 0], [0, 1, 0], [0, 0, 0]] }, expectedOutput: 2 },
    { name: "Start Blocked (0)", inputLabel: "[[1,0]]", input: { grid: [[1, 0]] }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "grid-paths-dp",
      name: "2D Path DP",
      isOptimal: true,
      timeComplexity: "O(m · n)",
      spaceComplexity: "O(m · n)",
      intuition: ["Zero out obstacles, sum incoming paths on open cells."],
      steps: ["Reject if start is blocked.", "Set dp[0][0] = 1.", "Propagate top + left counts."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["cell", "rock?", "paths"],
      simulate: (input) => {
        const grid = (Array.isArray(input.grid) ? input.grid : [[0, 0, 0], [0, 1, 0], [0, 0, 0]]) as number[][];
        const m = grid.length, n = grid[0].length;
        const sb = new StepBuilder();
        if (grid[0][0] === 1) {
          sb.add({ operation: "Start blocked → 0", javaLines: [5], pythonLines: [4], variables: { result: 0 }, dataStructures: { grid, gridTitle: "Blocked Start" }, highlights: [{ target: "cell", key: "0,0", color: "red", label: "X" }], explanation: "Start cell is an obstacle — return 0.", output: 0, isOutputStep: true });
          return sb.build();
        }
        const dp: (number | string)[][] = Array.from({ length: m }, () => Array(n).fill("·"));
        dp[0][0] = 1;

        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            const rock = grid[r][c] === 1;
            const arrows: { from: [number, number]; to: [number, number]; color: "blue" | "red"; label: string; dashed?: boolean }[] = [];
            const dpChoices: { label: string; value: string; status: "chosen" | "skipped" | "blocked" | "added"; detail?: string }[] = [];
            const highlights: { target: string; key: string; color: "blue" | "red" | "yellow"; label?: string }[] = [
              { target: "inputCell", key: `${r},${c}`, color: rock ? "red" : "blue", label: rock ? "rock" : "open" },
            ];
            let sum = 0;
            if (rock) {
              dp[r][c] = 0;
              dpChoices.push({ label: "Obstacle", value: "0", status: "blocked", detail: "grid==1, skip cell" });
            } else if (r === 0 && c === 0) {
              sum = 1;
              dp[r][c] = 1;
              dpChoices.push({ label: "Start", value: "1", status: "chosen", detail: "base case" });
            } else {
              if (r > 0) {
                const top = Number(dp[r - 1][c]);
                sum += top;
                arrows.push({ from: [r - 1, c], to: [r, c], color: top > 0 ? "blue" : "red", label: `+${top}`, dashed: top === 0 });
                highlights.push({ target: "cell", key: `${r - 1},${c}`, color: top > 0 ? "yellow" : "red" });
                dpChoices.push({ label: "From Top ↓", value: `+${top}`, status: top > 0 ? "added" : "skipped", detail: top === 0 ? "0 paths" : "add" });
              } else {
                dpChoices.push({ label: "From Top ↓", value: "0", status: "blocked", detail: "row 0" });
              }
              if (c > 0) {
                const left = Number(dp[r][c - 1]);
                sum += left;
                arrows.push({ from: [r, c - 1], to: [r, c], color: left > 0 ? "blue" : "red", label: `+${left}`, dashed: left === 0 });
                highlights.push({ target: "cell", key: `${r},${c - 1}`, color: left > 0 ? "yellow" : "red" });
                dpChoices.push({ label: "From Left →", value: `+${left}`, status: left > 0 ? "added" : "skipped", detail: left === 0 ? "0 paths" : "add" });
              } else {
                dpChoices.push({ label: "From Left →", value: "0", status: "blocked", detail: "col 0" });
              }
              dp[r][c] = sum;
            }
            highlights.push({ target: "cell", key: `${r},${c}`, color: rock ? "red" : "blue", label: rock ? "X" : String(dp[r][c]) });

            sb.add({
              operation: rock ? `Blocked (${r},${c})` : `dp[${r}][${c}] = ${dp[r][c]}`,
              javaLines: rock ? [9] : [10, 11],
              pythonLines: rock ? [9] : [10, 11],
              variables: { r, c, paths: dp[r][c] },
              pointers: { r, c },
              dataStructures: {
                inputGrid: grid.map((row) => row.map((v) => (v === 1 ? "X" : 0))),
                inputGridTitle: "Obstacle Grid (X=rock)",
                grid: dp.map((row) => [...row]),
                gridTitle: "Path Counts DP",
                arrows,
                formula: rock ? "blocked → 0" : `top + left = ${dp[r][c]}`,
                dpChoices,
              },
              highlights,
              explanation: rock ? `Obstacle at (${r},${c}) — set dp=0 and skip incoming paths.` : `Sum valid incoming paths → ${dp[r][c]}.`,
              isIterationBoundary: true,
              dryRun: { cell: `(${r},${c})`, "rock?": rock ? "X" : "no", paths: Number(dp[r][c]) },
            });
          }
        }

        const ans = Number(dp[m - 1][n - 1]);
        sb.add({
          operation: `Return ${ans}`,
          javaLines: [14],
          pythonLines: [12],
          variables: { result: ans },
          dataStructures: {
            inputGrid: grid.map((row) => row.map((v) => (v === 1 ? "X" : 0))),
            inputGridTitle: "Obstacle Grid",
            grid: dp.map((row) => [...row]),
            gridTitle: "Final Path Counts",
          },
          highlights: [
            { target: "inputCell", key: `${m - 1},${n - 1}`, color: "green" },
            { target: "cell", key: `${m - 1},${n - 1}`, color: "green", label: String(ans) },
          ],
          explanation: `Total unique paths avoiding obstacles: ${ans}.`,
          output: ans,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
