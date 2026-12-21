import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { wordBreak } from "@/engine/lessons/linear";

export const wordBreakProblem: ProblemDefinition = {
  id: 139,
  slug: "word-break",
  title: "Word Break",
  difficulty: "Medium",
  category: "1d-dp",
  pattern: "Prefix Boolean DP",
  visualizer: "dp",
  leetcodeUrl: "https://leetcode.com/problems/word-break/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/word-break/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0139.Word%20Break" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/139/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/word-break" },
  ],
  explanation: {
    problem: "Return true if string s can be segmented into a space-separated sequence of one or more dictionary words.",
    intuition: ["dp[i] is true when prefix s[0..i) can be formed from wordDict.", "Base case dp[0] = true (empty prefix).", "Set dp[i] = true if some split j < i has dp[j] == true and s[j..i) is in dict."],
    whyItWorks: "Reuses solved prefixes instead of exponentially re-branching.",
    commonMistake: ["Greedy matching fails on inputs like s='cars', dict=['car','ca','rs']."],
    edgeCases: ["Dictionary words may be reused multiple times"],
    followUps: [{ question: "Return all valid sentences?", answer: "Memoized DFS / backtracking (LeetCode 140)." }],
    hints: ["Check all splits j < i where dp[j] is true and s[j:i] is in dict."],
  },
  inputFields: [
    { key: "s", label: "s", type: "string", placeholder: "leetcode" },
    { key: "wordDict", label: "wordDict (JSON)", type: "string", placeholder: '["leet","code"]' },
  ],
  validateInput: (input) => validateLesson(139, input),
  examples: [
    { name: "Valid", inputLabel: 's="leetcode", ["leet","code"]', input: { s: "leetcode", wordDict: ["leet", "code"] }, expectedOutput: true },
    { name: "Invalid", inputLabel: 's="catsandog", ["cats","dog","sand","and","cat"]', input: { s: "catsandog", wordDict: ["cats", "dog", "sand", "and", "cat"] }, expectedOutput: false },
  ],
  approaches: [
    lessonApproach(139, wordBreak, {
      id: "prefix-dp",
      name: "Prefix Boolean DP",
      isOptimal: true,
      timeComplexity: "O(n³) with substring copies",
      spaceComplexity: "O(n + dict)",
      intuition: ["dp[i] = true if prefix s[0..i) splits cleanly into dict words."],
      steps: ["Set dp[0] = true.", "For i = 1..n, find any j < i with dp[j] and s[j..i) in dict.", "Return dp[n]."],
    }),
  ],
};
