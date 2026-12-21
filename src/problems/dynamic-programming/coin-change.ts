import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { coins } from "@/engine/lessons/linear";

export const coinChangeProblem: ProblemDefinition = {
  id: 322,
  slug: "coin-change",
  title: "Coin Change",
  difficulty: "Medium",
  category: "1d-dp",
  pattern: "Unbounded Knapsack Min DP",
  visualizer: "dp",
  leetcodeUrl: "https://leetcode.com/problems/coin-change/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/coin-change/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0300-0399/0322.Coin%20Change" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/322/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/coin-change" },
  ],
  explanation: {
    problem: "Return the fewest number of coins needed to make up amount, or -1 if impossible.",
    intuition: ["dp[a] = minimum coins to build amount a.", "Base case dp[0] = 0; initialize others to amount + 1 (infinity).", "For each coin c <= a: dp[a] = min(dp[a], dp[a - c] + 1)."],
    whyItWorks: "Every optimal solution for amount a ends with some coin c, leaving an optimal solution for a - c.",
    commonMistake: ["Greedy largest-coin-first fails on coins=[1,3,4], amount=6 (greedy picks 4+1+1=3 instead of 3+3=2)."],
    edgeCases: ["amount = 0 → 0", "Unreachable amount → -1"],
    followUps: [{ question: "Count ways instead of min coins?", answer: "Sum dp[a] += dp[a - c] with outer loop over coins (LeetCode 518)." }],
    hints: ["Build dp[a] bottom-up using dp[a - c] + 1."],
  },
  inputFields: [
    { key: "coins", label: "coins", type: "number-array", placeholder: "1, 2, 5" },
    { key: "amount", label: "amount", type: "number", placeholder: "11" },
  ],
  validateInput: (input) => validateLesson(322, input),
  examples: [
    { name: "Standard", inputLabel: "coins=[1,2,5], amount=11", input: { coins: [1, 2, 5], amount: 11 }, expectedOutput: 3 },
    { name: "Impossible", inputLabel: "coins=[2], amount=3", input: { coins: [2], amount: 3 }, expectedOutput: -1 },
    { name: "Greedy Trap", inputLabel: "coins=[1,3,4], amount=6", input: { coins: [1, 3, 4], amount: 6 }, expectedOutput: 2 },
  ],
  approaches: [
    lessonApproach(322, coins, {
      id: "bottom-up-dp",
      name: "Bottom-Up 1D DP",
      isOptimal: true,
      timeComplexity: "O(amount · len(coins))",
      spaceComplexity: "O(amount)",
      intuition: ["dp[a] = min(dp[a], dp[a - c] + 1)."],
      steps: ["Fill dp with inf, set dp[0] = 0.", "For each amount a=1..amount, try all coins <= a.", "Return dp[amount] or -1."],
    }),
  ],
};
