import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const ISLANDS_JAVA = `class Solution {
    public int numIslands(char[][] grid) {
        int count = 0;
        for (int r = 0; r < grid.length; r++) {
            for (int c = 0; c < grid[0].length; c++) {
                if (grid[r][c] == '1') {
                    count++;
                    dfs(grid, r, c);
                }
            }
        }
        return count;
    }

    private void dfs(char[][] grid, int r, int c) {
        if (r < 0 || c < 0 || r >= grid.length || c >= grid[0].length || grid[r][c] != '1') {
            return;
        }
        grid[r][c] = '0';
        dfs(grid, r + 1, c);
        dfs(grid, r - 1, c);
        dfs(grid, r, c + 1);
        dfs(grid, r, c - 1);
    }
}`;

const ISLANDS_PYTHON = `class Solution:
    def numIslands(self, grid: list[list[str]]) -> int:
        rows, cols = len(grid), len(grid[0])
        count = 0

        def dfs(r: int, c: int) -> None:
            if r < 0 or c < 0 or r >= rows or c >= cols or grid[r][c] != "1":
                return
            grid[r][c] = "0"
            dfs(r + 1, c)
            dfs(r - 1, c)
            dfs(r, c + 1)
            dfs(r, c - 1)

        for r in range(rows):
            for c in range(cols):
                if grid[r][c] == "1":
                    count += 1
                    dfs(r, c)
        return count`;

