import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public void rotate(int[][] matrix) {
        int n = matrix.length;
        for (int i = 0; i < n; i++) {
            for (int j = i + 1; j < n; j++) {
                int tmp = matrix[i][j];
                matrix[i][j] = matrix[j][i];
                matrix[j][i] = tmp;
            }
        }
        for (int[] row : matrix) {
            for (int l = 0, r = n - 1; l < r; l++, r--) {
                int tmp = row[l]; row[l] = row[r]; row[r] = tmp;
            }
        }
    }
}`;

const PYTHON = `class Solution:
    def rotate(self, matrix: list[list[int]]) -> None:
        n = len(matrix)
        for i in range(n):
            for j in range(i + 1, n):
                matrix[i][j], matrix[j][i] = matrix[j][i], matrix[i][j]
        for row in matrix:
            row.reverse()`;

export const rotateImageProblem: ProblemDefinition = {
  id: 48,
  slug: "rotate-image",
  title: "Rotate Image",
  difficulty: "Medium",
  category: "matrix",
  pattern: "Transpose + Reverse Rows",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/rotate-image/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/rotate-image/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0048.Rotate%20Image" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/48/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/rotate-matrix" },
  ],
  explanation: {
    problem: "Rotate an n × n matrix 90 degrees clockwise in place.",
    intuition: [
      "Step 1: Transpose across the main diagonal — swap (i, j) with (j, i) for j > i.",
      "Step 2: Reverse each row left-to-right.",
      "Transpose + row reversal equals a 90° clockwise rotation with O(1) extra space.",
    ],
    whyItWorks: "Transpose maps (r, c) → (c, r); reversing rows maps (c, r) → (c, n-1-r), the exact 90° clockwise target.",
    commonMistake: ["Looping j from 0 instead of i + 1 swaps every pair twice and leaves the matrix unchanged."],
    edgeCases: ["1×1 matrix stays unchanged"],
    followUps: [{ question: "How to rotate 90° counter-clockwise?", answer: "Reverse each row first, then transpose (or transpose then reverse columns)." }],
    hints: ["90° clockwise = transpose + reverse each row."],
  },
  inputFields: [{ key: "matrix", label: "matrix (JSON n×n)", type: "string", placeholder: "[[1,2,3],[4,5,6],[7,8,9]]" }],
  validateInput: (input) => (Array.isArray(input.matrix) && input.matrix.length > 0 ? null : "Provide a square 2D matrix."),
  examples: [
    { name: "3×3", inputLabel: "[[1,2,3],[4,5,6],[7,8,9]]", input: { matrix: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] }, expectedOutput: [[7, 4, 1], [8, 5, 2], [9, 6, 3]] },
    { name: "2×2", inputLabel: "[[1,2],[3,4]]", input: { matrix: [[1, 2], [3, 4]] }, expectedOutput: [[3, 1], [4, 2]] },
  ],
  approaches: [
    {
      id: "transpose-reverse",
      name: "Transpose + Reverse Rows",
      isOptimal: true,
      timeComplexity: "O(n²)",
      spaceComplexity: "O(1)",
      intuition: ["Swap across diagonal, then reverse every row."],
      steps: ["Transpose upper triangle with lower.", "Reverse each row left to right."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["phase", "swap", "state"],
      simulate: (input) => {
        const mat = (Array.isArray(input.matrix) ? input.matrix : [[1, 2, 3], [4, 5, 6], [7, 8, 9]]).map((r) => [...(r as number[]).map(Number)]);
        const n = mat.length;
        const sb = new StepBuilder();
        const clone = () => mat.map((r) => [...r]);

        sb.add({
          operation: "Initial matrix",
          javaLines: [3],
          pythonLines: [3],
          variables: { n },
          dataStructures: { grid: clone(), gridTitle: "Original Matrix" },
          explanation: `Rotate ${n}×${n} matrix 90° clockwise in place.`,
          dryRun: { phase: "init", swap: "-", state: `${n}×${n}` },
        });

        for (let i = 0; i < n; i++) {
          for (let j = i + 1; j < n; j++) {
            const a = mat[i][j], b = mat[j][i];
            mat[i][j] = b;
            mat[j][i] = a;
            sb.add({
              operation: `Transpose (${i},${j}) ↔ (${j},${i})`,
              javaLines: [6, 7, 8],
              pythonLines: [6],
              variables: { i, j, a, b },
              dataStructures: { grid: clone(), gridTitle: "Phase 1: Transpose" },
              highlights: [
                { target: "cell", key: `${i},${j}`, color: "orange", label: String(mat[i][j]) },
                { target: "cell", key: `${j},${i}`, color: "orange", label: String(mat[j][i]) },
              ],
              explanation: `Swap (${i},${j})=${a} and (${j},${i})=${b} across the main diagonal.`,
              isIterationBoundary: true,
              dryRun: { phase: "transpose", swap: `(${i},${j})↔(${j},${i})`, state: `${a}↔${b}` },
            });
          }
        }

        for (let r = 0; r < n; r++) {
          mat[r].reverse();
          sb.add({
            operation: `Reverse row ${r}`,
            javaLines: [12, 13],
            pythonLines: [8],
            variables: { row: r },
            dataStructures: { grid: clone(), gridTitle: "Phase 2: Reverse Rows" },
            highlights: mat[r].map((_, c) => ({ target: "cell", key: `${r},${c}`, color: "blue" as const })),
            explanation: `Reverse row ${r} → [${mat[r].join(", ")}].`,
            isIterationBoundary: true,
            dryRun: { phase: "reverse", swap: `row ${r}`, state: `[${mat[r].join(",")}]` },
          });
        }

        sb.add({
          operation: "Rotation complete",
          javaLines: [15],
          pythonLines: [8],
          variables: { result: clone() },
          dataStructures: { grid: clone(), gridTitle: "Rotated 90° CW" },
          explanation: "Matrix rotated 90° clockwise in place.",
          output: clone(),
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
