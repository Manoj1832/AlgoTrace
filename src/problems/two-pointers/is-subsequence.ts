import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean isSubsequence(String s, String t) {
        int i = 0, j = 0;
        while (i < s.length() && j < t.length()) {
            if (s.charAt(i) == t.charAt(j)) {
                i++;
            }
            j++;
        }
        return i == s.length();
    }
}`;

const PYTHON = `class Solution:
    def isSubsequence(self, s: str, t: str) -> bool:
        i = j = 0
        while i < len(s) and j < len(t):
            if s[i] == t[j]:
                i += 1
            j += 1
        return i == len(s)`;

export const isSubsequenceProblem: ProblemDefinition = {
  id: 392,
  slug: "is-subsequence",
  title: "Is Subsequence",
  difficulty: "Easy",
  category: "two-pointers",
  pattern: "Same-Direction Two Pointers",
  visualizer: "two-pointers",
  leetcodeUrl: "https://leetcode.com/problems/is-subsequence/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/is-subsequence/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0300-0399/0392.Is%20Subsequence" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/392/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/is-subsequence" },
  ],
  explanation: {
    problem: "Return true if string s is a subsequence of string t (characters appear in order, not necessarily contiguously).",
    intuition: [
      "Walk pointer i through s and pointer j through t.",
      "Whenever s[i] == t[j], match it and advance i.",
      "Always advance j. At the end, check whether i reached len(s).",
    ],
    whyItWorks: "Greedily matching each character of s at its earliest possible position in t leaves the largest remaining suffix for the rest of s.",
    commonMistake: ["Forgetting that empty s is always a subsequence of any t."],
    edgeCases: ["s = '' → true", "len(s) > len(t) → false"],
    followUps: [{ question: "What if billions of queries s arrive for one fixed t?", answer: "Preprocess index lists per character in t and binary-search the next index." }],
    hints: ["Greedily match the first occurrence of each needed character."],
  },
  inputFields: [
    { key: "s", label: "s (subsequence)", type: "string", placeholder: "abc" },
    { key: "t", label: "t (target string)", type: "string", placeholder: "ahbgdc" },
  ],
  validateInput: (input) => (typeof input.s === "string" && typeof input.t === "string" ? null : "Enter valid strings s and t."),
  examples: [
    { name: "Match", inputLabel: 's="abc", t="ahbgdc"', input: { s: "abc", t: "ahbgdc" }, expectedOutput: true },
    { name: "No Match", inputLabel: 's="axc", t="ahbgdc"', input: { s: "axc", t: "ahbgdc" }, expectedOutput: false },
    { name: "Empty s", inputLabel: 's="", t="abc"', input: { s: "", t: "abc" }, expectedOutput: true },
  ],
  approaches: [
    {
      id: "two-pointers",
      name: "Two Pointers",
      isOptimal: true,
      timeComplexity: "O(|s| + |t|)",
      spaceComplexity: "O(1)",
      intuition: ["Match s[i] greedily against t[j]."],
      steps: ["Initialize i = 0, j = 0.", "Loop while both are in bounds.", "Advance i on match; always advance j.", "Return i == len(s)."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "j", "s[i]", "t[j]", "match"],
      simulate: (input) => {
        const s = typeof input.s === "string" ? input.s : "abc";
        const t = typeof input.t === "string" ? input.t : "ahbgdc";
        const sb = new StepBuilder();
        let i = 0;
        let j = 0;

        sb.add({
          operation: "Initialize",
          javaLines: [3],
          pythonLines: [3],
          variables: { i, j, matched: 0, targetLen: s.length },
          pointers: { i, j },
          dataStructures: { array: Array.from(t), arrayLabel: "t" },
          explanation: `Scan t to match "${s}" in order.`,
          dryRun: { i, j, "s[i]": s[i] ?? "-", "t[j]": t[j] ?? "-", match: "-" },
        });

        while (i < s.length && j < t.length) {
          const hit = s[i] === t[j];
          sb.add({
            operation: hit ? `Match '${s[i]}'` : `Skip '${t[j]}'`,
            javaLines: hit ? [5, 6, 8] : [5, 8],
            pythonLines: hit ? [5, 6, 7] : [5, 7],
            variables: { i, j, sChar: s[i], tChar: t[j], matched: hit ? i + 1 : i },
            pointers: { i, j },
            dataStructures: { array: Array.from(t), arrayLabel: "t" },
            highlights: [{ target: "array", key: j, color: hit ? "green" : "yellow", label: hit ? "match" : "skip" }],
            condition: `'${s[i]}' == '${t[j]}'`,
            conditionResult: hit,
            explanation: hit ? `'${s[i]}' matches t[${j}] — advance both i and j.` : `'${t[j]}' != '${s[i]}' — advance only j.`,
            isIterationBoundary: true,
            dryRun: { i, j, "s[i]": s[i], "t[j]": t[j], match: hit ? "YES" : "no" },
          });
          if (hit) i++;
          j++;
        }

        const ok = i === s.length;
        sb.add({
          operation: `Return ${ok}`,
          javaLines: [10],
          pythonLines: [8],
          variables: { i, targetLen: s.length, result: ok },
          pointers: { i, j },
          dataStructures: { array: Array.from(t), arrayLabel: "t" },
          explanation: ok ? `Matched all ${s.length} character(s) of "${s}" — return true.` : `Stopped at i = ${i} < ${s.length} — return false.`,
          output: ok,
          isOutputStep: true,
          dryRun: { i, j, "s[i]": "-", "t[j]": "-", match: String(ok) },
        });
        return sb.build();
      },
    },
  ],
};
