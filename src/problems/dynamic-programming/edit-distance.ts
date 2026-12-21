import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { edit } from "@/engine/lessons/prefixes";

export const editDistanceProblem: ProblemDefinition = {
  id: 72,
  slug: "edit-distance",
  title: "Edit Distance",
  difficulty: "Medium",
  category: "multidimensional-dp",
  pattern: "2D Levenshtein DP",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/edit-distance/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/edit-distance/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0072.Edit%20Distance" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/72/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/edit-distance" },
  ],
  explanation: {
    problem: "Return the minimum number of operations (insert, delete, replace) required to convert word1 into word2.",
    intuition: ["dp[i][j] = min edits converting word1[0..i) to word2[0..j).", "If chars match, copy diagonal dp[i-1][j-1] with 0 cost.", "Otherwise take 1 + min(replace, delete, insert)."],
    whyItWorks: "Every final edit corresponds directly to one of the three predecessor states (diagonal, up, left).",
    commonMistake: ["Forgetting to initialize row 0 (j insertions) and column 0 (i deletions)."],
    edgeCases: ["Empty string requires length of the other string"],
    followUps: [{ question: "Optimize space?", answer: "Keep only two rolling rows (O(min(m, n)))." }],
    hints: ["Match copies diagonal; mismatch takes 1 + min(diag, up, left)."],
  },
  inputFields: [
    { key: "word1", label: "word1", type: "string", placeholder: "horse" },
    { key: "word2", label: "word2", type: "string", placeholder: "ros" },
  ],
  validateInput: (input) => validateLesson(72, input),
  examples: [
    { name: "horse → ros (3)", inputLabel: '"horse" → "ros"', input: { word1: "horse", word2: "ros" }, expectedOutput: 3 },
    { name: "Identical (0)", inputLabel: '"abc" → "abc"', input: { word1: "abc", word2: "abc" }, expectedOutput: 0 },
  ],
  approaches: [
    lessonApproach(72, edit, {
      id: "levenshtein-dp",
      name: "2D Edit DP",
      isOptimal: true,
      timeComplexity: "O(m · n)",
      spaceComplexity: "O(m · n)",
      intuition: ["Compare prefixes using replace/delete/insert transitions."],
      steps: ["Initialize row 0 and col 0.", "Fill table using diagonal match or 1 + min(diag, up, left).", "Return dp[m][n]."],
    }),
  ],
};
