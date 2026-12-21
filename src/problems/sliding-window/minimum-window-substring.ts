import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public String minWindow(String s, String t) {
        Map<Character, Integer> need = new HashMap<>(), win = new HashMap<>();
        for (char c : t.toCharArray()) need.merge(c, 1, Integer::sum);
        int l = 0, formed = 0, required = need.size();
        int bestLen = Integer.MAX_VALUE, bestL = 0;
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            win.merge(c, 1, Integer::sum);
            if (need.containsKey(c) && win.get(c).equals(need.get(c))) formed++;
            while (formed == required) {
                if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }
                char left = s.charAt(l++);
                win.put(left, win.get(left) - 1);
                if (need.containsKey(left) && win.get(left) < need.get(left)) formed--;
            }
        }
        return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestL, bestL + bestLen);
    }
}`;

const PYTHON = `class Solution:
    def minWindow(self, s: str, t: str) -> str:
        need = Counter(t)
        win: dict[str, int] = {}
        l = formed = 0
        required = len(need)
        best = (float("inf"), 0)
        for r, c in enumerate(s):
            win[c] = win.get(c, 0) + 1
            if c in need and win[c] == need[c]:
                formed += 1
            while formed == required:
                if r - l + 1 < best[0]:
                    best = (r - l + 1, l)
                left = s[l]; l += 1
                win[left] -= 1
                if left in need and win[left] < need[left]:
                    formed -= 1
        return "" if best[0] == float("inf") else s[best[1]:best[1] + best[0]]`;

export const minWindowSubstringProblem: ProblemDefinition = {
  id: 76,
  slug: "minimum-window-substring",
  title: "Minimum Window Substring",
  difficulty: "Hard",
  category: "sliding-window",
  pattern: "Expand / Shrink Frequency Window",
  visualizer: "sliding-window",
  leetcodeUrl: "https://leetcode.com/problems/minimum-window-substring/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/minimum-window-substring/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0076.Minimum%20Window%20Substring" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/76/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/minimum-window-with-characters" },
  ],
  explanation: {
    problem: "Return the shortest substring of s that contains every character of t (including duplicates), or empty string if none exists.",
    intuition: [
      "Build a need frequency map for t and track formed = distinct chars satisfied.",
      "Expand r until formed == required (valid window).",
      "Shrink l as far as possible while staying valid, recording the shortest window.",
    ],
    whyItWorks: "Each pointer moves at most n times, achieving O(|s| + |t|) while checking every minimal valid window.",
    commonMistake: ["Using == instead of .equals() for boxed Integer values in Java breaks for counts >= 128."],
    edgeCases: ["t longer than s → ''", "Duplicate chars in t require matching counts"],
    followUps: [{ question: "Can we speed up when s has many irrelevant chars?", answer: "Filter s down to only indices whose char appears in need." }],
    hints: ["Track how many unique characters in t currently meet their required count."],
  },
  inputFields: [
    { key: "s", label: "s (source)", type: "string", placeholder: "ADOBECODEBANC" },
    { key: "t", label: "t (target)", type: "string", placeholder: "ABC" },
  ],
  validateInput: (input) => (typeof input.s === "string" && typeof input.t === "string" ? null : "Enter strings s and t."),
  examples: [
    { name: "Standard", inputLabel: 's="ADOBECODEBANC", t="ABC"', input: { s: "ADOBECODEBANC", t: "ABC" }, expectedOutput: "BANC" },
    { name: "Exact", inputLabel: 's="a", t="a"', input: { s: "a", t: "a" }, expectedOutput: "a" },
    { name: "Impossible", inputLabel: 's="a", t="aa"', input: { s: "a", t: "aa" }, expectedOutput: "" },
  ],
  approaches: [
    {
      id: "sliding-window",
      name: "Frequency Sliding Window",
      isOptimal: true,
      timeComplexity: "O(|s| + |t|)",
      spaceComplexity: "O(|s| + |t|)",
      intuition: ["Expand r to cover t, shrink l to minimize."],
      steps: ["Count characters of t in need.", "Expand r and increment formed when a count matches.", "While formed == required, update best and shrink l."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["l", "r", "formed", "window", "best"],
      simulate: (input) => {
        const s = typeof input.s === "string" ? input.s : "ADOBECODEBANC";
        const t = typeof input.t === "string" ? input.t : "ABC";
        const chars = Array.from(s);
        const need: Record<string, number> = {};
        for (const ch of t) need[ch] = (need[ch] ?? 0) + 1;
        const win: Record<string, number> = {};
        const required = Object.keys(need).length;
        const sb = new StepBuilder();

        let l = 0;
        let formed = 0;
        let bestLen = Infinity;
        let bestL = 0;

        sb.add({
          operation: "Count need[]",
          javaLines: [3, 4, 5],
          pythonLines: [3, 4, 5, 6],
          variables: { l: 0, formed: 0, required, bestLen: "∞" },
          dataStructures: { array: chars, arrayLabel: "s", map: { ...need }, mapTitle: "need", ans: "" },
          explanation: `Need ${required} unique character(s) from "${t}".`,
          dryRun: { l: 0, r: "-", formed: `0/${required}`, window: "", best: "-" },
        });

        for (let r = 0; r < chars.length; r++) {
          const c = chars[r];
          win[c] = (win[c] ?? 0) + 1;
          if (need[c] !== undefined && win[c] === need[c]) formed++;

          while (formed === required && l <= r) {
            if (r - l + 1 < bestLen) {
              bestLen = r - l + 1;
              bestL = l;
            }
            const curBest = s.slice(bestL, bestL + bestLen);
            sb.add({
              operation: `Valid! Shrink l=${l}`,
              javaLines: [11, 12, 13, 14, 15],
              pythonLines: [12, 13, 14, 15, 16, 17, 18],
              variables: { l, r, formed, required, bestLen },
              pointers: { l, r },
              dataStructures: {
                array: chars,
                arrayLabel: "s",
                windowRange: [l, r],
                map: { ...win },
                mapTitle: "window counts",
                ans: curBest,
              },
              highlights: [{ target: "array", key: l, color: "green", label: "shrink" }],
              condition: `formed == ${required}`,
              conditionResult: true,
              explanation: `Window "${s.slice(l, r + 1)}" covers "${t}". Best = "${curBest}". Remove s[${l}] = '${chars[l]}'.`,
              isIterationBoundary: true,
              dryRun: { l, r, formed: `${formed}/${required}`, window: s.slice(l, r + 1), best: curBest },
            });
            const left = chars[l++];
            win[left]--;
            if (need[left] !== undefined && win[left] < need[left]) formed--;
          }
        }

        const result = bestLen === Infinity ? "" : s.slice(bestL, bestL + bestLen);
        sb.add({
          operation: "Return min window",
          javaLines: [18],
          pythonLines: [19],
          variables: { result },
          dataStructures: { array: chars, arrayLabel: "s", map: { ...win }, mapTitle: "window counts", ans: result },
          explanation: result ? `Minimum window substring is "${result}".` : `No window covers "${t}" — return "".`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
