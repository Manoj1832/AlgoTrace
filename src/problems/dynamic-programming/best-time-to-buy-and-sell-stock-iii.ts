import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int maxProfit(int[] prices) {
        int b1 = Integer.MIN_VALUE, s1 = 0, b2 = Integer.MIN_VALUE, s2 = 0;
        for (int p : prices) {
            b1 = Math.max(b1, -p);
            s1 = Math.max(s1, b1 + p);
            b2 = Math.max(b2, s1 - p);
            s2 = Math.max(s2, b2 + p);
        }
        return s2;
    }
}`;

const PYTHON = `class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        b1 = b2 = float("-inf")
        s1 = s2 = 0
        for p in prices:
            b1 = max(b1, -p); s1 = max(s1, b1 + p)
            b2 = max(b2, s1 - p); s2 = max(s2, b2 + p)
        return s2`;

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
  validateInput: (input) => (Array.isArray(input.prices) && input.prices.length > 0 ? null : "Provide prices."),
  examples: [
    { name: "Max 6", inputLabel: "[3,3,5,0,0,3,1,4]", input: { prices: [3, 3, 5, 0, 0, 3, 1, 4] }, expectedOutput: 6 },
    { name: "Falling (0)", inputLabel: "[7,6,4,3,1]", input: { prices: [7, 6, 4, 3, 1] }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "4-state-dp",
      name: "4-State Rolling DP",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Maintain best balances after buy1, sell1, buy2, sell2."],
      steps: ["Init b1=b2=-∞, s1=s2=0.", "Update b1, s1, b2, s2 for each price.", "Return s2."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["day", "p", "b1", "s1", "b2", "s2"],
      simulate: (input) => {
        const prices = (Array.isArray(input.prices) ? input.prices : [3, 3, 5, 0, 0, 3, 1, 4]).map(Number);
        let b1 = -Infinity, s1 = 0, b2 = -Infinity, s2 = 0;
        const sb = new StepBuilder();

        for (let i = 0; i < prices.length; i++) {
          const p = prices[i];
          const prevB1 = b1, prevS1 = s1, prevB2 = b2, prevS2 = s2;
          b1 = Math.max(prevB1, -p);
          s1 = Math.max(prevS1, b1 + p);
          b2 = Math.max(prevB2, s1 - p);
          s2 = Math.max(prevS2, b2 + p);
          sb.add({
            operation: `Day ${i}: p=${p} → s2=${s2}`,
            javaLines: [5, 6, 7, 8],
            pythonLines: [6, 7],
            variables: { i, p, b1, s1, b2, s2 },
            pointers: { i },
            dataStructures: {
              array: prices,
              arrayLabel: "prices",
              dpChoices: [
                { label: "Buy 1", value: String(b1), status: b1 !== prevB1 ? "chosen" : "skipped" },
                { label: "Sell 1", value: String(s1), status: s1 !== prevS1 ? "chosen" : "skipped" },
                { label: "Buy 2", value: String(b2), status: b2 !== prevB2 ? "chosen" : "skipped" },
                { label: "Sell 2", value: String(s2), status: s2 !== prevS2 ? "chosen" : "skipped" },
              ],
            },
            highlights: [{ target: "array", key: i, color: "blue", label: String(p) }],
            explanation: `Price ${p}: b1=${b1}, s1=${s1}, b2=${b2}, s2=${s2}.`,
            isIterationBoundary: true,
            dryRun: { day: i, p, b1, s1, b2, s2 },
          });
        }

        sb.add({
          operation: `Return ${s2}`,
          javaLines: [10],
          pythonLines: [8],
          variables: { result: s2 },
          dataStructures: { array: prices, arrayLabel: "prices" },
          explanation: `Maximum profit with at most 2 transactions: ${s2}.`,
          output: s2,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
