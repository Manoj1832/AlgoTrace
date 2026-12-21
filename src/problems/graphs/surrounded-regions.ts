import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public void solve(char[][] board) {
        int m = board.length, n = board[0].length;
        for (int r = 0; r < m; r++) { dfs(board, r, 0); dfs(board, r, n - 1); }
        for (int c = 0; c < n; c++) { dfs(board, 0, c); dfs(board, m - 1, c); }
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                board[r][c] = board[r][c] == 'O' ? 'X' : (board[r][c] == 'T' ? 'O' : 'X');
    }
    private void dfs(char[][] b, int r, int c) {
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != 'O') return;
        b[r][c] = 'T';
        dfs(b, r + 1, c); dfs(b, r - 1, c); dfs(b, r, c + 1); dfs(b, r, c - 1);
    }
}`;

const PYTHON = `class Solution:
    def solve(self, board: list[list[str]]) -> None:
        m, n = len(board), len(board[0])
        def dfs(r, c):
            if r < 0 or c < 0 or r >= m or c >= n or board[r][c] != 'O': return
            board[r][c] = 'T'
            for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)): dfs(r + dr, c + dc)
        for r in range(m): dfs(r, 0); dfs(r, n - 1)
        for c in range(n): dfs(0, c); dfs(m - 1, c)
        for r in range(m):
            for c in range(n):
                board[r][c] = 'O' if board[r][c] == 'T' else 'X'`;

export const surroundedRegionsProblem: ProblemDefinition = {
  id: 130,
  slug: "surrounded-regions",
  title: "Surrounded Regions",
  difficulty: "Medium",
  category: "graph-general",
  pattern: "Border-First Flood Fill",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/surrounded-regions/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/surrounded-regions/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0130.Surrounded%20Regions" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/130/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/surrounded-regions" },
  ],
  explanation: {
    problem: "Capture all 'O' regions completely surrounded by 'X' by flipping them to 'X' in place.",
    intuition: ["Any 'O' connected to the border cannot be captured.", "Flood-fill from all border 'O' cells and temporarily mark them 'T'.", "Flip remaining 'O' → 'X' (captured) and restore 'T' → 'O' (safe)."],
    whyItWorks: "Reversing the question (mark safe border-connected regions) avoids checking full enclosure for every region.",
    commonMistake: ["Scanning only interior cells misses border-connected chains reaching inward."],
    edgeCases: ["All 'X' or all 'O' boards"],
    followUps: [{ question: "Iterative option?", answer: "Seed a BFS queue with every border 'O'." }],
    hints: ["Start DFS from border 'O' cells and mark them 'T' first."],
  },
  inputFields: [{ key: "board", label: "board (JSON 2D)", type: "string", placeholder: '[["X","X","X","X"],["X","O","O","X"],["X","X","O","X"],["X","O","X","X"]]' }],
  validateInput: (input) => (Array.isArray(input.board) && input.board.length > 0 ? null : "Provide a 2D board."),
  examples: [
    {
      name: "Standard 4×4",
      inputLabel: "4×4 board",
      input: { board: [["X","X","X","X"],["X","O","O","X"],["X","X","O","X"],["X","O","X","X"]] },
      expectedOutput: [["X","X","X","X"],["X","X","X","X"],["X","X","X","X"],["X","O","X","X"]],
    },
  ],
  approaches: [
    {
      id: "border-dfs",
      name: "Border Flood Fill",
      isOptimal: true,
      timeComplexity: "O(m · n)",
      spaceComplexity: "O(m · n)",
      intuition: ["Protect border-connected 'O' cells with marker 'T'."],
      steps: ["DFS from border 'O' cells marking 'T'.", "Flip remaining 'O' to 'X'.", "Restore 'T' to 'O'."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["phase", "cell", "action"],
      simulate: (input) => {
        const b = (Array.isArray(input.board) ? input.board : [["X","X","X","X"],["X","O","O","X"],["X","X","O","X"],["X","O","X","X"]]).map((r) => [...(r as string[])]);
        const m = b.length, n = b[0].length;
        const sb = new StepBuilder();
        const clone = () => b.map((r) => [...r]);

        const dfs = (r: number, c: number) => {
          if (r < 0 || c < 0 || r >= m || c >= n || b[r][c] !== "O") return;
          b[r][c] = "T";
          sb.add({
            operation: `Mark safe (${r},${c}) → 'T'`,
            javaLines: [12],
            pythonLines: [6],
            variables: { r, c },
            dataStructures: { grid: clone(), gridTitle: "Phase 1: Mark Safe Border 'O'" },
            highlights: [{ target: "cell", key: `${r},${c}`, color: "purple", label: "T" }],
            explanation: `Cell (${r},${c}) connects to border — mark 'T' so it won't be captured.`,
            isIterationBoundary: true,
            dryRun: { phase: "mark", cell: `(${r},${c})`, action: "O→T" },
          });
          dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1);
        };

        for (let r = 0; r < m; r++) { dfs(r, 0); dfs(r, n - 1); }
        for (let c = 0; c < n; c++) { dfs(0, c); dfs(m - 1, c); }

        const flipped: { target: "cell"; key: string; color: "orange" }[] = [];
        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            if (b[r][c] === "O") {
              b[r][c] = "X";
              flipped.push({ target: "cell", key: `${r},${c}`, color: "orange" });
              sb.add({
                operation: `Capture (${r},${c}): 'O' → 'X'`,
                javaLines: [8],
                pythonLines: [12],
                variables: { r, c, captured: flipped.length },
                dataStructures: { grid: clone(), gridTitle: "Phase 2: Capture Surrounded 'O'" },
                highlights: [{ target: "cell", key: `${r},${c}`, color: "orange", label: "X" }],
                explanation: `(${r},${c}) cannot reach border — flip 'O' to 'X'.`,
                isIterationBoundary: true,
                dryRun: { phase: "capture", cell: `(${r},${c})`, action: "O→X" },
              });
            } else if (b[r][c] === "T") {
              b[r][c] = "O";
              sb.add({
                operation: `Restore (${r},${c}): 'T' → 'O'`,
                javaLines: [8],
                pythonLines: [12],
                variables: { r, c },
                dataStructures: { grid: clone(), gridTitle: "Phase 2: Restore Safe 'T'" },
                highlights: [{ target: "cell", key: `${r},${c}`, color: "green", label: "O" }],
                explanation: `(${r},${c}) was protected — restore 'T' back to 'O'.`,
                dryRun: { phase: "restore", cell: `(${r},${c})`, action: "T→O" },
              });
            }
          }
        }
        sb.add({
          operation: "Return updated board",
          javaLines: [8],
          pythonLines: [12],
          variables: { captured: flipped.length, result: clone() },
          dataStructures: { grid: clone(), gridTitle: "Final Board" },
          highlights: flipped,
          explanation: `Captured ${flipped.length} surrounded 'O' cell(s) and restored safe 'T' → 'O'.`,
          output: clone(),
          isOutputStep: true,
          dryRun: { phase: "done", cell: "all", action: `flip ${flipped.length}` },
        });
        return sb.build();
      },
    },
  ],
};
