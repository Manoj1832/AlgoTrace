import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++) {
            for (int c : coins) {
                if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
}`;

const PYTHON = `class Solution:
    def coinChange(self, coins: list[int], amount: int) -> int:
        dp = [amount + 1] * (amount + 1)
        dp[0] = 0
        for a in range(1, amount + 1):
            for c in coins:
                if c <= a:
                    dp[a] = min(dp[a], dp[a - c] + 1)
        return -1 if dp[amount] > amount else dp[amount]`;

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
  validateInput: (input) => (Array.isArray(input.coins) && Number(input.amount) >= 0 && Number(input.amount) <= 20 ? null : "Provide coins and amount 0..20."),
  examples: [
    { name: "Standard", inputLabel: "coins=[1,2,5], amount=11", input: { coins: [1, 2, 5], amount: 11 }, expectedOutput: 3 },
    { name: "Impossible", inputLabel: "coins=[2], amount=3", input: { coins: [2], amount: 3 }, expectedOutput: -1 },
    { name: "Greedy Trap", inputLabel: "coins=[1,3,4], amount=6", input: { coins: [1, 3, 4], amount: 6 }, expectedOutput: 2 },
  ],
  approaches: [
    {
      id: "bottom-up-dp",
      name: "Bottom-Up 1D DP",
      isOptimal: true,
      timeComplexity: "O(amount · len(coins))",
      spaceComplexity: "O(amount)",
      intuition: ["dp[a] = min(dp[a], dp[a - c] + 1)."],
      steps: ["Fill dp with inf, set dp[0] = 0.", "For each amount a=1..amount, try all coins <= a.", "Return dp[amount] or -1."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["a", "bestCoin", "dp[a]"],
      simulate: (input) => {
        const coins = (Array.isArray(input.coins) ? input.coins : [1, 2, 5]).map(Number);
        const amount = Number(input.amount ?? 11);
        const INF = amount + 1;
        const dp: number[] = Array(amount + 1).fill(INF);
        dp[0] = 0;
        const sb = new StepBuilder();

        const fmt = (arr: number[]) => arr.map((v) => (v > amount ? "∞" : v));

        sb.add({
          operation: "Base case dp[0] = 0",
          javaLines: [3, 4, 5],
          pythonLines: [3, 4],
          variables: { amount },
          dataStructures: { dp: fmt(dp), dpLabel: "dp[amount]", formula: "dp[0] = 0, others = ∞" },
          highlights: [{ target: "dp", key: 0, color: "purple", label: "0" }],
          explanation: "0 coins needed to make amount 0; initialize rest to ∞.",
          dryRun: { a: 0, bestCoin: "-", "dp[a]": 0 },
        });

        for (let a = 1; a <= amount; a++) {
          let bestCoin = -1;
          for (const c of coins) {
            if (c <= a && dp[a - c] + 1 < dp[a]) {
              dp[a] = dp[a - c] + 1;
              bestCoin = c;
            }
          }
          sb.add({
            operation: dp[a] < INF ? `dp[${a}] = ${dp[a]} (coin ${bestCoin})` : `dp[${a}] = ∞`,
            javaLines: [8],
            pythonLines: [8],
            variables: { a, bestCoin, val: dp[a] < INF ? dp[a] : "∞" },
            dataStructures: {
              dp: fmt(dp),
              dpLabel: "dp[amount]",
              formula: dp[a] < INF ? `dp[${a - bestCoin}] + 1 = ${dp[a]}` : "unreachable",
            },
            highlights: [
              { target: "dp", key: a, color: dp[a] < INF ? "blue" : "red", label: dp[a] < INF ? String(dp[a]) : "∞" },
              ...(bestCoin > 0 ? [{ target: "dp", key: a - bestCoin, color: "yellow" as const, label: `-${bestCoin}` }] : []),
            ],
            explanation: dp[a] < INF ? `Amount ${a}: take coin ${bestCoin} + dp[${a - bestCoin}] = ${dp[a]} coin(s).` : `Amount ${a} cannot be formed.`,
            isIterationBoundary: true,
            dryRun: { a, bestCoin: bestCoin > 0 ? bestCoin : "-", "dp[a]": dp[a] < INF ? dp[a] : "∞" },
          });
        }

        const result = dp[amount] > amount ? -1 : dp[amount];
        sb.add({
          operation: `Return ${result}`,
          javaLines: [11],
          pythonLines: [9],
          variables: { result },
          dataStructures: { dp: fmt(dp), dpLabel: "dp[amount]" },
          highlights: [{ target: "dp", key: amount, color: result >= 0 ? "green" : "red", label: "ans" }],
          explanation: result >= 0 ? `Fewest coins for amount ${amount}: ${result}.` : `Impossible to make amount ${amount} — return -1.`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
