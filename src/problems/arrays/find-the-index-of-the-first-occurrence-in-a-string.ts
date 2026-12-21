import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int strStr(String haystack, String needle) {
        int n = haystack.length(), m = needle.length();
        for (int i = 0; i <= n - m; i++) {
            int j = 0;
            while (j < m && haystack.charAt(i + j) == needle.charAt(j)) j++;
            if (j == m) return i;
        }
        return -1;
    }
}`;

const PYTHON = `class Solution:
    def strStr(self, haystack: str, needle: str) -> int:
        n, m = len(haystack), len(needle)
        for i in range(n - m + 1):
            if haystack[i:i + m] == needle:
                return i
        return -1`;

export const strStrProblem: ProblemDefinition = {
  id: 28,
  slug: "find-the-index-of-the-first-occurrence-in-a-string",
  title: "Find the Index of the First Occurrence in a String",
  difficulty: "Easy",
  category: "array-string",
  pattern: "Substring Window Match",
  visualizer: "sliding-window",
  leetcodeUrl: "https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/find-the-index-of-the-first-occurrence-in-a-string/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0028.Find%20the%20Index%20of%20the%20First%20Occurrence%20in%20a%20String" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/28/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/find-the-index-of-the-first-occurrence-in-a-string" },
  ],
  explanation: {
    problem: "Return the index of the first occurrence of needle in haystack, or -1 if needle is not part of haystack.",
    intuition: ["Slide a window of length len(needle) across haystack.", "Compare characters inside the window until mismatch or full match.", "Return the first matching start index."],
    whyItWorks: "Checking every offset 0..n-m guarantees finding the leftmost match.",
    commonMistake: ["Looping to i < n instead of i <= n - m reads past the end of haystack."],
    edgeCases: ["needle missing → -1", "needle at index 0"],
    followUps: [{ question: "Guaranteed O(n + m)?", answer: "Use KMP (Knuth-Morris-Pratt) prefix LPS table." }],
    hints: ["Try every starting index i from 0 to n - m."],
  },
  inputFields: [
    { key: "haystack", label: "haystack", type: "string", placeholder: "sadbutsad" },
    { key: "needle", label: "needle", type: "string", placeholder: "sad" },
  ],
  validateInput: (input) => (typeof input.haystack === "string" && typeof input.needle === "string" ? null : "Provide haystack and needle."),
  examples: [
    { name: "Found at 0", inputLabel: '"sadbutsad", "sad"', input: { haystack: "sadbutsad", needle: "sad" }, expectedOutput: 0 },
    { name: "Missing", inputLabel: '"leetcode", "leeto"', input: { haystack: "leetcode", needle: "leeto" }, expectedOutput: -1 },
  ],
  approaches: [
    {
      id: "window-match",
      name: "Sliding Match",
      isOptimal: true,
      timeComplexity: "O(n · m)",
      spaceComplexity: "O(1)",
      intuition: ["Align needle at each offset i in haystack."],
      steps: ["For i = 0..n-m, match needle char-by-char.", "Return i when j == m.", "Return -1 if none matched."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "slice", "match"],
      simulate: (input) => {
        const h = typeof input.haystack === "string" ? input.haystack : "sadbutsad";
        const nd = typeof input.needle === "string" ? input.needle : "sad";
        const sb = new StepBuilder();
        const chars = Array.from(h);

        for (let i = 0; i <= h.length - nd.length; i++) {
          const slice = h.slice(i, i + nd.length);
          const ok = slice === nd;
          sb.add({
            operation: ok ? `Match at i=${i}` : `Mismatch at i=${i}`,
            javaLines: ok ? [7] : [6],
            pythonLines: ok ? [6] : [5],
            variables: { i, slice, needle: nd },
            pointers: { l: i, r: i + nd.length - 1 },
            dataStructures: { array: chars, arrayLabel: "haystack", windowRange: [i, i + nd.length - 1] },
            highlights: [{ target: "array", key: i, color: ok ? "green" : "yellow", label: ok ? "hit" : "try" }],
            explanation: ok ? `"${slice}" == "${nd}" — return ${i}.` : `"${slice}" != "${nd}" — shift right.`,
            output: ok ? i : undefined,
            isOutputStep: ok,
            isIterationBoundary: true,
            dryRun: { i, slice, match: ok ? "YES" : "no" },
          });
          if (ok) return sb.build();
        }

        sb.add({ operation: "Not found → -1", javaLines: [9], pythonLines: [7], variables: { result: -1 }, dataStructures: { array: chars, arrayLabel: "haystack" }, explanation: `"${nd}" not found in "${h}" — return -1.`, output: -1, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
