import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int maxProfit(int[] prices) {
        int profit = 0;
        for (int i = 1; i < prices.length; i++) {
            if (prices[i] > prices[i - 1]) {
                profit += prices[i] - prices[i - 1];
            }
        }
        return profit;
    }
}`;

const PYTHON = `class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        profit = 0
        for i in range(1, len(prices)):
            if prices[i] > prices[i - 1]:
                profit += prices[i] - prices[i - 1]
        return profit`;

export const bestTimeStockIIProblem: ProblemDefinition = {
  id: 122,
  slug: "best-time-to-buy-and-sell-stock-ii",
  title: "Best Time to Buy and Sell Stock II",
  difficulty: "Medium",
  category: "array-string",
  pattern: "Greedy Peaks (Sum Positive Diffs)",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock-ii/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0122.Best%20Time%20to%20Buy%20and%20Sell%20Stock%20II" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/122/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/buy-and-sell-crypto-ii" },
  ],
  explanation: {
    problem:
      "Given daily stock prices, you can buy and sell as many times as you like (holding at most one share at a time). Return the maximum total profit.",
    intuition: [
      "Every upward climb from valley to peak equals the sum of its positive daily steps.",
      "Collect prices[i] - prices[i - 1] whenever today is higher than yesterday.",
      "Skip all downward steps.",
    ],
    whyItWorks:
      "Buying at day a and selling at day c with a < b < c yields (p[b]-p[a]) + (p[c]-p[b]) = p[c]-p[a], so capturing every positive adjacent difference achieves the exact optimal sum.",
    commonMistake: [
      "Overcomplicating with peak/valley tracking or 2D DP when a single greedy loop suffices.",
    ],
    edgeCases: [
      "Strictly increasing → sum equals last - first",
      "Strictly decreasing → return 0",
      "Single day → return 0",
    ],
    followUps: [
      {
        question: "What if there is a transaction fee per sale?",
        answer: "Use DP tracking hold and cash states (LeetCode 714).",
      },
      {
        question: "What if there is a 1-day cooldown after selling?",
        answer: "Add a cooldown state to the DP state machine (LeetCode 309).",
      },
    ],
    hints: [
      "What happens if you add every positive difference between consecutive days?",
      "Check if buying at 1 and selling at 5 gives the same profit as 1→3 plus 3→5.",
    ],
  },
  inputFields: [
    { key: "prices", label: "prices", type: "number-array", placeholder: "[7, 1, 5, 3, 6, 4]" },
  ],
  validateInput: (input) => {
    const prices = input.prices as number[];
    if (!Array.isArray(prices) || prices.length === 0) return "Enter at least 1 price.";
    if (prices.length > 16) return "Keep length <= 16.";
    return null;
  },
  examples: [
    { name: "Normal Case", inputLabel: "[7,1,5,3,6,4]", input: { prices: [7, 1, 5, 3, 6, 4] }, expectedOutput: 7 },
    { name: "Increasing", inputLabel: "[1,2,3,4,5]", input: { prices: [1, 2, 3, 4, 5] }, expectedOutput: 4 },
    { name: "Decreasing", inputLabel: "[7,6,4,3,1]", input: { prices: [7, 6, 4, 3, 1] }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "greedy-diffs",
      name: "Greedy Positive Diffs",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Every upward move contributes to total max profit.",
        "Ignore all downward moves.",
      ],
      steps: [
        "Set profit = 0.",
        "For i from 1 to n - 1: if prices[i] > prices[i - 1], add difference to profit.",
        "Return profit.",
      ],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "prev", "cur", "diff", "profit"],
      simulate: (input) => {
        const prices = (input.prices as number[]) ?? [];
        const sb = new StepBuilder();
        let profit = 0;

        sb.add({
          operation: "Initialize",
          javaLines: [3],
          pythonLines: [3],
          variables: { profit },
          dataStructures: { array: prices, arrayLabel: "prices" },
          explanation: "Start with total profit = 0.",
          dryRun: { i: "-", prev: "-", cur: "-", diff: 0, profit: 0 },
        });

        for (let i = 1; i < prices.length; i++) {
          const prev = prices[i - 1];
          const cur = prices[i];
          const gain = cur > prev ? cur - prev : 0;
          profit += gain;

          sb.add({
            operation: gain > 0 ? "Take Profit" : "Skip Drop",
            javaLines: gain > 0 ? [5, 6] : [5],
            pythonLines: gain > 0 ? [5, 6] : [5],
            variables: { i, prev, cur, gain, profit },
            pointers: { prev: i - 1, cur: i },
            dataStructures: { array: prices, arrayLabel: "prices" },
            highlights: [
              { target: "array", key: i - 1, color: "yellow" },
              {
                target: "array",
                key: i,
                color: gain > 0 ? "green" : "red",
                label: gain > 0 ? `+${gain}` : "skip",
              },
            ],
            condition: `${cur} > ${prev}`,
            conditionResult: gain > 0,
            explanation:
              gain > 0
                ? `Price rose from ${prev} to ${cur}. Add +${gain} → profit = ${profit}.`
                : `Price did not rise (${prev} → ${cur}). Skip.`,
            isIterationBoundary: true,
            dryRun: { i, prev, cur, diff: gain > 0 ? `+${gain}` : 0, profit },
          });
        }

        sb.add({
          operation: "Return Total Profit",
          javaLines: [9],
          pythonLines: [7],
          variables: { profit },
          dataStructures: { array: prices, arrayLabel: "prices" },
          explanation: `Maximum total profit is ${profit}.`,
          output: profit,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
