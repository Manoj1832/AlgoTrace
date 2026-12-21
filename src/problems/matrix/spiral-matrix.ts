import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public List<Integer> spiralOrder(int[][] matrix) {
        List<Integer> res = new ArrayList<>();
        int top = 0, bot = matrix.length - 1, left = 0, right = matrix[0].length - 1;
        while (top <= bot && left <= right) {
            for (int c = left; c <= right; c++) res.add(matrix[top][c]);
            top++;
            for (int r = top; r <= bot; r++) res.add(matrix[r][right]);
            right--;
            if (top <= bot) {
                for (int c = right; c >= left; c--) res.add(matrix[bot][c]);
                bot--;
            }
            if (left <= right) {
                for (int r = bot; r >= top; r--) res.add(matrix[r][left]);
                left++;
            }
        }
        return res;
    }
}`;

const PYTHON = `class Solution:
    def spiralOrder(self, matrix: list[list[int]]) -> list[int]:
        res: list[int] = []
        top, bot, left, right = 0, len(matrix) - 1, 0, len(matrix[0]) - 1
        while top <= bot and left <= right:
            for c in range(left, right + 1):
                res.append(matrix[top][c])
            top += 1
            for r in range(top, bot + 1):
                res.append(matrix[r][right])
            right -= 1
            if top <= bot:
                for c in range(right, left - 1, -1):
                    res.append(matrix[bot][c])
                bot -= 1
            if left <= right:
                for r in range(bot, top - 1, -1):
                    res.append(matrix[r][left])
                left += 1
        return res`;

export const spiralMatrixProblem: ProblemDefinition = {
  id: 54,
  slug: "spiral-matrix",
  title: "Spiral Matrix",
  difficulty: "Medium",
  category: "matrix",
  pattern: "Shrinking Boundaries Traversal",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/spiral-matrix/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/spiral-matrix/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0054.Spiral%20Matrix" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/54/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/spiral-matrix" },
  ],
  explanation: {
    problem: "Return all elements of an m × n matrix in spiral (clockwise) order.",
    intuition: [
      "Track four boundaries: top, bot, left, right.",
      "Sweep right, down, left, up — shrinking each boundary after its pass.",
      "Guard the bottom and left sweeps with top <= bot and left <= right to avoid revisiting.",
    ],
    whyItWorks: "Shrinking boundaries peel off the outer layer one edge at a time until the box is empty.",
    commonMistake: ["Forgetting the top <= bot / left <= right checks duplicates cells in 1×n or m×1 matrices."],
    edgeCases: ["Single row [[1,2,3]]", "Single column [[1],[2],[3]]"],
    followUps: [{ question: "How do you generate an n × n spiral matrix?", answer: "Use the same four boundaries and write 1..n² instead of reading (LeetCode 59)." }],
    hints: ["Keep top, bot, left, and right pointers."],
  },
  inputFields: [{ key: "matrix", label: "matrix (JSON 2D array)", type: "string", placeholder: "[[1,2,3],[4,5,6],[7,8,9]]" }],
  validateInput: (input) => (Array.isArray(input.matrix) && input.matrix.length > 0 ? null : "Provide a non-empty 2D matrix."),
  examples: [
    { name: "3×3", inputLabel: "[[1,2,3],[4,5,6],[7,8,9]]", input: { matrix: [[1, 2, 3], [4, 5, 6], [7, 8, 9]] }, expectedOutput: [1, 2, 3, 6, 9, 8, 7, 4, 5] },
    { name: "1×3 Row", inputLabel: "[[1,2,3]]", input: { matrix: [[1, 2, 3]] }, expectedOutput: [1, 2, 3] },
  ],
  approaches: [
    {
      id: "boundaries",
      name: "Four Boundaries",
      isOptimal: true,
      timeComplexity: "O(m · n)",
      spaceComplexity: "O(1) extra",
      intuition: ["Peel outer edges clockwise while shrinking boundaries."],
      steps: ["Init top, bot, left, right.", "Go right, shrink top.", "Go down, shrink right.", "If top <= bot go left; if left <= right go up."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["dir", "cell", "val", "bounds"],
      simulate: (input) => {
        const mat = (Array.isArray(input.matrix) ? input.matrix : [[1, 2, 3], [4, 5, 6], [7, 8, 9]]).map((r) => (r as number[]).map(Number));
        const sb = new StepBuilder();
        const res: number[] = [];
        const visited: { target: "cell"; key: string; color: "green" }[] = [];
        let top = 0, bot = mat.length - 1, left = 0, right = mat[0].length - 1;

        const emit = (r: number, c: number, dir: string, jLine: number, pLine: number) => {
          res.push(mat[r][c]);
          sb.add({
            operation: `${dir} (${r},${c}) = ${mat[r][c]}`,
            javaLines: [jLine],
            pythonLines: [pLine],
            variables: { top, bot, left, right, dir, val: mat[r][c] },
            dataStructures: { grid: mat, gridTitle: `Spiral ${dir}`, ans: [...res] },
            highlights: [...visited, { target: "cell", key: `${r},${c}`, color: "blue", label: dir }],
            explanation: `Move ${dir}: visit (${r}, ${c}) = ${mat[r][c]} and append to ans.`,
            isIterationBoundary: true,
            dryRun: { dir, cell: `(${r},${c})`, val: mat[r][c], bounds: `t=${top},b=${bot},l=${left},r=${right}` },
          });
          visited.push({ target: "cell", key: `${r},${c}`, color: "green" });
        };

        sb.add({
          operation: "Initialize boundaries",
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { top, bot, left, right },
          dataStructures: { grid: mat, gridTitle: "Spiral Matrix", ans: [] },
          explanation: `Set boundaries top=${top}, bot=${bot}, left=${left}, right=${right}.`,
          dryRun: { dir: "-", cell: "-", val: "-", bounds: `t=${top},b=${bot},l=${left},r=${right}` },
        });

        while (top <= bot && left <= right) {
          for (let c = left; c <= right; c++) emit(top, c, "→", 6, 7);
          top++;
          for (let r = top; r <= bot; r++) emit(r, right, "↓", 8, 10);
          right--;
          if (top <= bot) {
            for (let c = right; c >= left; c--) emit(bot, c, "←", 11, 14);
            bot--;
          }
          if (left <= right) {
            for (let r = bot; r >= top; r--) emit(r, left, "↑", 15, 18);
            left++;
          }
        }

        sb.add({
          operation: "Return spiral order",
          javaLines: [19],
          pythonLines: [20],
          variables: { result: res },
          dataStructures: { grid: mat, gridTitle: "Spiral Complete", ans: [...res] },
          highlights: visited,
          explanation: `Finished! Spiral order: ${JSON.stringify(res)}.`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
