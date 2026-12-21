import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { square } from "@/engine/lessons/matrix";

export const maximalSquareProblem: ProblemDefinition = {
  id: 221,
  slug: "maximal-square",
  title: "Maximal Square",
  difficulty: "Medium",
  category: "multidimensional-dp",
  pattern: "2D Side-Length Square DP",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/maximal-square/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/maximal-square/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0221.Maximal%20Square" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/221/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/maximal-square" },
  ],
  explanation: {
    problem: "Find the largest square containing only '1's in a binary matrix and return its AREA (side²).",
    intuition: ["dp[r][c] = side length of the largest all-'1' square ending at bottom-right (r, c).", "If cell is '1': dp[r][c] = 1 + min(top, left, top-left).", "Remember to return maxSide * maxSide (area, not side length)."],
    whyItWorks: "A square of size s ending at (r, c) exists iff all three adjacent smaller squares ending at top, left, and diagonal have size >= s - 1.",
    commonMistake: ["Returning maxSide instead of maxSide * maxSide."],
    edgeCases: ["All '0's → 0"],
    followUps: [{ question: "Optimize space?", answer: "Keep one rolling 1D row and a single prevDiag variable." }],
    hints: ["dp[r][c] = 1 + min(top, left, diagonal). Return maxSide²."],
  },
  inputFields: [{ key: "matrix", label: "matrix (binary JSON)", type: "json-matrix", placeholder: '[["1","0","1","0","0"],["1","0","1","1","1"],["1","1","1","1","1"],["1","0","0","1","0"]]' }],
  validateInput: (input) => validateLesson(221, input),
  examples: [
    {
      name: "Area 4 (2×2)",
      inputLabel: "4×5 matrix",
      input: { matrix: [["1","0","1","0","0"],["1","0","1","1","1"],["1","1","1","1","1"],["1","0","0","1","0"]] },
      expectedOutput: 4,
    },
    { name: "All Zeros (0)", inputLabel: '[["0"]]', input: { matrix: [["0"]] }, expectedOutput: 0 },
  ],
  approaches: [
    lessonApproach(221, square, {
      id: "square-dp",
      name: "2D Square DP",
      isOptimal: true,
      timeComplexity: "O(m · n)",
      spaceComplexity: "O(m · n)",
      intuition: ["Track max square side ending at each cell and return side²."],
      steps: ["Allocate (m+1)×(n+1) dp table.", "On '1', set dp[r][c] = 1 + min(top, left, diag).", "Return maxSide²."],
    }),
  ],
};
