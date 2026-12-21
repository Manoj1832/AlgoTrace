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
        const dp = Array.from({ length: m }, () => Array(n).fill(0));
        const sb = new StepBuilder();

        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            let dir = "start";
            if (r === 0 && c === 0) dp[r][c] = grid[0][0];
            else if (r === 0) { dp[r][c] = dp[0][c - 1] + grid[0][c]; dir = "→"; }
            else if (c === 0) { dp[r][c] = dp[r - 1][0] + grid[r][0]; dir = "↓"; }
            else {
              const fromTop = dp[r - 1][c];
              const fromLeft = dp[r][c - 1];
              dp[r][c] = Math.min(fromTop, fromLeft) + grid[r][c];
              dir = fromTop <= fromLeft ? "↓" : "→";
            }
            sb.add({
              operation: `dp[${r}][${c}] = ${dp[r][c]} (${dir})`,
              javaLines: [r === 0 && c === 0 ? 7 : r === 0 ? 8 : c === 0 ? 9 : 10],
              pythonLines: [r === 0 && c === 0 ? 7 : r === 0 ? 8 : c === 0 ? 9 : 10],
              variables: { r, c, cost: grid[r][c], val: dp[r][c], dir },
              dataStructures: { grid: dp.map((row) => [...row]), gridTitle: "Cumulative DP Sum" },
              highlights: [{ target: "cell", key: `${r},${c}`, color: "blue", label: dir }],
              explanation: `dp[${r}][${c}] = ${dp[r][c]} (entered ${dir}, cost ${grid[r][c]}).`,
              isIterationBoundary: true,
              dryRun: { cell: `(${r},${c})`, from: dir, dp: dp[r][c] },
            });
          }
        }

        const ans = dp[m - 1][n - 1];
        sb.add({
          operation: `Return ${ans}`,
          javaLines: [13],
          pythonLines: [11],
          variables: { result: ans },
          dataStructures: { grid: dp, gridTitle: "Final DP Matrix" },
          highlights: [{ target: "cell", key: `${m - 1},${n - 1}`, color: "green", label: String(ans) }],
          explanation: `Minimum path sum to (${m - 1}, ${n - 1}) is ${ans}.`,
          output: ans,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
