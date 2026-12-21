import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    private int count = 0;
    public int totalNQueens(int n) {
        dfs(0, n, new boolean[n], new boolean[2 * n], new boolean[2 * n]);
        return count;
    }
    private void dfs(int r, int n, boolean[] cols, boolean[] d1, boolean[] d2) {
        if (r == n) { count++; return; }
        for (int c = 0; c < n; c++) {
            int a = r - c + n, b = r + c;
            if (cols[c] || d1[a] || d2[b]) continue;
            cols[c] = d1[a] = d2[b] = true;
            dfs(r + 1, n, cols, d1, d2);
            cols[c] = d1[a] = d2[b] = false;
        }
    }
}`;

const PYTHON = `class Solution:
    def totalNQueens(self, n: int) -> int:
        cols, d1, d2 = set(), set(), set()
        def dfs(r: int) -> int:
            if r == n: return 1
            total = 0
            for c in range(n):
                if c in cols or (r - c) in d1 or (r + c) in d2: continue
                cols.add(c); d1.add(r - c); d2.add(r + c)
                total += dfs(r + 1)
                cols.remove(c); d1.remove(r - c); d2.remove(r + c)
            return total
        return dfs(0)`;

export const nQueensIIProblem: ProblemDefinition = {
  id: 52,
  slug: "n-queens-ii",
  title: "N-Queens II",
  difficulty: "Hard",
  category: "backtracking",
  pattern: "Row-by-Row Board Backtracking",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/n-queens-ii/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/n-queens-ii/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0052.N-Queens%20II" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/52/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/n-queens-ii" },
  ],
  explanation: {
    problem: "Return the number of distinct ways to place n queens on an n × n chessboard so no two attack each other.",
    intuition: ["Place one queen per row r = 0..n-1.", "Track occupied columns c, main diagonals (r - c), and anti-diagonals (r + c) in O(1).", "Increment count when r == n, then backtrack by clearing the flags."],
    whyItWorks: "Checking column and both diagonal sets eliminates all invalid queen placements immediately.",
    commonMistake: ["Forgetting to add +n offset to main diagonal index (r - c) when using arrays in Java."],
    edgeCases: ["n = 1 → 1", "n = 2, 3 → 0", "n = 4 → 2"],
    followUps: [{ question: "Optimize further?", answer: "Replace sets with three integer bitmasks." }],
    hints: ["Diagonals share constant (r - c) and (r + c)."],
  },
  inputFields: [{ key: "n", label: "n (1..6)", type: "number", placeholder: "4" }],
  validateInput: (input) => (Number(input.n) >= 1 && Number(input.n) <= 6 ? null : "Use n between 1 and 6."),
  examples: [
    { name: "n = 4", inputLabel: "n = 4", input: { n: 4 }, expectedOutput: 2 },
    { name: "n = 1", inputLabel: "n = 1", input: { n: 1 }, expectedOutput: 1 },
  ],
  approaches: [
    {
      id: "n-queens-bt",
      name: "Diagonal Sets BT",
      isOptimal: true,
      timeComplexity: "O(n!)",
      spaceComplexity: "O(n)",
      intuition: ["Track cols, r-c, and r+c to prune attacks in O(1)."],
      steps: ["Base case r == n increments count.", "Try each safe column c.", "Place queen, recurse r+1, remove queen."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["row", "col", "solutions"],
      simulate: (input) => {
        const n = Number(input.n ?? 4);
        const board = Array.from({ length: n }, () => Array(n).fill("."));
        const cols = new Set<number>(), d1 = new Set<number>(), d2 = new Set<number>();
        const sb = new StepBuilder();
        let count = 0;

        const dfs = (r: number) => {
          if (r === n) {
            count++;
            sb.add({
              operation: `Solution #${count}`,
              javaLines: [8],
              pythonLines: [5],
              variables: { count },
              dataStructures: { grid: board.map((row) => [...row]), gridTitle: `Valid Placement #${count}` },
              explanation: `Placed all ${n} queens safely — solution count = ${count}.`,
              isIterationBoundary: true,
              dryRun: { row: r, col: "-", solutions: count },
            });
            return;
          }
          for (let c = 0; c < n; c++) {
            if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue;
            cols.add(c); d1.add(r - c); d2.add(r + c); board[r][c] = "Q";
            dfs(r + 1);
            board[r][c] = "."; cols.delete(c); d1.delete(r - c); d2.delete(r + c);
          }
        };

        dfs(0);
        sb.add({
          operation: `Return ${count}`,
          javaLines: [5],
          pythonLines: [13],
          variables: { result: count },
          dataStructures: { grid: board.map((row) => [...row]), gridTitle: "Done" },
          explanation: `Total distinct solutions for n=${n}: ${count}.`,
          output: count,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
