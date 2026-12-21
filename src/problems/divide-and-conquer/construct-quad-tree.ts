import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public Node construct(int[][] grid) {
        return build(grid, 0, 0, grid.length);
    }
    private Node build(int[][] g, int r, int c, int size) {
        boolean same = true;
        for (int i = r; i < r + size; i++)
            for (int j = c; j < c + size; j++)
                if (g[i][j] != g[r][c]) { same = false; break; }
        if (same) return new Node(g[r][c] == 1, true);
        int h = size / 2;
        return new Node(true, false,
            build(g, r, c, h), build(g, r, c + h, h),
            build(g, r + h, c, h), build(g, r + h, c + h, h));
    }
}`;

const PYTHON = `class Solution:
    def construct(self, grid: list[list[int]]) -> Node:
        def build(r: int, c: int, size: int) -> Node:
            first = grid[r][c]
            if all(grid[i][j] == first for i in range(r, r + size) for j in range(c, c + size)):
                return Node(bool(first), True, None, None, None, None)
            h = size // 2
            return Node(True, False,
                build(r, c, h), build(r, c + h, h),
                build(r + h, c, h), build(r + h, c + h, h))
        return build(0, 0, len(grid))`;

export const quadTreeProblem: ProblemDefinition = {
  id: 427,
  slug: "construct-quad-tree",
  title: "Construct Quad Tree",
  difficulty: "Medium",
  category: "divide-and-conquer",
  pattern: "4-Quadrant Grid Recursion",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/construct-quad-tree/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/construct-quad-tree/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0400-0499/0427.Construct%20Quad%20Tree" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/427/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/construct-quad-tree" },
  ],
  explanation: {
    problem: "Compress an n × n binary grid into a Quad Tree where uniform regions become leaves.",
    intuition: ["Check whether all cells in the current size × size block share the same value.", "If uniform, return a leaf node with that value.", "Otherwise split into 4 equal quadrants (TL, TR, BL, BR) and recurse."],
    whyItWorks: "Recursively halving power-of-two squares collapses uniform blocks into single leaf nodes.",
    commonMistake: ["Passing size - 1 instead of size / 2 when recursing into quadrants."],
    edgeCases: ["All-0 or all-1 grid collapses into a single root leaf"],
    followUps: [{ question: "Optimize uniformity checks?", answer: "Merge bottom-up: if all 4 child nodes are leaves with equal val, collapse them into one leaf." }],
    hints: ["Check uniformity; if mixed, split into 4 quadrants of size // 2."],
  },
  inputFields: [{ key: "grid", label: "grid (n×n binary JSON)", type: "string", placeholder: "[[0,1],[1,0]]" }],
  validateInput: (input) => (Array.isArray(input.grid) && input.grid.length > 0 ? null : "Provide a square binary grid."),
  examples: [
    { name: "Mixed 2×2", inputLabel: "[[0,1],[1,0]]", input: { grid: [[0, 1], [1, 0]] }, expectedOutput: [[0, 1], [1, 0], [1, 1], [1, 1], [1, 0]] },
  ],
  approaches: [
    {
      id: "quad-dc",
      name: "Top-Down Quad Split",
      isOptimal: true,
      timeComplexity: "O(n² log n)",
      spaceComplexity: "O(log n)",
      intuition: ["Check block uniformity, else split into 4 quadrants."],
      steps: ["Test if subgrid is uniform.", "If yes, emit leaf node.", "Else recurse on TL, TR, BL, BR."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["region", "size", "type"],
      simulate: (input) => {
        const grid = (Array.isArray(input.grid) ? input.grid : [[0, 1], [1, 0]]) as number[][];
        const sb = new StepBuilder();
        const levelOrder: number[][] = [];

        const build = (r: number, c: number, size: number) => {
          const first = grid[r][c];
          let same = true;
          for (let i = r; i < r + size; i++) {
            for (let j = c; j < c + size; j++) {
              if (grid[i][j] !== first) same = false;
            }
          }
          if (same) {
            levelOrder.push([1, first]);
            sb.add({
              operation: `Leaf (${r},${c}) size=${size} val=${first}`,
              javaLines: [10],
              pythonLines: [6],
              variables: { r, c, size, val: first, isLeaf: true },
              dataStructures: { grid, gridTitle: `Leaf val=${first}` },
              highlights: [{ target: "cell", key: `${r},${c}`, color: "green", label: `L:${first}` }],
              explanation: `Uniform ${size}×${size} region at (${r},${c}) → leaf(${first}).`,
              isIterationBoundary: true,
              dryRun: { region: `(${r},${c})`, size, type: `leaf(${first})` },
            });
            return;
          }
          levelOrder.push([0, 1]);
          sb.add({
            operation: `Split (${r},${c}) size=${size}`,
            javaLines: [11, 12],
            pythonLines: [7, 8],
            variables: { r, c, size, isLeaf: false },
            dataStructures: { grid, gridTitle: `Split into 4 quadrants` },
            highlights: [{ target: "cell", key: `${r},${c}`, color: "blue", label: "split" }],
            explanation: `Mixed ${size}×${size} block at (${r},${c}) → split into 4 quadrants of size ${size / 2}.`,
            isIterationBoundary: true,
            dryRun: { region: `(${r},${c})`, size, type: "internal" },
          });
          const h = Math.floor(size / 2);
          build(r, c, h);
          build(r, c + h, h);
          build(r + h, c, h);
          build(r + h, c + h, h);
        };

        build(0, 0, grid.length);
        sb.add({
          operation: "Return Quad Tree",
          javaLines: [3],
          pythonLines: [11],
          variables: { result: levelOrder },
          dataStructures: { grid, gridTitle: "Quad Tree Complete" },
          explanation: `Constructed ${levelOrder.length} Quad Tree node(s).`,
          output: levelOrder,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
