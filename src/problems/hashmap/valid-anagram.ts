import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] cnt = new int[26];
        for (int i = 0; i < s.length(); i++) {
            cnt[s.charAt(i) - 'a']++;
            cnt[t.charAt(i) - 'a']--;
        }
        for (int x : cnt) if (x != 0) return false;
        return true;
    }
}`;

const PYTHON = `class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        return len(s) == len(t) and Counter(s) == Counter(t)`;

export const validAnagramProblem: ProblemDefinition = {
  id: 242,
  slug: "valid-anagram",
  title: "Valid Anagram",
  difficulty: "Easy",
  category: "hashmap",
  pattern: "Count Balance Check",
  visualizer: "hashmap",
  leetcodeUrl: "https://leetcode.com/problems/valid-anagram/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/valid-anagram/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0242.Valid%20Anagram" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/242/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/is-anagram" },
  ],
  explanation: {
    problem: "Return true if t is an anagram of s (same characters with identical frequencies).",
    intuition: ["If lengths differ, return false immediately.", "Increment count for s[i] and decrement for t[i].", "All net counts must be 0 at the end."],
    whyItWorks: "Net deltas cancel out exactly when both strings have the same multiset of characters.",
    commonMistake: ["Using fixed int[26] fails for Unicode inputs — use a HashMap for arbitrary characters."],
    edgeCases: ["Different lengths → false", "Single char match/mismatch"],
    followUps: [{ question: "Unicode input?", answer: "Replace int[26] with HashMap<Character, Integer>." }],
    hints: ["Add +1 for chars in s and -1 for chars in t."],
  },
  inputFields: [
    { key: "s", label: "s", type: "string", placeholder: "anagram" },
    { key: "t", label: "t", type: "string", placeholder: "nagaram" },
  ],
  validateInput: (input) => (typeof input.s === "string" && typeof input.t === "string" ? null : "Enter valid strings."),
  examples: [
    { name: "Anagram", inputLabel: '"anagram" / "nagaram"', input: { s: "anagram", t: "nagaram" }, expectedOutput: true },
    { name: "Not Anagram", inputLabel: '"rat" / "car"', input: { s: "rat", t: "car" }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "freq-balance",
      name: "Frequency Balance",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1) alphabet",
      intuition: ["Increment for s, decrement for t, verify all zero."],
      steps: ["Check equal lengths.", "Update net count deltas.", "Verify every count equals 0."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "s[i]", "t[i]", "nonZero"],
      simulate: (input) => {
        const s = typeof input.s === "string" ? input.s : "anagram";
        const t = typeof input.t === "string" ? input.t : "nagaram";
        const sb = new StepBuilder();
        if (s.length !== t.length) {
          sb.add({
            operation: "Length mismatch",
            javaLines: [3],
            pythonLines: [3],
            variables: { sLen: s.length, tLen: t.length, result: false },
            dataStructures: { array: Array.from(s), arrayLabel: "s", map: {}, mapTitle: "count deltas" },
            explanation: `Lengths differ (${s.length} != ${t.length}) — return false.`,
            output: false,
            isOutputStep: true,
          });
          return sb.build();
        }
        const cnt: Record<string, number> = {};
        for (let i = 0; i < s.length; i++) {
          cnt[s[i]] = (cnt[s[i]] ?? 0) + 1;
          cnt[t[i]] = (cnt[t[i]] ?? 0) - 1;
          const nonZero = Object.values(cnt).filter((v) => v !== 0).length;
          sb.add({
            operation: `+${s[i]}, -${t[i]}`,
            javaLines: [6, 7],
            pythonLines: [3],
            variables: { i, sChar: s[i], tChar: t[i], nonZero },
            pointers: { i },
            dataStructures: { array: Array.from(s), arrayLabel: "s", map: { ...cnt }, mapTitle: "count deltas" },
            highlights: [{ target: "array", key: i, color: "blue", label: s[i] }],
            explanation: `Update delta: '${s[i]}' (+1), '${t[i]}' (-1). Non-zero keys: ${nonZero}.`,
            isIterationBoundary: true,
            dryRun: { i, "s[i]": s[i], "t[i]": t[i], nonZero },
          });
        }
        const ok = Object.values(cnt).every((v) => v === 0);
        sb.add({
          operation: `Return ${ok}`,
          javaLines: [ok ? 10 : 9],
          pythonLines: [3],
          variables: { result: ok },
          dataStructures: { array: Array.from(s), arrayLabel: "s", map: { ...cnt }, mapTitle: "count deltas" },
          explanation: ok ? "All net counts are 0 — valid anagram!" : "Non-zero delta remains — not an anagram.",
          output: ok,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
