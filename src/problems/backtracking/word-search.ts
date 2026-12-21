import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean exist(char[][] board, String word) {
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++)
                if (dfs(board, word, r, c, 0)) return true;
        return false;
    }
    private boolean dfs(char[][] b, String w, int r, int c, int i) {
        if (i == w.length()) return true;
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != w.charAt(i)) return false;
        char tmp = b[r][c]; b[r][c] = '#';
        boolean ok = dfs(b, w, r + 1, c, i + 1) || dfs(b, w, r - 1, c, i + 1)
                  || dfs(b, w, r, c + 1, i + 1) || dfs(b, w, r, c - 1, i + 1);
        b[r][c] = tmp;
        return ok;
    }
}`;

const PYTHON = `class Solution:
    def exist(self, board: list[list[str]], word: str) -> bool:
        m, n = len(board), len(board[0])
        def dfs(r: int, c: int, i: int) -> bool:
            if i == len(word): return True
            if r < 0 or c < 0 or r >= m or c >= n or board[r][c] != word[i]: return False
            tmp = board[r][c]; board[r][c] = '#'
            found = (dfs(r+1, c, i+1) or dfs(r-1, c, i+1)
                  or dfs(r, c+1, i+1) or dfs(r, c-1, i+1))
            board[r][c] = tmp
            return found
        return any(dfs(r, c, 0) for r in range(m) for c in range(n))`;

export const wordSearchProblem: ProblemDefinition = {
  id: 79,
  slug: "word-search",
  title: "Word Search",
  difficulty: "Medium",
  category: "backtracking",
  pattern: "Grid Path Backtracking",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/word-search/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/word-search/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0079.Word%20Search" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/79/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/search-for-word" },
  ],
  explanation: {
    problem: "Return true if word exists in the 2D board following horizontally or vertically adjacent cells without reusing any cell.",
    intuition: ["Start DFS from every cell matching word[0].", "Mark visited cell '#' temporarily while exploring 4 directions.", "Restore the original character when backtracking so other paths can use it."],
    whyItWorks: "Backtracking tests every simple path matching word character-by-character.",
    commonMistake: ["Forgetting to restore board[r][c] on failure blocks later valid paths."],
    edgeCases: ["Word longer than total cells → false"],
    followUps: [{ question: "Searching many words at once?", answer: "Insert words into a Trie (Word Search II, #212)." }],
    hints: ["Mark visited cells '#', recurse 4-ways, and restore on return."],
  },
  inputFields: [
    { key: "board", label: "board (JSON 2D)", type: "string", placeholder: '[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]]' },
    { key: "word", label: "word", type: "string", placeholder: "ABCCED" },
  ],
  validateInput: (input) => (Array.isArray(input.board) && typeof input.word === "string" ? null : "Provide board and word."),
  examples: [
    { name: "Found ABCCED", inputLabel: 'word="ABCCED"', input: { board: [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word: "ABCCED" }, expectedOutput: true },
    { name: "Missing ABCB", inputLabel: 'word="ABCB"', input: { board: [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word: "ABCB" }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "grid-dfs",
      name: "Grid DFS Backtracking",
      isOptimal: true,
      timeComplexity: "O(m · n · 3^L)",
      spaceComplexity: "O(L)",
      intuition: ["Explore 4 directions matching word[i], restore cell on backtrack."],
      steps: ["Loop all starting cells.", "Match word[i] and mark cell '#'.", "Recurse N/S/E/W.", "Restore cell on return."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["cell", "idx", "char"],
      simulate: (input) => {
        const b = (Array.isArray(input.board) ? input.board : [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]]).map((r) => [...(r as string[])]);
        const word = typeof input.word === "string" ? input.word : "ABCCED";
        const m = b.length, n = b[0].length;
        const sb = new StepBuilder();
        let foundPath: string[] = [];

        const dfs = (r: number, c: number, i: number, path: string[]): boolean => {
          if (i === word.length) { foundPath = [...path]; return true; }
          if (r < 0 || c < 0 || r >= m || c >= n || b[r][c] !== word[i]) return false;
          const tmp = b[r][c];
          const nextPath = [...path, `${r},${c}`];
          if (sb.build().length < 20) {
            sb.add({
              operation: `Match '${tmp}' at (${r},${c})`,
              javaLines: [11],
              pythonLines: [7],
              variables: { r, c, i, char: tmp },
              dataStructures: { grid: b.map((row) => [...row]), gridTitle: `Match "${word.slice(0, i + 1)}"` },
              highlights: nextPath.map((k) => ({ target: "cell" as const, key: k, color: "blue" as const })),
              explanation: `Matched word[${i}]='${tmp}' at (${r},${c}). Explore neighbors.`,
              isIterationBoundary: true,
              dryRun: { cell: `(${r},${c})`, idx: i, char: tmp },
            });
          }
          b[r][c] = "#";
          const ok = dfs(r + 1, c, i + 1, nextPath) || dfs(r - 1, c, i + 1, nextPath) || dfs(r, c + 1, i + 1, nextPath) || dfs(r, c - 1, i + 1, nextPath);
          b[r][c] = tmp;
          return ok;
        };

        let found = false;
        for (let r = 0; r < m && !found; r++) {
          for (let c = 0; c < n && !found; c++) {
            if (dfs(r, c, 0, [])) found = true;
          }
        }

        sb.add({
          operation: found ? `Found "${word}"` : "Not found",
          javaLines: [found ? 5 : 6],
          pythonLines: [12],
          variables: { result: found },
          dataStructures: { grid: b.map((row) => [...row]), gridTitle: found ? `Matched "${word}"` : `"${word}" Not Found` },
          highlights: foundPath.map((k) => ({ target: "cell" as const, key: k, color: "green" as const })),
          explanation: found ? `Found "${word}" along highlighted path.` : `"${word}" cannot be formed on this board.`,
          output: found,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
