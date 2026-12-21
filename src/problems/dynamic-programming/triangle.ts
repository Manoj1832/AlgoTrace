import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int minimumTotal(List<List<Integer>> triangle) {
        int n = triangle.size();
        int[] dp = new int[n + 1];
        for (int r = n - 1; r >= 0; r--) {
            for (int c = 0; c <= r; c++) {
                dp[c] = triangle.get(r).get(c) + Math.min(dp[c], dp[c + 1]);
            }
        }
        return dp[0];
    }
}`;

const PYTHON = `class Solution:
    def minimumTotal(self, triangle: list[list[int]]) -> int:
        dp = triangle[-1][:]
        for r in range(len(triangle) - 2, -1, -1):
            for c in range(r + 1):
                dp[c] = triangle[r][c] + min(dp[c], dp[c + 1])
        return dp[0]`;

export const triangleProblem: ProblemDefinition = {
  id: 120,
  slug: "triangle",
  title: "Triangle",
  difficulty: "Medium",
  category: "multidimensional-dp",
  pattern: "Bottom-Up 1D DP",
  visualizer: "dp",
  leetcodeUrl: "https://leetcode.com/problems/triangle/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/triangle/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0120.Triangle" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/120/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/triangle" },
  ],
  explanation: {
    problem: "Find the minimum path sum from top to bottom of a triangle; each step moves to index i or i + 1 on the row below.",
    intuition: ["Work bottom-up starting from the last row.", "Each cell adds the smaller of its two children below: min(dp[c], dp[c + 1]).", "The answer bubbles up cleanly to dp[0]."],
    whyItWorks: "Rolling a 1D array bottom-up collapses the triangle into O(n) extra space with zero boundary checks.",
    commonMistake: ["Going top-down requires scanning the entire bottom row for the final minimum."],
    edgeCases: ["Single row triangle [[ -10 ]] → -10"],
    followUps: [{ question: "Space complexity?", answer: "O(n) extra space." }],
    hints: ["Fold rows from bottom to top using min(dp[c], dp[c + 1])."],
  },
  inputFields: [{ key: "triangle", label: "triangle (JSON 2D)", type: "string", placeholder: "[[2],[3,4],[6,5,7],[4,1,8,3]]" }],
  validateInput: (input) => (Array.isArray(input.triangle) && input.triangle.length > 0 ? null : "Provide a non-empty triangle."),
  examples: [
    { name: "Min = 11", inputLabel: "4-row triangle", input: { triangle: [[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]] }, expectedOutput: 11 },
    { name: "Single", inputLabel: "[[-10]]", input: { triangle: [[-10]] }, expectedOutput: -10 },
  ],
  approaches: [
    {
      id: "bottom-up-dp",
      name: "Bottom-Up 1D DP",
      isOptimal: true,
      timeComplexity: "O(n²)",
      spaceComplexity: "O(n)",
      intuition: ["Fold each row into dp[c] = val + min(dp[c], dp[c+1])."],
      steps: ["Seed dp with bottom row.", "Walk rows upward.", "Return dp[0]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["row", "c", "dp[c]"],
      simulate: (input) => {
        const tri = (Array.isArray(input.triangle) ? input.triangle : [[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]]) as number[][];
        const dp = [...tri[tri.length - 1]];
        const sb = new StepBuilder();

        for (let r = tri.length - 2; r >= 0; r--) {
          for (let c = 0; c <= r; c++) {
            const bestChild = Math.min(dp[c], dp[c + 1]);
            dp[c] = tri[r][c] + bestChild;
          }
          sb.add({
            operation: `Fold row ${r}`,
            javaLines: [7],
            pythonLines: [6],
            variables: { row: r },
            dataStructures: { dp: dp.slice(0, r + 1), dpLabel: `row ${r} min sums`, formula: `tri[r][c] + min(dp[c], dp[c+1])` },
            highlights: [{ target: "dp", key: 0, color: "blue", label: String(dp[0]) }],
            explanation: `Folded row ${r} → [${dp.slice(0, r + 1).join(", ")}].`,
            isIterationBoundary: true,
            dryRun: { row: r, c: `0..${r}`, "dp[c]": JSON.stringify(dp.slice(0, r + 1)) },
          });
        }

        sb.add({
          operation: `Return dp[0] = ${dp[0]}`,
          javaLines: [10],
          pythonLines: [7],
          variables: { result: dp[0] },
          dataStructures: { dp: [dp[0]], dpLabel: "apex min sum" },
          highlights: [{ target: "dp", key: 0, color: "green", label: "ans" }],
          explanation: `Minimum top-to-bottom path sum is ${dp[0]}.`,
          output: dp[0],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
