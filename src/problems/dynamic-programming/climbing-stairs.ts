import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const CLIMB_JAVA = `class Solution {
    public int climbStairs(int n) {
        if (n <= 2) return n;
        int[] dp = new int[n + 1];
        dp[1] = 1;
        dp[2] = 2;
        for (int i = 3; i <= n; i++) {
            dp[i] = dp[i - 1] + dp[i - 2];
        }
        return dp[n];
    }
}`;

const CLIMB_PYTHON = `class Solution:
    def climbStairs(self, n: int) -> int:
        if n <= 2:
            return n
        dp = [0] * (n + 1)
        dp[1] = 1
        dp[2] = 2
        for i in range(3, n + 1):
            dp[i] = dp[i - 1] + dp[i - 2]
        return dp[n]`;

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
    { key: "n", label: "n (number of stairs, 1–12)", type: "number", placeholder: "5" },
  ],
  validateInput: (input) => {
    const n = Number(input.n);
    if (Number.isNaN(n) || n < 1 || n > 12) return "Enter n between 1 and 12.";
    return null;
  },
  examples: [
    { name: "n = 5", inputLabel: "n = 5", input: { n: 5 }, expectedOutput: 8 },
    { name: "n = 2", inputLabel: "n = 2", input: { n: 2 }, expectedOutput: 2 },
    { name: "n = 1", inputLabel: "n = 1", input: { n: 1 }, expectedOutput: 1 },
  ],
  approaches: [
    {
      id: "dp-table",
      name: "1D DP Table",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: [
        "Define dp[i] as distinct ways to reach step i.",
        "Fill bottom-up using dp[i] = dp[i - 1] + dp[i - 2].",
      ],
      steps: [
        "Handle base cases n <= 2.",
        "Initialize dp array of size n + 1 with dp[1] = 1, dp[2] = 2.",
        "Loop i from 3 to n: dp[i] = dp[i - 1] + dp[i - 2].",
        "Return dp[n].",
      ],
      javaCode: CLIMB_JAVA,
      pythonCode: CLIMB_PYTHON,
      dryRunColumns: ["i", "dp[i-1]", "dp[i-2]", "dp[i]"],
      simulate: (input) => {
        const n = Number(input.n ?? 5);
        const sb = new StepBuilder();

        if (n <= 2) {
          const baseDp = Array.from({ length: n + 1 }, (_, i) => (i === 0 ? 0 : i));
          sb.add({
            operation: "Base Case",
            javaLines: [3],
            pythonLines: [3, 4],
            variables: { n, result: n },
            dataStructures: {
              stairs: {
                n,
                dp: baseDp,
                currentStep: n,
                fromSteps: n === 2 ? [0, 1] : [0],
                done: true,
                formula: "n <= 2 → return n",
              },
              dp: baseDp,
            },
            explanation: `Base case: for n = ${n}, there are ${n} way(s).`,
            output: n,
            isOutputStep: true,
          });
          return sb.build();
        }

        const dp: (number | null)[] = Array(n + 1).fill(null);
        dp[0] = 1;
        dp[1] = 1;
        dp[2] = 2;

        sb.add({
          operation: "Initialize Base Cases",
          javaLines: [4, 5, 6],
          pythonLines: [5, 6, 7],
          variables: { n, "dp[1]": 1, "dp[2]": 2 },
          dataStructures: {
            stairs: {
              n,
              dp: [...dp],
              currentStep: 2,
              fromSteps: [0, 1],
              formula: "dp[1] = 1, dp[2] = 2",
            },
            dp: [...dp],
          },
          highlights: [
            { target: "dp", key: 1, color: "purple", label: "base" },
            { target: "dp", key: 2, color: "purple", label: "base" },
          ],
          explanation: "Base cases: 1 way to reach step 1, 2 ways to reach step 2.",
          dryRun: { i: "1,2", "dp[i-1]": "-", "dp[i-2]": "-", "dp[i]": "1, 2" },
        });

        for (let i = 3; i <= n; i++) {
          const a = dp[i - 1] as number;
          const b = dp[i - 2] as number;
          dp[i] = a + b;
          sb.add({
            operation: `Climb to step ${i}`,
            javaLines: [7, 8],
            pythonLines: [8, 9],
            variables: { i, "dp[i-1]": a, "dp[i-2]": b, "dp[i]": dp[i] },
            dataStructures: {
              stairs: {
                n,
                dp: [...dp],
                currentStep: i,
                fromSteps: [i - 2, i - 1],
                formula: `dp[${i}] = ${a} + ${b} = ${dp[i]}`,
              },
              dp: [...dp],
            },
            highlights: [
              { target: "dp", key: i - 2, color: "yellow", label: "i-2" },
              { target: "dp", key: i - 1, color: "yellow", label: "i-1" },
              { target: "dp", key: i, color: "blue", label: "cur" },
            ],
            explanation: `Step ${i}: sum ways from step ${i - 1} (${a}) and step ${i - 2} (${b}) = ${dp[i]}.`,
            isIterationBoundary: true,
            dryRun: { i, "dp[i-1]": a, "dp[i-2]": b, "dp[i]": dp[i] as number },
          });
        }

        sb.add({
          operation: "Return dp[n]",
          javaLines: [10],
          pythonLines: [10],
          variables: { n, result: dp[n] },
          dataStructures: {
            stairs: {
              n,
              dp: [...dp],
              currentStep: n,
              fromSteps: [],
              done: true,
              formula: `Total ways = dp[${n}] = ${dp[n]}`,
            },
            dp: [...dp],
          },
          highlights: [{ target: "dp", key: n, color: "green", label: "ans" }],
          explanation: `Total distinct ways to climb ${n} stairs: ${dp[n]}.`,
          output: dp[n],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
