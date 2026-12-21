import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public String longestCommonPrefix(String[] strs) {
        String first = strs[0];
        for (int i = 0; i < first.length(); i++) {
            char c = first.charAt(i);
            for (int j = 1; j < strs.length; j++) {
                if (i == strs[j].length() || strs[j].charAt(i) != c) {
                    return first.substring(0, i);
                }
            }
        }
        return first;
    }
}`;

const PYTHON = `class Solution:
    def longestCommonPrefix(self, strs: list[str]) -> str:
        for i, c in enumerate(strs[0]):
            for w in strs[1:]:
                if i == len(w) or w[i] != c:
                    return strs[0][:i]
        return strs[0]`;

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
    intuition: ["Scan column index i across every string simultaneously.", "Stop at the very first mismatch or exhausted string.", "Return first[0..i]."],
    whyItWorks: "Checking column by column exits as soon as any word diverges.",
    commonMistake: ["Forgetting to check i == strs[j].length() before accessing charAt(i)."],
    edgeCases: ["No common prefix → ''", "Single string returns itself"],
    followUps: [{ question: "Time complexity?", answer: "O(total characters compared)." }],
    hints: ["Compare column i across all words until the first mismatch."],
  },
  inputFields: [{ key: "strs", label: "strs (JSON)", type: "string", placeholder: '["flower","flow","flight"]' }],
  validateInput: (input) => (Array.isArray(input.strs) && input.strs.length > 0 ? null : "Provide a non-empty string array."),
  examples: [
    { name: '"fl"', inputLabel: '["flower","flow","flight"]', input: { strs: ["flower", "flow", "flight"] }, expectedOutput: "fl" },
    { name: "None", inputLabel: '["dog","racecar","car"]', input: { strs: ["dog", "racecar", "car"] }, expectedOutput: "" },
  ],
  approaches: [
    {
      id: "vertical-scan",
      name: "Vertical Scan",
      isOptimal: true,
      timeComplexity: "O(S)",
      spaceComplexity: "O(1)",
      intuition: ["Match each column i across all words."],
      steps: ["Loop i across strs[0].", "Verify every word has char c at index i.", "Return prefix on first mismatch."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["col", "char", "prefix"],
      simulate: (input) => {
        const strs = (Array.isArray(input.strs) ? input.strs : ["flower", "flow", "flight"]).map(String);
        const first = strs[0];
        const sb = new StepBuilder();

        for (let i = 0; i < first.length; i++) {
          const c = first[i];
          const mismatch = strs.some((w) => i === w.length || w[i] !== c);
          if (mismatch) {
            const pref = first.slice(0, i);
            sb.add({
              operation: `Mismatch at col ${i} → "${pref}"`,
              javaLines: [8],
              pythonLines: [6],
              variables: { col: i, char: c, result: pref },
              pointers: { i },
              dataStructures: { array: strs, arrayLabel: "words", ans: pref },
              explanation: `Column ${i} ('${c}') does not match all words — return "${pref}".`,
              output: pref,
              isOutputStep: true,
              dryRun: { col: i, char: c, prefix: pref },
            });
            return sb.build();
          }
          sb.add({
            operation: `Col ${i} matches '${c}'`,
            javaLines: [6],
            pythonLines: [5],
            variables: { col: i, char: c, prefix: first.slice(0, i + 1) },
            pointers: { i },
            dataStructures: { array: strs, arrayLabel: "words", ans: first.slice(0, i + 1) },
            explanation: `All words share '${c}' at index ${i}.`,
            isIterationBoundary: true,
            dryRun: { col: i, char: c, prefix: first.slice(0, i + 1) },
          });
        }

        sb.add({ operation: `Return "${first}"`, javaLines: [12], pythonLines: [7], variables: { result: first }, dataStructures: { array: strs, arrayLabel: "words", ans: first }, explanation: `Entire first word matches: "${first}".`, output: first, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
