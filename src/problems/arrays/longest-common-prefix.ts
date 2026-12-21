import type { ProblemDefinition } from "@/engine/types";
import { stringApproach, validateStrings } from "@/engine/simulation/strings";

export const longestCommonPrefixProblem: ProblemDefinition = {
  id: 14,
  slug: "longest-common-prefix",
  title: "Longest Common Prefix",
  difficulty: "Easy",
  category: "array-string",
  pattern: "Vertical Column Scan",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/longest-common-prefix/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/longest-common-prefix/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0014.Longest%20Common%20Prefix" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/14/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/longest-common-prefix" },
  ],
  explanation: {
    problem: "Find the longest common prefix string shared by all strings in an array.",
    intuition: ["Check one row at a time in column j.", "Stop at the very first mismatch or exhausted string.", "Return first[0..j)."],
    whyItWorks: "Checking column by column exits as soon as any word diverges.",
    commonMistake: ["Forgetting to check j == strs[i].length() before accessing charAt(i)."],
    edgeCases: ["No common prefix → ''", "Single string returns itself"],
    followUps: [{ question: "Time complexity?", answer: "O(total characters compared)." }],
    hints: ["Compare column j across all words until the first mismatch."],
  },
  inputFields: [{ key: "strs", label: "strs (JSON)", type: "string-array", placeholder: '["flower","flow","flight"]' }],
  validateInput: (input) => validateStrings(14, input),
  examples: [
    { name: '"fl"', inputLabel: '["flower","flow","flight"]', input: { strs: ["flower", "flow", "flight"] }, expectedOutput: "fl" },
    { name: "None", inputLabel: '["dog","racecar","car"]', input: { strs: ["dog", "racecar", "car"] }, expectedOutput: "" },
  ],
  approaches: [
    stringApproach(14, {
      id: "vertical-scan",
      name: "Vertical Scan",
      isOptimal: true,
      timeComplexity: "O(S)",
      spaceComplexity: "O(1)",
      intuition: ["Match each column j across all words."],
      steps: ["Loop j across strs[0].", "Verify every word has the same character at index j.", "Return prefix on first mismatch."],
    }),
  ],
};
