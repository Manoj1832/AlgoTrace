import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public void gameOfLife(int[][] board) {
        int m = board.length, n = board[0].length;
        int[][] next = new int[m][n];
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                int live = 0;
                for (int dr = -1; dr <= 1; dr++)
                    for (int dc = -1; dc <= 1; dc++)
                        if ((dr != 0 || dc != 0) && r+dr >= 0 && r+dr < m && c+dc >= 0 && c+dc < n)
                            live += board[r+dr][c+dc];
                if (board[r][c] == 1 && (live == 2 || live == 3)) next[r][c] = 1;
                if (board[r][c] == 0 && live == 3) next[r][c] = 1;
            }
        }
        for (int r = 0; r < m; r++) board[r] = next[r];
    }
}`;

const PYTHON = `class Solution:
    def gameOfLife(self, board: list[list[int]]) -> None:
        m, n = len(board), len(board[0])
        nxt = [[0] * n for _ in range(m)]
        for r in range(m):
            for c in range(n):
                live = sum(
                    board[r+dr][c+dc]
                    for dr in (-1, 0, 1) for dc in (-1, 0, 1)
                    if (dr or dc) and 0 <= r+dr < m and 0 <= c+dc < n
                )
                if (board[r][c] == 1 and live in (2, 3)) or (board[r][c] == 0 and live == 3):
                    nxt[r][c] = 1
        board[:] = nxt`;

export const gameOfLifeProblem: ProblemDefinition = {
  id: 289,
  slug: "game-of-life",
  title: "Game of Life",
  difficulty: "Medium",
  category: "matrix",
  pattern: "8-Neighbor Cellular Automaton",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/game-of-life/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/game-of-life/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0289.Game%20of%20Life" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/289/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/game-of-life" },
  ],
  explanation: {
    problem: "Compute the next generation of Conway's Game of Life simultaneously for every cell using its 8 neighbors.",
    intuition: [
      "Count live neighbors in the 3×3 region around (r, c), excluding itself.",
      "Live cell survives with 2 or 3 live neighbors; dead cell reproduces with exactly 3.",
      "Write to next state first so updates do not interfere with neighbor counts.",
    ],
    whyItWorks: "Separating reads from writes guarantees simultaneous state transitions.",
    commonMistake: ["Overwriting board[r][c] directly corrupts neighbor counts of later cells."],
    edgeCases: ["Corner and edge cells have fewer than 8 neighbors"],
    followUps: [{ question: "How to do it in place with O(1) space?", answer: "Encode transition states (e.g. 2 = was alive now dead, 3 = was dead now alive) and finalize in pass 2." }],
    hints: ["Count all 8 surrounding cells before committing changes."],
  },
  inputFields: [{ key: "board", label: "board (JSON 2D binary)", type: "string", placeholder: "[[0,1,0],[0,0,1],[1,1,1],[0,0,0]]" }],
  validateInput: (input) => (Array.isArray(input.board) && input.board.length > 0 ? null : "Provide a binary 2D board."),
  examples: [
    { name: "Glider Step", inputLabel: "4×3 board", input: { board: [[0,1,0],[0,0,1],[1,1,1],[0,0,0]] }, expectedOutput: [[0,0,0],[1,0,1],[0,1,1],[0,1,0]] },
  ],
  approaches: [
    {
      id: "neighbor-count",
      name: "Simultaneous Next Board",
      isOptimal: true,
      timeComplexity: "O(m · n)",
      spaceComplexity: "O(m · n)",
      intuition: ["Count 8 neighbors from current board; write result to next board."],
      steps: ["For each cell, count live neighbors.", "Apply survival/reproduction rules.", "Commit next generation."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["cell", "cur", "live", "next"],
      simulate: (input) => {
        const board = (Array.isArray(input.board) ? input.board : [[0,1,0],[0,0,1],[1,1,1],[0,0,0]]).map((r) => [...(r as number[]).map(Number)]);
        const m = board.length, n = board[0].length;
        const next = Array.from({ length: m }, () => Array(n).fill(0));
        const sb = new StepBuilder();

        sb.add({
          operation: "Initial generation",
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { m, n },
          dataStructures: { grid: board.map((r) => [...r]), gridTitle: "Current Generation" },
          explanation: "Count 8 neighbors per cell using the unmodified current generation.",
          dryRun: { cell: "-", cur: "-", live: "-", next: "-" },
        });

        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            let live = 0;
            const neighs: { target: "cell"; key: string; color: "yellow" }[] = [];
            for (let dr = -1; dr <= 1; dr++) {
              for (let dc = -1; dc <= 1; dc++) {
                if ((dr !== 0 || dc !== 0) && r + dr >= 0 && r + dr < m && c + dc >= 0 && c + dc < n) {
                  live += board[r + dr][c + dc];
                  neighs.push({ target: "cell", key: `${r + dr},${c + dc}`, color: "yellow" });
                }
              }
            }
            const nx = (board[r][c] === 1 && (live === 2 || live === 3)) || (board[r][c] === 0 && live === 3) ? 1 : 0;
            next[r][c] = nx;
            sb.add({
              operation: `(${r},${c}): ${board[r][c]} → ${nx}`,
              javaLines: [12, 13],
              pythonLines: [12, 13],
              variables: { r, c, cur: board[r][c], live, next: nx },
              dataStructures: { grid: board.map((row) => [...row]), gridTitle: `Cell (${r},${c}) live=${live}` },
              highlights: [...neighs, { target: "cell", key: `${r},${c}`, color: nx === 1 ? "green" : "red", label: String(nx) }],
              explanation: `Cell (${r},${c})=${board[r][c]} has ${live} live neighbor(s) → next state is ${nx}.`,
              isIterationBoundary: true,
              dryRun: { cell: `(${r},${c})`, cur: board[r][c], live, next: nx },
            });
          }
        }

        sb.add({
          operation: "Commit generation",
          javaLines: [16],
          pythonLines: [14],
          variables: { result: next },
          dataStructures: { grid: next, gridTitle: "Next Generation" },
          explanation: "Committed next generation simultaneously.",
          output: next,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
