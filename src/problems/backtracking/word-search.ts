import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { wordSearch } from "@/engine/lessons/search";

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
    { key: "board", label: "board (JSON 2D)", type: "json-matrix", placeholder: '[["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]]' },
    { key: "word", label: "word", type: "string", placeholder: "ABCCED" },
  ],
  validateInput: (input) => validateLesson(79, input),
  examples: [
    { name: "Found ABCCED", inputLabel: 'word="ABCCED"', input: { board: [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word: "ABCCED" }, expectedOutput: true },
    { name: "Missing ABCB", inputLabel: 'word="ABCB"', input: { board: [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word: "ABCB" }, expectedOutput: false },
  ],
  approaches: [
    lessonApproach(79, wordSearch, {
      id: "grid-dfs",
      name: "Grid DFS Backtracking",
      isOptimal: true,
      timeComplexity: "O(m · n · 3^L)",
      spaceComplexity: "O(L)",
      intuition: ["Explore 4 directions matching word[i], restore cell on backtrack."],
      steps: ["Loop all starting cells.", "Match word[i] and mark cell '#'.", "Try up, down, left and right until a match.", "Restore cell on return."],
    }),
  ],
};
