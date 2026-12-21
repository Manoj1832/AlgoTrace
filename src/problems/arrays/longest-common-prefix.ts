import type { ProblemDefinition } from "@/engine/types";
import {
  STRING_SOLUTIONS,
  generateStringTrace,
  validateStringInput,
} from "@/engine/simulation/stringPrograms";

const SOL = STRING_SOLUTIONS[14];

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
    intuition: ["Scan column index i across every string row by row.", "Check i == strs[j].length() before reading strs[j][i].", "Return first[0..i) on the first end boundary or mismatch."],
    whyItWorks: "Checking column by column exits immediately when any word ends or diverges.",
    commonMistake: ["Forgetting to check i == strs[j].length() before accessing charAt(i)."],
    edgeCases: ["['flower','flow','fl'] ends row 2 at col 2 before any read", "No common prefix → ''"],
    followUps: [{ question: "Time complexity?", answer: "O(total characters compared)." }],
    hints: ["Compare column i across all words until the first mismatch or end."],
  },
  inputFields: [{ key: "strs", label: "strs (JSON array)", type: "string-array", placeholder: '["flower","flow","fl"]' }],
  validateInput: (input) => validateStringInput(14, input),
  examples: [
    { name: "Boundary End", inputLabel: '["flower","flow","fl"]', input: { strs: ["flower", "flow", "fl"] }, expectedOutput: "fl" },
    { name: "Mismatch", inputLabel: '["flower","flow","flight"]', input: { strs: ["flower", "flow", "flight"] }, expectedOutput: "fl" },
    { name: "None", inputLabel: '["dog","racecar","car"]', input: { strs: ["dog", "racecar", "car"] }, expectedOutput: "" },
  ],
  approaches: [
    {
      id: "vertical-scan",
      name: "Vertical Scan",
      isOptimal: true,
      timeComplexity: "O(S)",
      spaceComplexity: "O(1)",
      intuition: ["Match each column i across all rows."],
      steps: ["Loop i across strs[0].", "Check row length before reading strs[j][i].", "Return prefix on first end boundary or mismatch."],
      javaCode: SOL.java,
      pythonCode: SOL.python,
      dryRunColumns: ["i", "j", "char", "prefix"],
      simulate: (input) =>
        generateStringTrace(14, {
          strs: Array.isArray(input.strs) ? input.strs.map(String) : ["flower", "flow", "fl"],
        }),
    },
  ],
};
