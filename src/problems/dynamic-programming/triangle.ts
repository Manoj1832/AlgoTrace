import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { triangle } from "@/engine/lessons/matrix";

export const triangleProblem: ProblemDefinition = {
  id: 120,
  slug: "triangle",
  title: "Triangle",
  difficulty: "Medium",
  category: "multidimensional-dp",
  pattern: "Bottom-Up 1D DP",
  visualizer: "dp",
  leetcodeUrl: "https://leetcode.com/problems/triangle/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/triangle/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0120.Triangle" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/120/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/triangle" },
  ],
  explanation: {
    problem: "Find the minimum path sum from top to bottom of a triangle; each step moves to index i or i + 1 on the row below.",
    intuition: ["Work bottom-up starting from the last row.", "Each cell adds the smaller of its two children below: min(dp[c], dp[c + 1]).", "The answer bubbles up cleanly to dp[0]."],
    whyItWorks: "Rolling a 1D array bottom-up collapses the triangle into O(n) extra space with zero boundary checks.",
    commonMistake: ["Going top-down requires scanning the entire bottom row for the final minimum."],
    edgeCases: ["Single row triangle [[ -10 ]] → -10"],
    followUps: [{ question: "Space complexity?", answer: "O(n) extra space." }],
    hints: ["Fold rows from bottom to top using min(dp[c], dp[c + 1])."],
  },
  inputFields: [{ key: "triangle", label: "triangle (JSON 2D)", type: "json-matrix", placeholder: "[[2],[3,4],[6,5,7],[4,1,8,3]]" }],
  validateInput: (input) => validateLesson(120, input),
  examples: [
    { name: "Min = 11", inputLabel: "4-row triangle", input: { triangle: [[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]] }, expectedOutput: 11 },
    { name: "Single", inputLabel: "[[-10]]", input: { triangle: [[-10]] }, expectedOutput: -10 },
  ],
  approaches: [
    lessonApproach(120, triangle, {
      id: "bottom-up-dp",
      name: "Bottom-Up 1D DP",
      isOptimal: true,
      timeComplexity: "O(n²)",
      spaceComplexity: "O(n)",
      intuition: ["Fold each row into dp[c] = val + min(dp[c], dp[c+1])."],
      steps: ["Seed dp with bottom row.", "Walk rows upward.", "Return dp[0]."],
    }),
  ],
};
