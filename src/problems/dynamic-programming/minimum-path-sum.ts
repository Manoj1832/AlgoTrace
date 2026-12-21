import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int minPathSum(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        int[][] dp = new int[m][n];
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (r == 0 && c == 0) dp[r][c] = grid[0][0];
                else if (r == 0) dp[r][c] = dp[0][c - 1] + grid[0][c];
                else if (c == 0) dp[r][c] = dp[r - 1][0] + grid[r][0];
                else dp[r][c] = Math.min(dp[r - 1][c], dp[r][c - 1]) + grid[r][c];
            }
        }
        return dp[m - 1][n - 1];
    }
}`;

const PYTHON = `class Solution:
    def minPathSum(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])
        dp = [[0] * n for _ in range(m)]
        for r in range(m):
            for c in range(n):
                if r == 0 and c == 0: dp[r][c] = grid[0][0]
                elif r == 0: dp[r][c] = dp[0][c - 1] + grid[0][c]
                elif c == 0: dp[r][c] = dp[r - 1][0] + grid[r][0]
                else: dp[r][c] = min(dp[r - 1][c], dp[r][c - 1]) + grid[r][c]
        return dp[m - 1][n - 1]`;

export const minPathSumProblem: ProblemDefinition = {
  id: 64,
  slug: "minimum-path-sum",
  title: "Minimum Path Sum",
  difficulty: "Medium",
  category: "multidimensional-dp",
  pattern: "2D Grid Min-Cost DP",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/minimum-path-sum/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/minimum-path-sum/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0064.Minimum%20Path%20Sum" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/64/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/minimum-path-sum" },
  ],
  explanation: {
    problem: "Find a path from top-left to bottom-right moving only right or down that minimizes the sum of cell values.",
    intuition: ["Each cell (r, c) can only be entered from above (r-1, c) or left (r, c-1).", "dp[r][c] = grid[r][c] + min(dp[r-1][c], dp[r][c-1]).", "First row and column accumulate prefix sums along the edges."],
    whyItWorks: "Non-negative moves strictly down/right form a DAG with optimal substructure.",
    commonMistake: ["Overwriting input cells carelessly makes debugging harder; keeping dp[] separates cost from cumulative total."],
    edgeCases: ["1×1 grid → grid[0][0]"],
    followUps: [{ question: "Optimize space to O(n)?", answer: "Keep only one rolling 1D row array." }],
    hints: ["dp[r][c] = grid[r][c] + min(from top, from left)."],
  },
  inputFields: [{ key: "grid", label: "grid (JSON 2D)", type: "string", placeholder: "[[1,3,1],[1,5,1],[4,2,1]]" }],
  validateInput: (input) => (Array.isArray(input.grid) && input.grid.length > 0 ? null : "Provide a non-empty grid."),
  examples: [
    { name: "3×3 (7)", inputLabel: "[[1,3,1],[1,5,1],[4,2,1]]", input: { grid: [[1, 3, 1], [1, 5, 1], [4, 2, 1]] }, expectedOutput: 7 },
    { name: "2×3 (12)", inputLabel: "[[1,2,3],[4,5,6]]", input: { grid: [[1, 2, 3], [4, 5, 6]] }, expectedOutput: 12 },
  ],
  approaches: [
    {
      id: "grid-dp",
      name: "2D Cost DP",
      isOptimal: true,
      timeComplexity: "O(m · n)",
      spaceComplexity: "O(m · n)",
      intuition: ["Pick min(top, left) + current cell cost."],
      steps: ["Seed dp[0][0] = grid[0][0].", "Fill first row and column prefix sums.", "Fill interior cells with min(top, left) + grid[r][c]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["cell", "from", "dp"],
      simulate: (input) => {
        const grid = (Array.isArray(input.grid) ? input.grid : [[1, 3, 1], [1, 5, 1], [4, 2, 1]]) as number[][];
        const m = grid.length, n = grid[0].length;
        const dp: (number | string)[][] = Array.from({ length: m }, () => Array(n).fill("·"));
        const sb = new StepBuilder();

        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            const arrows: { from: [number, number]; to: [number, number]; color: "green" | "yellow"; label: string; dashed?: boolean }[] = [];
            const dpChoices: { label: string; value: string; status: "chosen" | "skipped" | "blocked" | "added"; detail?: string }[] = [];
            const highlights: { target: string; key: string; color: "blue" | "green" | "yellow"; label?: string }[] = [
              { target: "inputCell", key: `${r},${c}`, color: "blue", label: `+${grid[r][c]}` },
            ];
            let dir = "start";
            let formula = `dp[0][0] = ${grid[0][0]}`;

            if (r === 0 && c === 0) {
              dp[r][c] = grid[0][0];
              dpChoices.push({ label: "Start", value: String(grid[0][0]), status: "chosen", detail: "seed cell" });
            } else if (r === 0) {
              const left = Number(dp[0][c - 1]);
              dp[r][c] = left + grid[0][c];
              dir = "→";
              formula = `${left} + ${grid[0][c]} = ${dp[r][c]}`;
              arrows.push({ from: [0, c - 1], to: [0, c], color: "green", label: `+${grid[0][c]}` });
              highlights.push({ target: "cell", key: `0,${c - 1}`, color: "green" });
              dpChoices.push({ label: "Top ↑", value: "—", status: "blocked", detail: "row 0" });
              dpChoices.push({ label: "Left ←", value: `${left}+${grid[0][c]}=${dp[r][c]}`, status: "chosen" });
            } else if (c === 0) {
              const top = Number(dp[r - 1][0]);
              dp[r][c] = top + grid[r][0];
              dir = "↓";
              formula = `${top} + ${grid[r][0]} = ${dp[r][c]}`;
              arrows.push({ from: [r - 1, 0], to: [r, 0], color: "green", label: `+${grid[r][0]}` });
              highlights.push({ target: "cell", key: `${r - 1},0`, color: "green" });
              dpChoices.push({ label: "Top ↑", value: `${top}+${grid[r][0]}=${dp[r][c]}`, status: "chosen" });
              dpChoices.push({ label: "Left ←", value: "—", status: "blocked", detail: "col 0" });
            } else {
              const fromTop = Number(dp[r - 1][c]);
              const fromLeft = Number(dp[r][c - 1]);
              const pickTop = fromTop <= fromLeft;
              dp[r][c] = (pickTop ? fromTop : fromLeft) + grid[r][c];
              dir = pickTop ? "↓" : "→";
              formula = `min(${fromTop},${fromLeft}) + ${grid[r][c]} = ${dp[r][c]}`;
              arrows.push({ from: [r - 1, c], to: [r, c], color: pickTop ? "green" : "yellow", label: pickTop ? `+${grid[r][c]}` : "skip", dashed: !pickTop });
              arrows.push({ from: [r, c - 1], to: [r, c], color: pickTop ? "yellow" : "green", label: pickTop ? "skip" : `+${grid[r][c]}`, dashed: pickTop });
              highlights.push({ target: "cell", key: `${r - 1},${c}`, color: pickTop ? "green" : "yellow" });
              highlights.push({ target: "cell", key: `${r},${c - 1}`, color: pickTop ? "yellow" : "green" });
              dpChoices.push({ label: "From Top ↓", value: `${fromTop}+${grid[r][c]}=${fromTop + grid[r][c]}`, status: pickTop ? "chosen" : "skipped", detail: pickTop ? `${fromTop} ≤ ${fromLeft}` : `${fromTop} > ${fromLeft}` });
              dpChoices.push({ label: "From Left →", value: `${fromLeft}+${grid[r][c]}=${fromLeft + grid[r][c]}`, status: pickTop ? "skipped" : "chosen", detail: pickTop ? `${fromLeft} > ${fromTop}` : `${fromLeft} < ${fromTop}` });
            }
            highlights.push({ target: "cell", key: `${r},${c}`, color: "blue", label: dir });

            sb.add({
              operation: `dp[${r}][${c}] = ${dp[r][c]} (${dir})`,
              javaLines: [r === 0 && c === 0 ? 7 : r === 0 ? 8 : c === 0 ? 9 : 10],
              pythonLines: [r === 0 && c === 0 ? 7 : r === 0 ? 8 : c === 0 ? 9 : 10],
              variables: { r, c, cost: grid[r][c], val: dp[r][c], dir },
              pointers: { r, c },
              dataStructures: {
                inputGrid: grid.map((row) => [...row]),
                inputGridTitle: "Input Cost Grid",
                grid: dp.map((row) => [...row]),
                gridTitle: "DP Min Sum",
                arrows,
                formula,
                dpChoices,
              },
              highlights,
              explanation: `dp[${r}][${c}] = ${formula} (${dir}).`,
              isIterationBoundary: true,
              dryRun: { cell: `(${r},${c})`, from: dir, dp: Number(dp[r][c]) },
            });
          }
        }

        const ans = Number(dp[m - 1][n - 1]);
        sb.add({
          operation: `Return ${ans}`,
          javaLines: [13],
          pythonLines: [11],
          variables: { result: ans },
          dataStructures: {
            inputGrid: grid.map((row) => [...row]),
            inputGridTitle: "Input Cost Grid",
            grid: dp.map((row) => [...row]),
            gridTitle: "Final DP Matrix",
            formula: `answer = ${ans}`,
          },
          highlights: [
            { target: "inputCell", key: `${m - 1},${n - 1}`, color: "green" },
            { target: "cell", key: `${m - 1},${n - 1}`, color: "green", label: String(ans) },
          ],
          explanation: `Minimum path sum to (${m - 1}, ${n - 1}) is ${ans}.`,
          output: ans,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
