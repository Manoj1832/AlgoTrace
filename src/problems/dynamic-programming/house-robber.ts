import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { robber } from "@/engine/lessons/linear";

export const houseRobberProblem: ProblemDefinition = {
  id: 198,
  slug: "house-robber",
  title: "House Robber",
  difficulty: "Medium",
  category: "1d-dp",
  pattern: "Take / Skip Rolling DP",
  visualizer: "dp",
  leetcodeUrl: "https://leetcode.com/problems/house-robber/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/house-robber/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0198.House%20Robber" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/198/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/house-robber" },
  ],
  explanation: {
    problem:
      "You are given an array representing cash in each house along a street. Adjacent houses cannot both be robbed. Return the maximum total you can collect.",
    intuition: [
      "At house i, choose the better option: skip it (prev1) or rob it (prev2 + nums[i]).",
      "You only need the best totals from the previous two houses.",
      "Track prev2 and prev1 in O(1) extra space.",
    ],
    whyItWorks:
      "Every valid selection up to house i either excludes house i (reusing best up to i-1) or includes house i (forcing exclusion of i-1 and reusing best up to i-2).",
    commonMistake: [
      "Assuming greedy even-vs-odd indexing works — it fails on [2, 1, 1, 2] where optimal is 2 + 2 = 4.",
    ],
    edgeCases: [
      "Single house → return nums[0]",
      "[2, 1, 1, 2] → skip both middle houses, return 4",
    ],
    followUps: [
      {
        question: "What if the houses are arranged in a circle?",
        answer: "Take max(rob(0..n-2), rob(1..n-1)) since the first and last cannot both be robbed (LeetCode 213).",
      },
    ],
    hints: [
      "If you rob house i, which previous house is blocked?",
      "Write the recurrence: dp[i] = max(dp[i-1], dp[i-2] + nums[i]).",
    ],
  },
  inputFields: [
    { key: "nums", label: "houses (comma-separated values)", type: "number-array", placeholder: "2, 7, 9, 3, 1" },
  ],
  validateInput: (input) => validateLesson(198, input),
  examples: [
    { name: "Normal Case", inputLabel: "[2, 7, 9, 3, 1]", input: { nums: [2, 7, 9, 3, 1] }, expectedOutput: 12 },
    { name: "Skip Two", inputLabel: "[2, 1, 1, 2]", input: { nums: [2, 1, 1, 2] }, expectedOutput: 4 },
    { name: "Single House", inputLabel: "[5]", input: { nums: [5] }, expectedOutput: 5 },
  ],
  approaches: [
    lessonApproach(198, robber, {
      id: "rolling-dp",
      name: "Rolling 1D DP",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Keep prev2 = best up to i-2 and prev1 = best up to i-1.",
        "For each house x, cur = max(prev1, prev2 + x).",
      ],
      steps: [
        "Initialize prev2 = 0, prev1 = 0.",
        "For each house value x, compare skip (prev1) vs rob (prev2 + x).",
        "Shift prev2 = prev1, prev1 = cur.",
        "Return prev1.",
      ],
    }),
  ],
};
