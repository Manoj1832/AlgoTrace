import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int l = 0, best = 0;
        for (int r = 0; r < s.length(); r++) {
            char c = s.charAt(r);
            if (last.containsKey(c)) {
                l = Math.max(l, last.get(c) + 1);
            }
            last.put(c, r);
            best = Math.max(best, r - l + 1);
        }
        return best;
    }
}`;

const PYTHON = `class Solution:
    def lengthOfLongestSubstring(self, s: str) -> int:
        last: dict[str, int] = {}
        l = best = 0
        for r, c in enumerate(s):
            if c in last:
                l = max(l, last[c] + 1)
            last[c] = r
            best = max(best, r - l + 1)
        return best`;

export const longestSubstringProblem: ProblemDefinition = {
  id: 3,
  slug: "longest-substring-without-repeating-characters",
  title: "Longest Substring Without Repeating Characters",
  difficulty: "Medium",
  category: "sliding-window",
  pattern: "Sliding Window + Last Index Map",
  visualizer: "sliding-window",
  leetcodeUrl: "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/longest-substring-without-repeating-characters/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0003.Longest%20Substring%20Without%20Repeating%20Characters" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/3/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/longest-substring-without-duplicates" },
  ],
  explanation: {
    problem: "Find the length of the longest substring without repeating characters.",
    intuition: [
      "Expand window right with r and remember each character's last seen index.",
      "On a repeat, jump left to max(l, last[c] + 1) — never move l backward.",
      "Update best = max(best, r - l + 1) at every step.",
    ],
    whyItWorks: "The window [l..r] always contains unique characters, and jumping l directly past the prior duplicate skips impossible windows.",
    commonMistake: ["Writing l = last[c] + 1 without Math.max lets l jump backward on stale duplicates (e.g. 'abba')."],
    edgeCases: ["'abba' tests the stale duplicate guard", "Empty string → 0"],
    followUps: [{ question: "How to optimize for ASCII?", answer: "Replace HashMap with int[128] initialized to -1." }],
    hints: ["Store the last index of each character seen so far."],
  },
  inputFields: [{ key: "s", label: "s (string)", type: "string", placeholder: "abba" }],
  validateInput: (input) => (typeof input.s === "string" ? null : "Enter a valid string."),
  examples: [
    { name: "Classic", inputLabel: '"abcabcbb"', input: { s: "abcabcbb" }, expectedOutput: 3 },
    { name: "Stale Dup", inputLabel: '"abba"', input: { s: "abba" }, expectedOutput: 2 },
    { name: "All Same", inputLabel: '"bbbb"', input: { s: "bbbb" }, expectedOutput: 1 },
  ],
  approaches: [
    {
      id: "sliding-window-map",
      name: "Window + Last Index Map",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(min(n, charset))",
      intuition: ["Jump l forward using max(l, last[c] + 1)."],
      steps: ["Init last map, l = 0, best = 0.", "Expand r across s.", "If c was seen, update l = max(l, last[c] + 1).", "Update last[c] = r and best."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["r", "c", "l", "window", "best"],
      simulate: (input) => {
        const s = typeof input.s === "string" ? input.s : "abcabcbb";
        const chars = Array.from(s);
        const last: Record<string, number> = {};
        const sb = new StepBuilder();
        let l = 0;
        let best = 0;

        sb.add({
          operation: "Initialize",
          javaLines: [3, 4],
          pythonLines: [3, 4],
          variables: { l: 0, best: 0 },
          dataStructures: { array: chars, arrayLabel: "s", map: {}, mapTitle: "last index" },
          explanation: "Start with empty window and empty last-seen map.",
          dryRun: { r: "-", c: "-", l: 0, window: "", best: 0 },
        });

        for (let r = 0; r < chars.length; r++) {
          const c = chars[r];
          const prev = last[c];
          const dup = prev !== undefined;
          if (dup) {
            const nextL = Math.max(l, prev + 1);
            sb.add({
              operation: nextL > l ? `Repeat '${c}' → l=${nextL}` : `Stale '${c}' (keep l=${l})`,
              javaLines: [7, 8],
              pythonLines: [6, 7],
              variables: { l, r, c, prev, best },
              pointers: { l, r },
              dataStructures: {
                array: chars,
                arrayLabel: "s",
                windowRange: [l, r],
                map: { ...last },
                mapTitle: "last index",
              },
              highlights: [
                { target: "array", key: prev, color: "red", label: "prev" },
                { target: "array", key: r, color: "yellow", label: c },
              ],
              condition: `last['${c}'] = ${prev}`,
              conditionResult: nextL > l,
              explanation:
                nextL > l
                  ? `'${c}' repeats inside window — move l = max(${l}, ${prev} + 1) = ${nextL}.`
                  : `'${c}' was seen at ${prev} (before l = ${l}) — keep l = ${l}.`,
              dryRun: { r, c, l: nextL, window: s.slice(nextL, r + 1), best },
            });
            l = nextL;
          }
          last[c] = r;
          best = Math.max(best, r - l + 1);
          sb.add({
            operation: `Put '${c}'→${r}, best=${best}`,
            javaLines: [10, 11],
            pythonLines: [8, 9],
            variables: { l, r, c, winLen: r - l + 1, best },
            pointers: { l, r },
            dataStructures: {
              array: chars,
              arrayLabel: "s",
              windowRange: [l, r],
              map: { ...last },
              mapTitle: "last index",
            },
            highlights: [{ target: "array", key: r, color: "green", label: "ok" }],
            explanation: `Store '${c}' → ${r}. Window "${s.slice(l, r + 1)}" has length ${r - l + 1}; best = ${best}.`,
            isIterationBoundary: true,
            dryRun: { r, c, l, window: s.slice(l, r + 1), best },
          });
        }

        sb.add({
          operation: "Return best",
          javaLines: [13],
          pythonLines: [10],
          variables: { result: best },
          dataStructures: { array: chars, arrayLabel: "s", map: { ...last }, mapTitle: "last index" },
          explanation: `Longest unique substring length is ${best}.`,
          output: best,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
