import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { uniquePaths } from "@/engine/lessons/matrix";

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
  inputFields: [{ key: "grid", label: "obstacleGrid (JSON 2D)", type: "json-matrix", placeholder: "[[0,0,0],[0,1,0],[0,0,0]]" }],
  validateInput: (input) => validateLesson(63, input),
  examples: [
    { name: "Center Rock (2)", inputLabel: "3×3 center blocked", input: { grid: [[0, 0, 0], [0, 1, 0], [0, 0, 0]] }, expectedOutput: 2 },
    { name: "Start Blocked (0)", inputLabel: "[[1,0]]", input: { grid: [[1, 0]] }, expectedOutput: 0 },
  ],
  approaches: [
    lessonApproach(63, uniquePaths, {
      id: "grid-paths-dp",
      name: "2D Path DP",
      isOptimal: true,
      timeComplexity: "O(m · n)",
      spaceComplexity: "O(m · n)",
      intuition: ["Zero out obstacles, sum incoming paths on open cells."],
      steps: ["Reject if start is blocked.", "Set dp[0][0] = 1.", "Propagate top + left counts."],
    }),
  ],
};
