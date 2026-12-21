import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { stairs } from "@/engine/lessons/linear";

export const climbingStairsProblem: ProblemDefinition = {
  id: 70,
  slug: "climbing-stairs",
  title: "Climbing Stairs",
  difficulty: "Easy",
  category: "1d-dp",
  pattern: "Fibonacci 1D DP",
  visualizer: "dp",
  leetcodeUrl: "https://leetcode.com/problems/climbing-stairs/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/climbing-stairs/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0070.Climbing%20Stairs" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/70/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/climbing-stairs" },
  ],
  explanation: {
    problem:
      "You are climbing a staircase of n steps. Each time you can climb either 1 or 2 steps. Return how many distinct ways you can reach the top.",
    intuition: [
      "To arrive at step i, your last move came from either step i - 1 (1 step) or step i - 2 (2 steps).",
      "So total ways to reach i is dp[i - 1] + dp[i - 2].",
      "Base cases: 1 way to reach step 1, 2 ways to reach step 2.",
    ],
    whyItWorks:
      "The two sets of paths (ending with a 1-step vs ending with a 2-step) are disjoint and cover every possible valid sequence to step i.",
    commonMistake: [
      "Using naive recursion without memoization causes O(2ⁿ) redundant calls.",
      "Off-by-one error on array length (need n + 1 so index n is valid).",
    ],
    edgeCases: [
      "n = 1 → return 1",
      "n = 2 → return 2",
      "Larger n follows Fibonacci numbers shifted by 1",
    ],
    followUps: [
      {
        question: "How do you optimize space from O(n) to O(1)?",
        answer: "Only keep the last two values (prev2, prev1) instead of the whole dp array.",
      },
      {
        question: "What if you could take 1, 2, or 3 steps at a time?",
        answer: "Use dp[i] = dp[i - 1] + dp[i - 2] + dp[i - 3] with base cases for 1, 2, 3.",
      },
    ],
    hints: [
      "What are the only two steps from which you can reach step i in one move?",
      "Write out answers for n = 1, 2, 3, 4, 5 and notice the pattern.",
    ],
  },
  inputFields: [
    { key: "n", label: "n (number of stairs, 0–45)", type: "number", placeholder: "5" },
  ],
  validateInput: (input) => validateLesson(70, input),
  examples: [
    { name: "n = 5", inputLabel: "n = 5", input: { n: 5 }, expectedOutput: 8 },
    { name: "n = 2", inputLabel: "n = 2", input: { n: 2 }, expectedOutput: 2 },
    { name: "n = 1", inputLabel: "n = 1", input: { n: 1 }, expectedOutput: 1 },
  ],
  approaches: [
    lessonApproach(70, stairs, {
      id: "dp-table",
      name: "1D DP Table",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Ways to reach i come from i−1 or i−2."],
      steps: ["Set dp[0] to 1 and dp[1] to 1 when it exists.", "Fill stairs 2 through n.", "Return dp[n]."],
    }),
  ],
};
