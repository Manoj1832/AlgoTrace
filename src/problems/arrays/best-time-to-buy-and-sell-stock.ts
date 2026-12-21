import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const STOCK_JAVA = `class Solution {
    public int maxProfit(int[] prices) {
        int minPrice = Integer.MAX_VALUE;
        int maxProfit = 0;
        for (int i = 0; i < prices.length; i++) {
            if (prices[i] < minPrice) {
                minPrice = prices[i];
            } else if (prices[i] - minPrice > maxProfit) {
                maxProfit = prices[i] - minPrice;
            }
        }
        return maxProfit;
    }
}`;

const STOCK_PYTHON = `class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        min_price = float("inf")
        max_profit = 0
        for i, price in enumerate(prices):
            if price < min_price:
                min_price = price
            elif price - min_price > max_profit:
                max_profit = price - min_price
        return max_profit`;

export const bestTimeStockProblem: ProblemDefinition = {
  id: 121,
  slug: "best-time-to-buy-and-sell-stock",
  title: "Best Time to Buy and Sell Stock",
  difficulty: "Easy",
  category: "array-string",
  pattern: "Running Minimum (One Pass)",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/best-time-to-buy-and-sell-stock/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0121.Best%20Time%20to%20Buy%20and%20Sell%20Stock" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/121/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/buy-and-sell-crypto" },
  ],
  explanation: {
    problem:
      "Given daily stock prices, choose one day to buy and a future day to sell to maximize profit. Return 0 if no profit is possible.",
    intuition: [
      "To maximize profit when selling today, you must have bought at the lowest price seen so far.",
      "Track minPrice while scanning left to right.",
      "Update maxProfit whenever today's price minus minPrice improves it.",
    ],
    whyItWorks:
      "Because minPrice only considers days strictly before (or equal to) the current day, every candidate profit respects the buy-before-sell rule.",
    commonMistake: [
      "Trying to sell before buying by taking global max minus global min.",
      "Forgetting to return 0 when prices strictly decrease.",
    ],
    edgeCases: [
      "Strictly decreasing prices → return 0",
      "Single day → return 0",
      "All equal prices → return 0",
    ],
    followUps: [
      {
        question: "What if you can buy and sell as many times as you want?",
        answer: "Sum every positive day-over-day increase (LeetCode 122).",
      },
      {
        question: "What if you can complete at most 2 transactions?",
        answer: "Use state-machine DP tracking buy1, sell1, buy2, sell2 (LeetCode 123).",
      },
    ],
    hints: [
      "At day i, what is the cheapest day you could have bought before day i?",
      "Keep running minPrice and maxProfit in a single pass.",
    ],
  },
  inputFields: [
    {
      key: "prices",
      label: "prices (integer array)",
      type: "number-array",
      placeholder: "[7, 1, 5, 3, 6, 4]",
    },
  ],
  validateInput: (input) => {
    const prices = input.prices as number[];
    if (!Array.isArray(prices) || prices.length === 0) return "Enter at least 1 price.";
    if (prices.length > 20) return "Keep prices length <= 20.";
    return null;
  },
  examples: [
    {
      name: "Normal Case",
      inputLabel: "prices = [7, 1, 5, 3, 6, 4]",
      input: { prices: [7, 1, 5, 3, 6, 4] },
      expectedOutput: 5,
    },
    {
      name: "Strictly Decreasing",
      inputLabel: "prices = [7, 6, 4, 3, 1]",
      input: { prices: [7, 6, 4, 3, 1] },
      expectedOutput: 0,
    },
    {
      name: "Single Day",
      inputLabel: "prices = [5]",
      input: { prices: [5] },
      expectedOutput: 0,
    },
  ],
  approaches: [
    {
      id: "one-pass",
      name: "Running Min",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: [
        "Maintain the lowest buy price encountered so far.",
        "Compute potential profit at each day in O(1).",
      ],
      steps: [
        "Set minPrice = infinity, maxProfit = 0.",
        "For each day i, if prices[i] < minPrice, update minPrice.",
        "Else if prices[i] - minPrice > maxProfit, update maxProfit.",
        "Return maxProfit.",
      ],
      javaCode: STOCK_JAVA,
      pythonCode: STOCK_PYTHON,
      dryRunColumns: ["i", "price", "minPrice", "profit", "maxProfit"],
      simulate: (input) => {
        const prices = (input.prices as number[]) ?? [];
        const sb = new StepBuilder();
        let minPrice = Infinity;
        let minIdx = -1;
        let maxProfit = 0;
        let bestBuy = -1;
        let bestSell = -1;

        sb.add({
          operation: "Initialize",
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { minPrice: "∞", maxProfit: 0 },
          dataStructures: { array: prices, arrayLabel: "prices" },
          explanation: "Initialize minPrice to infinity and maxProfit to 0.",
          dryRun: { i: "-", price: "-", minPrice: "∞", profit: 0, maxProfit: 0 },
        });

        for (let i = 0; i < prices.length; i++) {
          const p = prices[i];
          const isNewMin = p < minPrice;
          const profit = isNewMin ? 0 : p - minPrice;

          if (isNewMin) {
            minPrice = p;
            minIdx = i;
            sb.add({
              operation: "New Minimum Buy Price",
              javaLines: [6, 7],
              pythonLines: [6, 7],
              variables: { i, price: p, minPrice, maxProfit },
              pointers: { i, buy: minIdx },
              dataStructures: { array: prices, arrayLabel: "prices" },
              highlights: [
                { target: "array", key: i, color: "orange", label: "min" },
              ],
              condition: `${p} < previous min`,
              conditionResult: true,
              explanation: `Day ${i} has a lower price (${p}). Update minPrice = ${p}.`,
              isIterationBoundary: true,
              dryRun: { i, price: p, minPrice, profit: 0, maxProfit },
            });
          } else if (profit > maxProfit) {
            maxProfit = profit;
            bestBuy = minIdx;
            bestSell = i;
            sb.add({
              operation: "New Max Profit",
              javaLines: [8, 9],
              pythonLines: [8, 9],
              variables: { i, price: p, minPrice, profit, maxProfit },
              pointers: { i, buy: minIdx },
              dataStructures: { array: prices, arrayLabel: "prices" },
              highlights: [
                { target: "array", key: bestBuy, color: "green", label: "buy" },
                { target: "array", key: bestSell, color: "green", label: "sell" },
              ],
              condition: `${p} - ${minPrice} > previous max`,
              conditionResult: true,
              explanation: `Selling on day ${i} yields profit ${profit}, new maxProfit = ${maxProfit}.`,
              isIterationBoundary: true,
              dryRun: { i, price: p, minPrice, profit, maxProfit },
            });
          } else {
            sb.add({
              operation: "Skip Day",
              javaLines: [8],
              pythonLines: [8],
              variables: { i, price: p, minPrice, profit, maxProfit },
              pointers: { i, buy: minIdx },
              dataStructures: { array: prices, arrayLabel: "prices" },
              highlights: [
                { target: "array", key: minIdx, color: "purple", label: "min" },
                { target: "array", key: i, color: "yellow", label: "cur" },
              ],
              condition: `${profit} > ${maxProfit}`,
              conditionResult: false,
              explanation: `Profit ${profit} does not beat maxProfit ${maxProfit}.`,
              isIterationBoundary: true,
              dryRun: { i, price: p, minPrice, profit, maxProfit },
            });
          }
        }

        sb.add({
          operation: "Return Max Profit",
          javaLines: [12],
          pythonLines: [10],
          variables: { maxProfit },
          dataStructures: { array: prices, arrayLabel: "prices" },
          highlights:
            bestBuy >= 0
              ? [
                  { target: "array", key: bestBuy, color: "green", label: "buy" },
                  { target: "array", key: bestSell, color: "green", label: "sell" },
                ]
              : [],
          explanation: `Maximum achievable profit is ${maxProfit}.`,
          output: maxProfit,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
