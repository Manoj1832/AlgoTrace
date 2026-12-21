import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int m = matrix.length, n = matrix[0].length;
        int l = 0, r = m * n - 1;
        while (l <= r) {
            int mid = l + (r - l) / 2;
            int val = matrix[mid / n][mid % n];
            if (val == target) return true;
            if (val < target) l = mid + 1;
            else r = mid - 1;
        }
        return false;
    }
}`;

const PYTHON = `class Solution:
    def searchMatrix(self, matrix: list[list[int]], target: int) -> bool:
        m, n = len(matrix), len(matrix[0])
        l, r = 0, m * n - 1
        while l <= r:
            mid = (l + r) // 2
            val = matrix[mid // n][mid % n]
            if val == target: return True
            if val < target: l = mid + 1
            else: r = mid - 1
        return False`;

export const search2dMatrixProblem: ProblemDefinition = {
  id: 74,
  slug: "search-a-2d-matrix",
  title: "Search a 2D Matrix",
  difficulty: "Medium",
  category: "binary-search",
  pattern: "Flattened Index Binary Search",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/search-a-2d-matrix/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/search-a-2d-matrix/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0074.Search%20a%202D%20Matrix" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/74/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/search-2d-matrix" },
  ],
  explanation: {
    problem: "Search for target in an m × n matrix where every row is sorted and starts strictly after the previous row's end.",
    intuition: ["Treat the m × n matrix as one sorted 1D array of length m * n.", "Convert flat index mid into (row, col) = (mid / n, mid % n).", "Run standard binary search in O(log(m · n))."],
    whyItWorks: "Row-major order is strictly sorted across the whole matrix.",
    commonMistake: ["Dividing by m (rows) instead of n (cols) when converting mid to (r, c)."],
    edgeCases: ["1×1 matrix", "Target smaller than matrix[0][0] or larger than bottom-right"],
    followUps: [{ question: "What if rows and cols are sorted independently?", answer: "Start at top-right corner and eliminate one row or column per step (LeetCode 240)." }],
    hints: ["Map flat index mid to row = mid // n and col = mid % n."],
  },
  inputFields: [
    { key: "matrix", label: "matrix (JSON 2D)", type: "string", placeholder: "[[1,3,5,7],[10,11,16,20],[23,30,34,60]]" },
    { key: "target", label: "target", type: "number", placeholder: "3" },
  ],
  validateInput: (input) => (Array.isArray(input.matrix) && input.matrix.length > 0 ? null : "Provide a non-empty 2D matrix."),
  examples: [
    { name: "Found (3)", inputLabel: "3×4, target=3", input: { matrix: [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target: 3 }, expectedOutput: true },
    { name: "Missing (13)", inputLabel: "3×4, target=13", input: { matrix: [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target: 13 }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "flat-bs",
      name: "Flattened Binary Search",
      isOptimal: true,
      timeComplexity: "O(log(m · n))",
      spaceComplexity: "O(1)",
      intuition: ["Binary search 0..m*n-1 using (mid / n, mid % n)."],
      steps: ["Set l = 0, r = m*n - 1.", "Compute mid and (row, col).", "Shrink l or r until found or empty."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["l", "r", "mid", "(r,c)", "val"],
      simulate: (input) => {
        const mat = (Array.isArray(input.matrix) ? input.matrix : [[1,3,5,7],[10,11,16,20],[23,30,34,60]]) as number[][];
        const target = Number(input.target ?? 3);
        const m = mat.length, n = mat[0].length;
        let l = 0, r = m * n - 1;
        const sb = new StepBuilder();

        while (l <= r) {
          const mid = l + Math.floor((r - l) / 2);
          const row = Math.floor(mid / n);
          const col = mid % n;
          const val = mat[row][col];
          if (val === target) {
            sb.add({
              operation: `Found ${target} at (${row},${col})`,
              javaLines: [6, 7, 8],
              pythonLines: [6, 7, 8],
              variables: { l, r, mid, row, col, val, target, result: true },
              pointers: { l, mid, r },
              dataStructures: { grid: mat, gridTitle: `mid=${mid} → (${row},${col})` },
              highlights: [{ target: "cell", key: `${row},${col}`, color: "green", label: String(val) }],
              condition: `${val} == ${target}`,
              conditionResult: true,
              explanation: `matrix[${row}][${col}] = ${val} equals target ${target} — return true.`,
              output: true,
              isOutputStep: true,
              dryRun: { l, r, mid, "(r,c)": `(${row},${col})`, val },
            });
            return sb.build();
          }
          sb.add({
            operation: val < target ? `${val} < ${target} → l=mid+1` : `${val} > ${target} → r=mid-1`,
            javaLines: val < target ? [9] : [10],
            pythonLines: val < target ? [9] : [10],
            variables: { l, r, mid, row, col, val, target },
            pointers: { l, mid, r },
            dataStructures: { grid: mat, gridTitle: `mid=${mid} → (${row},${col})` },
            highlights: [{ target: "cell", key: `${row},${col}`, color: "blue", label: String(val) }],
            condition: `${val} < ${target}`,
            conditionResult: val < target,
            explanation: val < target ? `${val} < ${target}: search right half.` : `${val} > ${target}: search left half.`,
            isIterationBoundary: true,
            dryRun: { l, r, mid, "(r,c)": `(${row},${col})`, val },
          });
          if (val < target) l = mid + 1;
          else r = mid - 1;
        }

        sb.add({
          operation: "Not found → false",
          javaLines: [12],
          pythonLines: [11],
          variables: { target, result: false },
          dataStructures: { grid: mat, gridTitle: "Search exhausted" },
          explanation: `Target ${target} is not in the matrix — return false.`,
          output: false,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
