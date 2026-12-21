import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { minPath } from "@/engine/lessons/matrix";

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
  inputFields: [{ key: "grid", label: "grid (JSON 2D)", type: "json-matrix", placeholder: "[[1,3,1],[1,5,1],[4,2,1]]" }],
  validateInput: (input) => validateLesson(64, input),
  examples: [
    { name: "3×3 (7)", inputLabel: "[[1,3,1],[1,5,1],[4,2,1]]", input: { grid: [[1, 3, 1], [1, 5, 1], [4, 2, 1]] }, expectedOutput: 7 },
    { name: "2×3 (12)", inputLabel: "[[1,2,3],[4,5,6]]", input: { grid: [[1, 2, 3], [4, 5, 6]] }, expectedOutput: 12 },
  ],
  approaches: [
    lessonApproach(64, minPath, {
      id: "grid-dp",
      name: "2D Cost DP",
      isOptimal: true,
      timeComplexity: "O(m · n)",
      spaceComplexity: "O(m · n)",
      intuition: ["Pick min(top, left) + current cell cost."],
      steps: ["Seed dp[0][0] = grid[0][0].", "Fill first row and column prefix sums.", "Fill interior cells with min(top, left) + grid[r][c]."],
    }),
  ],
};
