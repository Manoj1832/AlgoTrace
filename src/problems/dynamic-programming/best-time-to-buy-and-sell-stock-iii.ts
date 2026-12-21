import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { stockIII } from "@/engine/lessons/stocks";

export const stockIIIProblem: ProblemDefinition = {
  id: 123,
  slug: "best-time-to-buy-and-sell-stock-iii",
  title: "Best Time to Buy and Sell Stock III",
  difficulty: "Hard",
  category: "multidimensional-dp",
  pattern: "4-State Rolling Profit DP",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-iii/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0123.Best%20Time%20to%20Buy%20and%20Sell%20Stock%20III" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/123/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/best-time-to-buy-and-sell-stock-iii" },
  ],
  explanation: {
    problem: "Find the maximum profit completing at most two stock transactions (cannot hold two shares at once).",
    intuition: ["Track 4 states: b1 (after 1st buy), s1 (after 1st sell), b2 (after 2nd buy), s2 (after 2nd sell).", "Each price updates all 4 best balances in O(1).", "Return s2 as the best profit with up to 2 trades."],
    whyItWorks: "Chaining s1 - p into b2 naturally enforces buying the second stock only after selling the first.",
    commonMistake: ["Initializing b1/b2 to 0 instead of -∞ forbids negative intermediate balances."],
    edgeCases: ["Decreasing prices → 0 (perform 0 trades)"],
    followUps: [{ question: "At most k transactions?", answer: "Generalize b[0..k-1] and s[0..k-1] (LeetCode 188)." }],
    hints: ["Track best balance after buy1, sell1, buy2, and sell2."],
  },
  inputFields: [{ key: "prices", label: "prices", type: "number-array", placeholder: "3, 3, 5, 0, 0, 3, 1, 4" }],
  validateInput: (input) => validateLesson(123, input),
  examples: [
    { name: "Max 6", inputLabel: "[3,3,5,0,0,3,1,4]", input: { prices: [3, 3, 5, 0, 0, 3, 1, 4] }, expectedOutput: 6 },
    { name: "Falling (0)", inputLabel: "[7,6,4,3,1]", input: { prices: [7, 6, 4, 3, 1] }, expectedOutput: 0 },
  ],
  approaches: [
    lessonApproach(123, stockIII, {
      id: "4-state-dp",
      name: "4-State Rolling DP",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Maintain best balances after buy1, sell1, buy2, sell2."],
      steps: ["Init b1=b2=-∞, s1=s2=0.", "Update b1, s1, b2, s2 for each price.", "Return s2."],
    }),
  ],
};
