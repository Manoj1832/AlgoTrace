import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public void setZeroes(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        boolean[] rows = new boolean[m], cols = new boolean[n];
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (matrix[r][c] == 0) { rows[r] = true; cols[c] = true; }
            }
        }
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (rows[r] || cols[c]) matrix[r][c] = 0;
            }
        }
    }
}`;

const PYTHON = `class Solution:
    def setZeroes(self, matrix: list[list[int]]) -> None:
        m, n = len(matrix), len(matrix[0])
        rows = {r for r in range(m) for c in range(n) if matrix[r][c] == 0}
        cols = {c for r in range(m) for c in range(n) if matrix[r][c] == 0}
        for r in range(m):
            for c in range(n):
                if r in rows or c in cols:
                    matrix[r][c] = 0`;

export const setMatrixZeroesProblem: ProblemDefinition = {
  id: 73,
  slug: "set-matrix-zeroes",
  title: "Set Matrix Zeroes",
  difficulty: "Medium",
  category: "matrix",
  pattern: "Two-Pass Zero Markers",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/set-matrix-zeroes/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/set-matrix-zeroes/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0073.Set%20Matrix%20Zeroes" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/73/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/set-zeroes-in-matrix" },
  ],
  explanation: {
    problem: "If an element in an m × n matrix is 0, set its entire row and column to 0 in place.",
    intuition: [
      "Pass 1: record which rows and columns contain an original 0.",
      "Pass 2: zero every cell whose row or column is marked.",
      "Separating marking from writing prevents newly written zeroes from cascading.",
    ],
    whyItWorks: "Only original zero positions trigger zeroing of their row and column.",
    commonMistake: ["Zeroing immediately during the first scan cascades zeroes across the entire matrix."],
    edgeCases: ["No zeroes → matrix unchanged", "Zero at (0,0) affects both row 0 and col 0"],
    followUps: [{ question: "How to achieve O(1) extra space?", answer: "Store row/col flags inside matrix's first row and first column." }],
    hints: ["Record all zero locations before modifying any cell."],
  },
  inputFields: [{ key: "matrix", label: "matrix (JSON 2D array)", type: "string", placeholder: "[[1,1,1],[1,0,1],[1,1,1]]" }],
  validateInput: (input) => (Array.isArray(input.matrix) && input.matrix.length > 0 ? null : "Provide a non-empty 2D matrix."),
  examples: [
    { name: "Center Zero", inputLabel: "[[1,1,1],[1,0,1],[1,1,1]]", input: { matrix: [[1, 1, 1], [1, 0, 1], [1, 1, 1]] }, expectedOutput: [[1, 0, 1], [0, 0, 0], [1, 0, 1]] },
    { name: "Two Zeroes", inputLabel: "[[0,1,2,0],[3,4,5,2],[1,3,1,5]]", input: { matrix: [[0, 1, 2, 0], [3, 4, 5, 2], [1, 3, 1, 5]] }, expectedOutput: [[0, 0, 0, 0], [0, 4, 5, 0], [0, 3, 1, 0]] },
  ],
  approaches: [
    {
      id: "marker-sets",
      name: "Row/Col Markers",
      isOptimal: true,
      timeComplexity: "O(m · n)",
      spaceComplexity: "O(m + n)",
      intuition: ["Mark original zero rows/cols first, then apply zero writes."],
      steps: ["Find every original 0 and mark its row and col.", "Zero cells in any marked row or col."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["pass", "cell", "action"],
      simulate: (input) => {
        const mat = (Array.isArray(input.matrix) ? input.matrix : [[1, 1, 1], [1, 0, 1], [1, 1, 1]]).map((r) => [...(r as number[]).map(Number)]);
        const m = mat.length, n = mat[0].length;
        const rows = new Set<number>(), cols = new Set<number>();
        const sb = new StepBuilder();
        const clone = () => mat.map((r) => [...r]);

        sb.add({
          operation: "Pass 1: Find zeroes",
          javaLines: [3, 4],
          pythonLines: [3],
          variables: { m, n, markedRows: 0, markedCols: 0 },
          dataStructures: { grid: clone(), gridTitle: "Scan for Original Zeroes" },
          explanation: "First locate every original 0 without modifying the matrix.",
          dryRun: { pass: "1", cell: "-", action: "init" },
        });

        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            if (mat[r][c] === 0) {
              rows.add(r); cols.add(c);
              sb.add({
                operation: `Mark row ${r}, col ${c}`,
                javaLines: [7],
                pythonLines: [4, 5],
                variables: { r, c, markedRows: rows.size, markedCols: cols.size },
                dataStructures: { grid: clone(), gridTitle: "Mark Zero Rows/Cols" },
                highlights: [{ target: "cell", key: `${r},${c}`, color: "purple", label: "0" }],
                explanation: `Original 0 found at (${r}, ${c}) — mark row ${r} and column ${c}.`,
                isIterationBoundary: true,
                dryRun: { pass: "1", cell: `(${r},${c})`, action: `mark r${r}, c${c}` },
              });
            }
          }
        }

        const zeroed: { target: "cell"; key: string; color: "orange" }[] = [];
        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            if (rows.has(r) || cols.has(c)) {
              const changed = mat[r][c] !== 0;
              mat[r][c] = 0;
              if (changed) {
                zeroed.push({ target: "cell", key: `${r},${c}`, color: "orange" });
              }
            }
          }
        }

        sb.add({
          operation: "Pass 2: Zero marked cells",
          javaLines: [12],
          pythonLines: [9],
          variables: { zeroedCount: zeroed.length },
          dataStructures: { grid: clone(), gridTitle: "After Setting Zeroes" },
          highlights: zeroed,
          explanation: `Zeroed ${zeroed.length} cell(s) belonging to marked rows/columns.`,
          output: clone(),
          isOutputStep: true,
          dryRun: { pass: "2", cell: "all", action: `zero ${zeroed.length}` },
        });
        return sb.build();
      },
    },
  ],
};
