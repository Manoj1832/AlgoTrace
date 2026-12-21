import type { ProblemDefinition } from "@/engine/types";
import { validateLesson } from "@/engine/lessons/inputs";
import { lessonApproach } from "@/engine/lessons/core";
import { interleave } from "@/engine/lessons/prefixes";

export const interleavingStringProblem: ProblemDefinition = {
  id: 97,
  slug: "interleaving-string",
  title: "Interleaving String",
  difficulty: "Medium",
  category: "multidimensional-dp",
  pattern: "2D Prefix Match DP",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/interleaving-string/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/interleaving-string/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0097.Interleaving%20String" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/97/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/interleaving-string" },
  ],
  explanation: {
    problem: "Return true if s3 can be formed by interleaving characters of s1 and s2 while preserving each string's relative order.",
    intuition: ["dp[i][j] = true if s1[0..i) and s2[0..j) can form s3[0..i+j).", "Either take s1[i-1] (transition from dp[i-1][j]) or s2[j-1] (from dp[i][j-1]).", "Check len(s1) + len(s2) == len(s3) first."],
    whyItWorks: "Checking both predecessor transitions explores all valid interleavings without exponential branching.",
    commonMistake: ["Forgetting the length equality check causes index errors or false positives."],
    edgeCases: ["Empty s1 or s2"],
    followUps: [{ question: "Optimize space?", answer: "Keep a single rolling 1D boolean array of size n + 1." }],
    hints: ["dp[i][j] depends on top (from s1) and left (from s2)."],
  },
  inputFields: [
    { key: "s1", label: "s1", type: "string", placeholder: "aabcc" },
    { key: "s2", label: "s2", type: "string", placeholder: "dbbca" },
    { key: "s3", label: "s3", type: "string", placeholder: "aadbbcbcac" },
  ],
  validateInput: (input) => validateLesson(97, input),
  examples: [
    { name: "Valid", inputLabel: "aabcc + dbbca → aadbbcbcac", input: { s1: "aabcc", s2: "dbbca", s3: "aadbbcbcac" }, expectedOutput: true },
    { name: "Invalid", inputLabel: "aabcc + dbbca → aadbbbaccc", input: { s1: "aabcc", s2: "dbbca", s3: "aadbbbaccc" }, expectedOutput: false },
  ],
  approaches: [
    lessonApproach(97, interleave, {
      id: "2d-dp",
      name: "2D Prefix DP",
      isOptimal: true,
      timeComplexity: "O(m · n)",
      spaceComplexity: "O(m · n)",
      intuition: ["Match s3[i+j-1] from either s1[i-1] or s2[j-1]."],
      steps: ["Reject if m + n != len(s3).", "Set dp[0][0] = true.", "Fill dp[i][j] from top/left matching s3[i+j-1]."],
    }),
  ],
};