export const numberOfIslandsProblem: ProblemDefinition = {
  id: 200,
  slug: "number-of-islands",
  title: "Number of Islands",
  difficulty: "Medium",
  category: "graph-general",
  pattern: "Grid DFS Flood Fill",
  visualizer: "graph",
  leetcodeUrl: "https://leetcode.com/problems/number-of-islands/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/number-of-islands/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0200.Number%20of%20Islands" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/200/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/count-number-of-islands" },
  ],
  explanation: {
    problem:
      "Given an m x n grid of '1's (land) and '0's (water), count the number of islands. An island is formed by connecting adjacent land cells horizontally or vertically.",
    intuition: [
      "Every time you scan an unvisited '1', you discovered a brand-new island.",
      "Run DFS from that cell to sink (mark as '0') the entire connected component.",
      "Continue scanning so you never count the same island twice.",
    ],
    whyItWorks:
      "Flood-fill marks every cell in a connected component as visited once, so each cell is processed O(1) times across the entire algorithm.",
    commonMistake: [
      "Checking diagonals (islands only connect 4-directionally: up, down, left, right).",
      "Forgetting bounds checks before reading grid[r][c].",
    ],
    edgeCases: [
      "All water ('0') → return 0",
      "All land ('1') → return 1",
      "Single cell grid",
    ],
    followUps: [
      {
        question: "What if you are not allowed to modify the input grid?",
        answer: "Keep a separate boolean[][] visited matrix of size m x n.",
      },
      {
        question: "How would you avoid stack overflow on a huge grid?",
        answer: "Use iterative BFS with a queue instead of recursive DFS.",
      },
    ],
    hints: [
      "When you hit a '1', increment count and explore all reachable '1' neighbors.",
      "Mark visited land cells as '0' so you don't revisit them.",
    ],
  },
  inputFields: [
    {
      key: "grid",
      label: "grid (rows of 0 and 1)",
      type: "char-matrix",
      placeholder: "11000\n11000\n00100\n00011",
      helper: "One row per line using 1 (land) and 0 (water).",
    },
  ],
  validateInput: (input) => {
    const grid = input.grid as string[][];
    if (!Array.isArray(grid) || grid.length === 0 || grid[0].length === 0) {
      return "Enter a non-empty grid.";
    }
    if (grid.length > 6 || grid[0].length > 8) {
      return "Keep grid size <= 6x8 for readable visualization.";
    }
    return null;
  },
  examples: [
    {
      name: "3 Islands",
      inputLabel: "4×5 grid (3 islands)",
      input: {
        grid: [
          ["1", "1", "0", "0", "0"],
          ["1", "1", "0", "0", "0"],
          ["0", "0", "1", "0", "0"],
          ["0", "0", "0", "1", "1"],
        ],
      },
      expectedOutput: 3,
    },
    {
      name: "All Water",
      inputLabel: "2×3 grid (0 islands)",
      input: {
        grid: [
          ["0", "0", "0"],
          ["0", "0", "0"],
        ],
      },
      expectedOutput: 0,
    },
    {
      name: "Single Island",
      inputLabel: "3×3 grid (1 island)",
      input: {
        grid: [
          ["1", "1", "1"],
          ["0", "1", "0"],
          ["1", "1", "1"],
        ],
      },
      expectedOutput: 1,
    },
  ],
  approaches: [
    {
      id: "dfs-flood-fill",
      name: "DFS Flood Fill",
      isOptimal: true,
      timeComplexity: "O(m × n)",
      spaceComplexity: "O(m × n)",
      intuition: [
        "Scan every cell; increment count on each unvisited '1'.",
        "Sink the connected island using 4-directional DFS.",
      ],
      steps: [
        "Initialize count = 0.",
        "Loop through every cell (r, c).",
        "If grid[r][c] == '1', increment count and call dfs(r, c).",
        "In dfs: mark cell '0' and recurse down, up, right, left.",
        "Return count.",
      ],
      javaCode: ISLANDS_JAVA,
      pythonCode: ISLANDS_PYTHON,
      dryRunColumns: ["r,c", "action", "islands"],
      simulate: (input) => {
        const raw = (input.grid as string[][]) ?? [];
        const grid = raw.map((row) => [...row]);
        const rows = grid.length;
        const cols = grid[0]?.length ?? 0;
        const sb = new StepBuilder();
        let count = 0;

        sb.add({
          operation: "Initialize Grid Scan",
          javaLines: [3],
          pythonLines: [4],
          variables: { rows, cols, count },
          dataStructures: { grid, gridTitle: "Island Grid ('1'=land, '0'=water/sunk)" },
          explanation: "Start scanning grid top-left to bottom-right for land ('1').",
          dryRun: { "r,c": "-", action: "init", islands: 0 },
        });

        const dfs = (r: number, c: number) => {
          if (r < 0 || c < 0 || r >= rows || c >= cols || grid[r][c] !== "1") {
            return;
          }
          grid[r][c] = "0";
          sb.add({
            operation: `Sink Land (${r}, ${c})`,
            javaLines: [19],
            pythonLines: [9],
            variables: { r, c, count },
            dataStructures: { grid, gridTitle: "Island Grid ('1'=land, '0'=water/sunk)" },
            highlights: [{ target: "cell", key: `${r},${c}`, color: "orange", label: "sink" }],
            explanation: `DFS visits (${r}, ${c}), marks it '0' (sunk), and checks 4 neighbors.`,
            dryRun: { "r,c": `${r},${c}`, action: "sink", islands: count },
          });
          dfs(r + 1, c);
          dfs(r - 1, c);
          dfs(r, c + 1);
          dfs(r, c - 1);
        };

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (grid[r][c] === "1") {
              count++;
              sb.add({
                operation: `Found Island #${count}`,
                javaLines: [6, 7, 8],
                pythonLines: [17, 18, 19],
                variables: { r, c, count },
                dataStructures: { grid, gridTitle: "Island Grid ('1'=land, '0'=water/sunk)" },
                highlights: [{ target: "cell", key: `${r},${c}`, color: "green", label: `#${count}` }],
                condition: `grid[${r}][${c}] == '1'`,
                conditionResult: true,
                explanation: `New island #${count} found at (${r}, ${c}). Start DFS flood fill.`,
                isIterationBoundary: true,
                dryRun: { "r,c": `${r},${c}`, action: `new island #${count}`, islands: count },
              });
              dfs(r, c);
            }
          }
        }

        sb.add({
          operation: "Return Total Islands",
          javaLines: [12],
          pythonLines: [20],
          variables: { count },
          dataStructures: { grid, gridTitle: "Island Grid ('1'=land, '0'=water/sunk)" },
          explanation: `Scan complete. Total islands found: ${count}.`,
          output: count,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
