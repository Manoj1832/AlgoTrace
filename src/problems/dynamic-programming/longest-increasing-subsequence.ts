import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { lis } from "@/engine/lessons/linear";

export const lisProblem: ProblemDefinition = {
  id: 300,
  slug: "longest-increasing-subsequence",
  title: "Longest Increasing Subsequence",
  difficulty: "Medium",
  category: "1d-dp",
  pattern: "Predecessor 1D DP",
  visualizer: "dp",
  leetcodeUrl: "https://leetcode.com/problems/longest-increasing-subsequence/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/longest-increasing-subsequence/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0300-0399/0300.Longest%20Increasing%20Subsequence" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/300/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/longest-increasing-subsequence" },
  ],
  explanation: {
    problem: "Return the length of the longest strictly increasing subsequence in nums.",
    intuition: ["dp[i] = length of the longest strictly increasing subsequence ending at i.", "Initialize every dp[i] = 1 (element itself).", "For every j < i with nums[j] < nums[i], extend: dp[i] = max(dp[i], dp[j] + 1)."],
    whyItWorks: "Any strictly increasing subsequence ending at i must follow some smaller element at j < i.",
    commonMistake: ["Using <= instead of < allows equal elements to extend a strictly increasing subsequence."],
    edgeCases: ["Strictly decreasing → 1", "All equal → 1"],
    followUps: [{ question: "Optimize to O(n log n)?", answer: "Maintain a sorted tails list and binary search replacement positions (patience sorting)." }],
    hints: ["dp[i] = 1 + max(dp[j]) for all j < i with nums[j] < nums[i]."],
  },
  inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "10, 9, 2, 5, 3, 7, 101, 18" }],
  validateInput: (input) => validateLesson(300, input),
  examples: [
    { name: "Standard", inputLabel: "[10,9,2,5,3,7,101,18]", input: { nums: [10, 9, 2, 5, 3, 7, 101, 18] }, expectedOutput: 4 },
    { name: "All Equal", inputLabel: "[7,7,7,7]", input: { nums: [7, 7, 7, 7] }, expectedOutput: 1 },
  ],
  approaches: [
    lessonApproach(300, lis, {
      id: "lis-dp",
      name: "1D DP O(n²)",
      isOptimal: true,
      timeComplexity: "O(n²)",
      spaceComplexity: "O(n)",
      intuition: ["For each i, extend the best strictly smaller predecessor j."],
      steps: ["Fill dp with 1.", "For i=1..n-1, check all j < i where nums[j] < nums[i].", "Return max(dp)."],
    }),
  ],
};
