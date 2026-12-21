import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int maximalSquare(char[][] matrix) {
        int m = matrix.length, n = matrix[0].length, maxSide = 0;
        int[][] dp = new int[m + 1][n + 1];
        for (int r = 1; r <= m; r++) {
            for (int c = 1; c <= n; c++) {
                if (matrix[r - 1][c - 1] == '1') {
                    dp[r][c] = 1 + Math.min(dp[r - 1][c - 1], Math.min(dp[r - 1][c], dp[r][c - 1]));
                    maxSide = Math.max(maxSide, dp[r][c]);
                }
            }
        }
        return maxSide * maxSide;
    }
}`;

const PYTHON = `class Solution:
    def maximalSquare(self, matrix: list[list[str]]) -> int:
        m, n, max_side = len(matrix), len(matrix[0]), 0
        dp = [[0] * (n + 1) for _ in range(m + 1)]
        for r in range(1, m + 1):
            for c in range(1, n + 1):
                if matrix[r - 1][c - 1] == '1':
                    dp[r][c] = 1 + min(dp[r - 1][c - 1], dp[r - 1][c], dp[r][c - 1])
                    max_side = max(max_side, dp[r][c])
        return max_side * max_side`;

export const maximalSquareProblem: ProblemDefinition = {
  id: 221,
  slug: "maximal-square",
  title: "Maximal Square",
  difficulty: "Medium",
  category: "multidimensional-dp",
  pattern: "2D Side-Length Square DP",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/maximal-square/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/maximal-square/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0221.Maximal%20Square" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/221/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/maximal-square" },
  ],
  explanation: {
    problem: "Find the largest square containing only '1's in a binary matrix and return its AREA (side²).",
    intuition: ["dp[r][c] = side length of the largest all-'1' square ending at bottom-right (r, c).", "If cell is '1': dp[r][c] = 1 + min(top, left, top-left).", "Remember to return maxSide * maxSide (area, not side length)."],
    whyItWorks: "A square of size s ending at (r, c) exists iff all three adjacent smaller squares ending at top, left, and diagonal have size >= s - 1.",
    commonMistake: ["Returning maxSide instead of maxSide * maxSide."],
    edgeCases: ["All '0's → 0"],
    followUps: [{ question: "Optimize space?", answer: "Keep one rolling 1D row and a single prevDiag variable." }],
    hints: ["dp[r][c] = 1 + min(top, left, diagonal). Return maxSide²."],
  },
  inputFields: [{ key: "matrix", label: "matrix (binary JSON)", type: "string", placeholder: '[["1","0","1","0","0"],["1","0","1","1","1"],["1","1","1","1","1"],["1","0","0","1","0"]]' }],
  validateInput: (input) => (Array.isArray(input.matrix) && input.matrix.length > 0 ? null : "Provide a binary 2D matrix."),
  examples: [
    {
      name: "Area 4 (2×2)",
      inputLabel: "4×5 matrix",
      input: { matrix: [["1","0","1","0","0"],["1","0","1","1","1"],["1","1","1","1","1"],["1","0","0","1","0"]] },
      expectedOutput: 4,
    },
    { name: "All Zeros (0)", inputLabel: '[["0"]]', input: { matrix: [["0"]] }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "square-dp",
      name: "2D Square DP",
      isOptimal: true,
      timeComplexity: "O(m · n)",
      spaceComplexity: "O(m · n)",
      intuition: ["Track max square side ending at each cell and return side²."],
      steps: ["Allocate (m+1)×(n+1) dp table.", "On '1', set dp[r][c] = 1 + min(top, left, diag).", "Return maxSide²."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["row", "maxSide", "area"],
      simulate: (input) => {
        const mat = (Array.isArray(input.matrix) ? input.matrix : [["0"]]) as string[][];
        const m = mat.length, n = mat[0].length;
        const dp: (number | string)[][] = Array.from({ length: m }, () => Array(n).fill("·"));
        let maxSide = 0;
        const sb = new StepBuilder();

        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            const arrows: { from: [number, number]; to: [number, number]; color: "green" | "yellow"; label?: string; dashed?: boolean }[] = [];
            const dpChoices: { label: string; value: string; status: "chosen" | "skipped" | "blocked" | "added"; detail?: string }[] = [];
            const highlights: { target: string; key: string; color: "blue" | "green" | "red" | "yellow"; label?: string }[] = [
              { target: "inputCell", key: `${r},${c}`, color: mat[r][c] === "1" ? "blue" : "red" },
            ];
            let formula = "0 → skip";
            if (mat[r][c] === "1") {
              if (r === 0 || c === 0) {
                dp[r][c] = 1;
                formula = "border '1' → 1";
                dpChoices.push({ label: "Border '1'", value: "1", status: "chosen", detail: "no top/left/diag" });
              } else {
                const top = Number(dp[r - 1][c]);
                const left = Number(dp[r][c - 1]);
                const diag = Number(dp[r - 1][c - 1]);
                const mn = Math.min(top, left, diag);
                dp[r][c] = 1 + mn;
                formula = `1 + min(${diag},${top},${left}) = ${dp[r][c]}`;
                arrows.push({ from: [r - 1, c - 1], to: [r, c], color: diag === mn ? "green" : "yellow", label: diag === mn ? "min" : undefined, dashed: diag !== mn });
                arrows.push({ from: [r - 1, c], to: [r, c], color: top === mn ? "green" : "yellow", label: top === mn ? "min" : undefined, dashed: top !== mn });
                arrows.push({ from: [r, c - 1], to: [r, c], color: left === mn ? "green" : "yellow", label: left === mn ? "min" : undefined, dashed: left !== mn });
                highlights.push(
                  { target: "cell", key: `${r - 1},${c - 1}`, color: diag === mn ? "green" : "yellow" },
                  { target: "cell", key: `${r - 1},${c}`, color: top === mn ? "green" : "yellow" },
                  { target: "cell", key: `${r},${c - 1}`, color: left === mn ? "green" : "yellow" }
                );
                dpChoices.push({ label: "Diag ↘", value: String(diag), status: diag === mn ? "chosen" : "skipped" });
                dpChoices.push({ label: "Top ↓", value: String(top), status: top === mn ? "chosen" : "skipped" });
                dpChoices.push({ label: "Left →", value: String(left), status: left === mn ? "chosen" : "skipped" });
              }
              maxSide = Math.max(maxSide, Number(dp[r][c]));
              highlights.push({ target: "cell", key: `${r},${c}`, color: "blue", label: `s=${dp[r][c]}` });
            } else {
              dp[r][c] = 0;
              dpChoices.push({ label: "Cell '0'", value: "0", status: "blocked", detail: "breaks square" });
              highlights.push({ target: "cell", key: `${r},${c}`, color: "red", label: "0" });
            }

            sb.add({
              operation: `(${r},${c}) '${mat[r][c]}' → ${dp[r][c]}`,
              javaLines: [8, 9],
              pythonLines: [8, 9],
              variables: { r, c, cell: mat[r][c], side: dp[r][c], maxSide, area: maxSide * maxSide },
              pointers: { r, c },
              dataStructures: {
                inputGrid: mat.map((row) => [...row]),
                inputGridTitle: "Binary Input Matrix",
                grid: dp.map((row) => [...row]),
                gridTitle: `Square Side Lengths (best=${maxSide})`,
                arrows,
                formula,
                dpChoices,
              },
              highlights,
              explanation: mat[r][c] === "1" ? `${formula}. Largest side so far = ${maxSide}.` : `Cell is '0', reset square side to 0.`,
              isIterationBoundary: true,
              dryRun: { row: r, maxSide, area: maxSide * maxSide },
            });
          }
        }

        const area = maxSide * maxSide;
        sb.add({
          operation: `Return area = ${area}`,
          javaLines: [13],
          pythonLines: [10],
          variables: { maxSide, result: area },
          dataStructures: {
            inputGrid: mat.map((row) => [...row]),
            inputGridTitle: "Binary Input Matrix",
            grid: dp.map((row) => [...row]),
            gridTitle: `Max Square Area = ${area}`,
            formula: `${maxSide}² = ${area}`,
          },
          explanation: `Max square side = ${maxSide} → area = ${maxSide} × ${maxSide} = ${area}.`,
          output: area,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
