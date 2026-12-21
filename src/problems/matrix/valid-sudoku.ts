import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean isValidSudoku(char[][] board) {
        Set<String> seen = new HashSet<>();
        for (int r = 0; r < 9; r++) {
            for (int c = 0; c < 9; c++) {
                char v = board[r][c];
                if (v == '.') continue;
                if (!seen.add(v + "r" + r) || !seen.add(v + "c" + c) || !seen.add(v + "b" + (r/3) + (c/3))) {
                    return false;
                }
            }
        }
        return true;
    }
}`;

const PYTHON = `class Solution:
    def isValidSudoku(self, board: list[list[str]]) -> bool:
        seen: set[str] = set()
        for r in range(9):
            for c in range(9):
                v = board[r][c]
                if v == '.':
                    continue
                keys = ((v, 'r', r), (v, 'c', c), (v, 'b', r // 3, c // 3))
                if any(k in seen for k in keys):
                    return False
                seen.update(keys)
        return True`;

const SAMPLE_BOARD = [
  ["5","3",".",".","7",".",".",".","."],
  ["6",".",".","1","9","5",".",".","."],
  [".","9","8",".",".",".",".","6","."],
  ["8",".",".",".","6",".",".",".","3"],
  ["4",".",".","8",".","3",".",".","1"],
  ["7",".",".",".","2",".",".",".","6"],
  [".","6",".",".",".",".","2","8","."],
  [".",".",".","4","1","9",".",".","5"],
  [".",".",".",".","8",".",".","7","9"],
];

export const validSudokuProblem: ProblemDefinition = {
  id: 36,
  slug: "valid-sudoku",
  title: "Valid Sudoku",
  difficulty: "Medium",
  category: "matrix",
  pattern: "Row / Col / 3×3 Box HashSet",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/valid-sudoku/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/valid-sudoku/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0036.Valid%20Sudoku" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/36/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/valid-sudoku" },
  ],
  explanation: {
    problem: "Determine if a partially filled 9×9 Sudoku board is valid (no duplicate digits in any row, column, or 3×3 box).",
    intuition: [
      "Track seen digits per row, column, and 3×3 sub-box (r/3, c/3).",
      "Skip empty '.' cells.",
      "If any digit collides in its row, column, or box, return false immediately.",
    ],
    whyItWorks: "Checking all three constraints in one pass validates the board in O(81) = O(1) time.",
    commonMistake: ["Using the wrong box index formula — must be (r / 3, c / 3)."],
    edgeCases: ["A valid board is not necessarily solvable"],
    followUps: [{ question: "How to optimize memory further?", answer: "Use three int[9] bitmasks instead of a HashSet of strings." }],
    hints: ["Identify each 3×3 box with (r // 3, c // 3)."],
  },
  inputFields: [{ key: "board", label: "board (9×9 JSON)", type: "string", placeholder: "9x9 board" }],
  validateInput: (input) => (Array.isArray(input.board) && input.board.length === 9 ? null : "Provide a 9×9 Sudoku board."),
  examples: [
    { name: "Valid Board", inputLabel: "9×9 Sudoku", input: { board: SAMPLE_BOARD }, expectedOutput: true },
  ],
  approaches: [
    {
      id: "hashset",
      name: "Row/Col/Box Set",
      isOptimal: true,
      timeComplexity: "O(1)",
      spaceComplexity: "O(1)",
      intuition: ["Encode (digit, row), (digit, col), and (digit, box) keys in one set."],
      steps: ["Scan each cell (r, c).", "Skip '.'.", "Check row, col, and box collisions.", "Return true if none collide."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["cell", "val", "box", "status"],
      simulate: (input) => {
        const board = (Array.isArray(input.board) ? input.board : SAMPLE_BOARD) as string[][];
        const sb = new StepBuilder();
        const seen = new Set<string>();
        const okCells: { target: "cell"; key: string; color: "green" }[] = [];

        sb.add({
          operation: "Initialize seen set",
          javaLines: [3],
          pythonLines: [3],
          variables: { checked: 0 },
          dataStructures: { grid: board, gridTitle: "9×9 Sudoku Board" },
          explanation: "Scan all non-empty cells and verify row, column, and 3×3 box uniqueness.",
          dryRun: { cell: "-", val: "-", box: "-", status: "init" },
        });

        let shown = 0;
        for (let r = 0; r < 9; r++) {
          for (let c = 0; c < 9; c++) {
            const v = board[r][c];
            if (v === ".") continue;
            const box = `(${Math.floor(r / 3)},${Math.floor(c / 3)})`;
            const rk = `${v}r${r}`, ck = `${v}c${c}`, bk = `${v}b${box}`;
            const conflict = seen.has(rk) || seen.has(ck) || seen.has(bk);
            if (conflict) {
              sb.add({
                operation: `Conflict '${v}' at (${r},${c})`,
                javaLines: [8, 9],
                pythonLines: [10, 11],
                variables: { r, c, val: v, box, result: false },
                dataStructures: { grid: board, gridTitle: `Conflict in box ${box}` },
                highlights: [{ target: "cell", key: `${r},${c}`, color: "red", label: "dup" }],
                condition: `duplicate '${v}'`,
                conditionResult: true,
                explanation: `Digit '${v}' at (${r}, ${c}) duplicates in its row, column, or box ${box} — return false.`,
                output: false,
                isOutputStep: true,
                dryRun: { cell: `(${r},${c})`, val: v, box, status: "CONFLICT" },
              });
              return sb.build();
            }
            seen.add(rk); seen.add(ck); seen.add(bk);
            okCells.push({ target: "cell", key: `${r},${c}`, color: "green" });
            if (shown < 12) {
              shown++;
              sb.add({
                operation: `Check (${r},${c})='${v}'`,
                javaLines: [8],
                pythonLines: [9, 12],
                variables: { r, c, val: v, box, checked: okCells.length },
                dataStructures: { grid: board, gridTitle: `Sudoku Box ${box}` },
                highlights: [...okCells.slice(-8), { target: "cell", key: `${r},${c}`, color: "blue", label: v }],
                explanation: `Digit '${v}' at (${r}, ${c}) is unique in row ${r}, col ${c}, box ${box}.`,
                isIterationBoundary: true,
                dryRun: { cell: `(${r},${c})`, val: v, box, status: "ok" },
              });
            }
          }
        }

        sb.add({
          operation: "Return true",
          javaLines: [13],
          pythonLines: [13],
          variables: { checked: okCells.length, result: true },
          dataStructures: { grid: board, gridTitle: "Valid Sudoku" },
          highlights: okCells.slice(-16),
          explanation: `All ${okCells.length} filled digits satisfy row, column, and 3×3 box constraints.`,
          output: true,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
