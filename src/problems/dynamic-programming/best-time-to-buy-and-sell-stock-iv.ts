import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int maxProfit(int k, int[] prices) {
        int n = prices.length;
        if (n == 0 || k == 0) return 0;
        if (k >= n / 2) {
            int sum = 0;
            for (int i = 1; i < n; i++) sum += Math.max(0, prices[i] - prices[i - 1]);
            return sum;
        }
        int[] buy = new int[k + 1], sell = new int[k + 1];
        Arrays.fill(buy, Integer.MIN_VALUE);
        for (int p : prices) {
            for (int t = 1; t <= k; t++) {
                buy[t] = Math.max(buy[t], sell[t - 1] - p);
                sell[t] = Math.max(sell[t], buy[t] + p);
            }
        }
        return sell[k];
    }
}`;

const PYTHON = `class Solution:
    def maxProfit(self, k: int, prices: list[int]) -> int:
        if not prices or k == 0: return 0
        if k >= len(prices) // 2:
            return sum(max(0, prices[i] - prices[i - 1]) for i in range(1, len(prices)))
        buy = [float("-inf")] * (k + 1)
        sell = [0] * (k + 1)
        for p in prices:
            for t in range(1, k + 1):
                buy[t] = max(buy[t], sell[t - 1] - p)
                sell[t] = max(sell[t], buy[t] + p)
        return sell[k]`;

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
  validateInput: (input) => (Array.isArray(input.prices) && Number(input.k) >= 0 ? null : "Provide k >= 0 and prices."),
  examples: [
    { name: "k=2 (7)", inputLabel: "k=2, [3,2,6,5,0,3]", input: { k: 2, prices: [3, 2, 6, 5, 0, 3] }, expectedOutput: 7 },
    { name: "k=2 (2)", inputLabel: "k=2, [2,4,1]", input: { k: 2, prices: [2, 4, 1] }, expectedOutput: 2 },
  ],
  approaches: [
    {
      id: "k-state-dp",
      name: "k-Transaction DP",
      isOptimal: true,
      timeComplexity: "O(n · k)",
      spaceComplexity: "O(k)",
      intuition: ["Use unlimited shortcut if k >= n/2, else roll buy[t]/sell[t]."],
      steps: ["Check k >= n/2 greedy shortcut.", "Init buy[] = -∞, sell[] = 0.", "Update t = 1..k for every price."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["day", "p", "sell[]"],
      simulate: (input) => {
        const k = Number(input.k ?? 2);
        const prices = (Array.isArray(input.prices) ? input.prices : [3, 2, 6, 5, 0, 3]).map(Number);
        const sb = new StepBuilder();
        if (prices.length === 0 || k === 0) {
          sb.add({ operation: "Zero trades → 0", javaLines: [4], pythonLines: [3], variables: { result: 0 }, dataStructures: { dp: [0], dpLabel: "sell[]" }, explanation: "No transactions possible — return 0.", output: 0, isOutputStep: true });
          return sb.build();
        }
        const effK = Math.min(k, Math.floor(prices.length / 2));
        const buy = Array(effK + 1).fill(-Infinity);
        const sell = Array(effK + 1).fill(0);

        for (let i = 0; i < prices.length; i++) {
          const p = prices[i];
          const dpChoices: { label: string; value: string; status: "chosen" | "skipped" | "blocked" | "added"; detail?: string }[] = [];
          for (let t = 1; t <= effK; t++) {
            const pb = buy[t], ps = sell[t];
            buy[t] = Math.max(buy[t], sell[t - 1] - p);
            sell[t] = Math.max(sell[t], buy[t] + p);
            dpChoices.push({ label: `Trade ${t} buy`, value: String(buy[t]), status: buy[t] !== pb ? "chosen" : "skipped" });
            dpChoices.push({ label: `Trade ${t} sell`, value: String(sell[t]), status: sell[t] !== ps ? "chosen" : "skipped" });
          }
          sb.add({
            operation: `Day ${i}: p=${p} → sell[${effK}]=${sell[effK]}`,
            javaLines: [14, 15],
            pythonLines: [10, 11],
            variables: { i, p, best: sell[effK] },
            pointers: { i },
            dataStructures: {
              array: prices,
              arrayLabel: "prices",
              dp: sell.slice(1),
              dpLabel: "sell[1..k]",
              formula: `max profit = ${sell[effK]}`,
              dpChoices,
            },
            explanation: `Processed price ${p}. Best profits: [${sell.slice(1).join(", ")}].`,
            isIterationBoundary: true,
            dryRun: { day: i, p, "sell[]": JSON.stringify(sell.slice(1)) },
          });
        }

        const ans = sell[effK];
        sb.add({
          operation: `Return ${ans}`,
          javaLines: [18],
          pythonLines: [12],
          variables: { result: ans },
          dataStructures: { dp: sell.slice(1), dpLabel: "sell[1..k]" },
          explanation: `Maximum profit with up to ${k} transaction(s): ${ans}.`,
          output: ans,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
