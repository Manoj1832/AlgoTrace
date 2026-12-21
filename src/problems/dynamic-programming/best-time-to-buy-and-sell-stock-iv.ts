import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { stockIV } from "@/engine/lessons/stocks";

export const stockIVProblem: ProblemDefinition = {
  id: 188,
  slug: "best-time-to-buy-and-sell-stock-iv",
  title: "Best Time to Buy and Sell Stock IV",
  difficulty: "Hard",
  category: "multidimensional-dp",
  pattern: "k-Transaction State DP",
  visualizer: "dp",
  leetcodeUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iv/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iv/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0188.Best%20Time%20to%20Buy%20and%20Sell%20Stock%20IV" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/188/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/best-time-to-buy-and-sell-stock-iv" },
  ],
  explanation: {
    problem: "Find the maximum profit completing at most k stock transactions.",
    intuition: ["If k >= n / 2, sum every upward day-over-day gain greedily (unlimited trades).", "Otherwise maintain buy[1..k] and sell[1..k] arrays.", "Update buy[t] = max(buy[t], sell[t-1] - p) and sell[t] = max(sell[t], buy[t] + p)."],
    whyItWorks: "Each transaction slot t tracks the best balance after at most t completed buy/sell cycles.",
    commonMistake: ["Allocating an O(n·k) DP table when k is huge causes memory limit exceeded."],
    edgeCases: ["k >= n/2 triggers O(n) greedy shortcut"],
    followUps: [{ question: "Time and space?", answer: "O(n · k) time, O(k) space." }],
    hints: ["Generalize Stock III to arrays buy[1..k] and sell[1..k]."],
  },
  inputFields: [
    { key: "k", label: "k", type: "number", placeholder: "2" },
    { key: "prices", label: "prices", type: "number-array", placeholder: "3, 2, 6, 5, 0, 3" },
  ],
  validateInput: (input) => validateLesson(188, input),
  examples: [
    { name: "k=2 (7)", inputLabel: "k=2, [3,2,6,5,0,3]", input: { k: 2, prices: [3, 2, 6, 5, 0, 3] }, expectedOutput: 7 },
    { name: "k=2 (2)", inputLabel: "k=2, [2,4,1]", input: { k: 2, prices: [2, 4, 1] }, expectedOutput: 2 },
  ],
  approaches: [
    lessonApproach(188, stockIV, {
      id: "k-state-dp",
      name: "k-Transaction DP",
      isOptimal: true,
      timeComplexity: "O(n · k)",
      spaceComplexity: "O(k)",
      intuition: ["Use unlimited shortcut if k >= n/2, else roll buy[t]/sell[t]."],
      steps: ["Check k >= n/2 greedy shortcut.", "Init buy[] = -∞, sell[] = 0.", "Update t = 1..k for every price."],
    }),
  ],
};
