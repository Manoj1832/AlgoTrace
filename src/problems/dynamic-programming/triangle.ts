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
        const H = tri.length;
        const pad = (arr: (number | string)[][]) => arr.map((row) => [...row, ...Array(H - row.length).fill("·")]);
        const inputGrid = pad(tri.map((row) => [...row]));
        const dpGrid: (number | string)[][] = Array.from({ length: H }, (_, r) =>
          Array.from({ length: H }, (_, c) => (r === H - 1 ? tri[r][c] : "·"))
        );
        const dp = [...tri[H - 1]];
        const sb = new StepBuilder();

        sb.add({
          operation: "Seed bottom row",
          javaLines: [4],
          pythonLines: [3],
          variables: { row: H - 1 },
          dataStructures: {
            inputGrid,
            inputGridTitle: "Input Triangle",
            grid: dpGrid.map((row) => [...row]),
            gridTitle: "DP Min Sums (bottom-up)",
            dp: [...dp],
            dpLabel: "rolling dp[]",
          },
          highlights: tri[H - 1].map((_, c) => ({ target: "cell", key: `${H - 1},${c}`, color: "green" as const })),
          explanation: `Start with bottom row [${tri[H - 1].join(", ")}].`,
          dryRun: { row: H - 1, c: `0..${H - 1}`, "dp[c]": JSON.stringify(dp) },
        });

        for (let r = H - 2; r >= 0; r--) {
          for (let c = 0; c <= r; c++) {
            const leftChild = dp[c];
            const rightChild = dp[c + 1];
            const pickLeft = leftChild <= rightChild;
            const nextVal = tri[r][c] + Math.min(leftChild, rightChild);
            dp[c] = nextVal;
            dpGrid[r][c] = nextVal;
            sb.add({
              operation: `dp[${r}][${c}] = ${tri[r][c]} + min(${leftChild},${rightChild})`,
              javaLines: [7],
              pythonLines: [6],
              variables: { row: r, col: c, val: tri[r][c], leftChild, rightChild, sum: nextVal },
              pointers: { r, c },
              dataStructures: {
                inputGrid,
                inputGridTitle: "Input Triangle",
                grid: dpGrid.map((row) => [...row]),
                gridTitle: "DP Min Sums",
                arrows: [
                  { from: [r + 1, c], to: [r, c], color: pickLeft ? "green" : "yellow", label: pickLeft ? `+${tri[r][c]}` : "skip", dashed: !pickLeft },
                  { from: [r + 1, c + 1], to: [r, c], color: pickLeft ? "yellow" : "green", label: pickLeft ? "skip" : `+${tri[r][c]}`, dashed: pickLeft },
                ],
                formula: `${tri[r][c]} + min(${leftChild},${rightChild}) = ${nextVal}`,
                dpChoices: [
                  { label: "Down ↓", value: `${tri[r][c]}+${leftChild}=${tri[r][c] + leftChild}`, status: pickLeft ? "chosen" : "skipped" },
                  { label: "Diag ↙", value: `${tri[r][c]}+${rightChild}=${tri[r][c] + rightChild}`, status: pickLeft ? "skipped" : "chosen" },
                ],
              },
              highlights: [
                { target: "inputCell", key: `${r},${c}`, color: "blue" },
                { target: "cell", key: `${r},${c}`, color: "blue", label: String(nextVal) },
                { target: "cell", key: `${r + 1},${c}`, color: pickLeft ? "green" : "yellow" },
                { target: "cell", key: `${r + 1},${c + 1}`, color: pickLeft ? "yellow" : "green" },
              ],
              explanation: `Choose cheaper child (${pickLeft ? leftChild : rightChild}) + ${tri[r][c]} = ${nextVal}.`,
              isIterationBoundary: true,
              dryRun: { row: r, c: String(c), "dp[c]": nextVal },
            });
          }
        }

        sb.add({
          operation: `Return dp[0] = ${dp[0]}`,
          javaLines: [10],
          pythonLines: [7],
          variables: { result: dp[0] },
          dataStructures: {
            inputGrid,
            inputGridTitle: "Input Triangle",
            grid: dpGrid.map((row) => [...row]),
            gridTitle: "Final Triangle DP",
            formula: `apex = ${dp[0]}`,
          },
          highlights: [{ target: "inputCell", key: "0,0", color: "green" }, { target: "cell", key: "0,0", color: "green", label: "ans" }],
          explanation: `Minimum top-to-bottom path sum is ${dp[0]}.`,
          output: dp[0],
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
