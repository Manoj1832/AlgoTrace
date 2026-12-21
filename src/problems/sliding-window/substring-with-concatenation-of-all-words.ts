import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public List<Integer> findSubstring(String s, String[] words) {
        List<Integer> res = new ArrayList<>();
        int wLen = words[0].length(), k = words.length, total = wLen * k;
        Map<String, Integer> need = new HashMap<>();
        for (String w : words) need.merge(w, 1, Integer::sum);
        for (int i = 0; i <= s.length() - total; i++) {
            Map<String, Integer> seen = new HashMap<>();
            int j = 0;
            while (j < k) {
                String word = s.substring(i + j * wLen, i + (j + 1) * wLen);
                if (!need.containsKey(word)) break;
                seen.merge(word, 1, Integer::sum);
                if (seen.get(word) > need.get(word)) break;
                j++;
            }
            if (j == k) res.add(i);
        }
        return res;
    }
}`;

const PYTHON = `class Solution:
    def findSubstring(self, s: str, words: list[str]) -> list[int]:
        w_len, k = len(words[0]), len(words)
        total = w_len * k
        need = Counter(words)
        res: list[int] = []
        for i in range(len(s) - total + 1):
            seen: dict[str, int] = {}
            j = 0
            while j < k:
                word = s[i + j * w_len : i + (j + 1) * w_len]
                if word not in need:
                    break
                seen[word] = seen.get(word, 0) + 1
                if seen[word] > need[word]:
                    break
                j += 1
            if j == k:
                res.append(i)
        return res`;

export const substringConcatenationProblem: ProblemDefinition = {
  id: 30,
  slug: "substring-with-concatenation-of-all-words",
  title: "Substring with Concatenation of All Words",
  difficulty: "Hard",
  category: "sliding-window",
  pattern: "Word-Chunk Frequency Window",
  visualizer: "sliding-window",
  leetcodeUrl: "https://leetcode.com/problems/substring-with-concatenation-of-all-words/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/substring-with-concatenation-of-all-words/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0030.Substring%20with%20Concatenation%20of%20All%20Words" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/30/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/substring-with-concatenation-of-all-words" },
  ],
  explanation: {
    problem: "Return all starting indices in s where a substring is a concatenation of every word in words (in any order) with no extra characters.",
    intuition: [
      "All words share the same length wLen, so each valid window has exact length wLen * k.",
      "Store required word counts in need.",
      "Slide across each start index i and verify all k word chunks match need without exceeding any count.",
    ],
    whyItWorks: "Checking fixed-size word chunks rejects unknown or over-used words immediately.",
    commonMistake: ["Forgetting duplicate words inside the words array."],
    edgeCases: ["s shorter than total window → []", "Overlapping matches (e.g., 'barfoofoobarthefoobarman')"],
    followUps: [{ question: "How do you optimize to O(n)?", answer: "Run wLen sliding windows, one per starting offset 0..wLen-1." }],
    hints: ["Slice s into chunks of length words[0].length."],
  },
  inputFields: [
    { key: "s", label: "s (string)", type: "string", placeholder: "barfoothefoobarman" },
    { key: "words", label: "words (JSON string array)", type: "string", placeholder: '["foo","bar"]' },
  ],
  validateInput: (input) => (typeof input.s === "string" && Array.isArray(input.words) && input.words.length > 0 ? null : "Provide string s and non-empty words array."),
  examples: [
    { name: "Two Matches", inputLabel: 's="barfoothefoobarman", words=["foo","bar"]', input: { s: "barfoothefoobarman", words: ["foo", "bar"] }, expectedOutput: [0, 9] },
    { name: "No Match", inputLabel: 's="wordgoodstudent", words=["word","good","best"]', input: { s: "wordgoodstudent", words: ["word", "good", "best"] }, expectedOutput: [] },
  ],
  approaches: [
    {
      id: "word-chunk-window",
      name: "Word-Chunk Check",
      isOptimal: true,
      timeComplexity: "O(n · k · wLen)",
      spaceComplexity: "O(k)",
      intuition: ["Match k fixed-width chunks against need frequency map."],
      steps: ["Build need map.", "For each start i, slice k chunks of length wLen.", "Break on unknown/excess word.", "Record i when j == k."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "slice", "matched", "res"],
      simulate: (input) => {
        const s = typeof input.s === "string" ? input.s : "barfoothefoobarman";
        const words = (Array.isArray(input.words) ? input.words : ["foo", "bar"]).map(String);
        const wLen = words[0].length;
        const k = words.length;
        const total = wLen * k;
        const need: Record<string, number> = {};
        for (const w of words) need[w] = (need[w] ?? 0) + 1;

        const sb = new StepBuilder();
        const res: number[] = [];
        const chars = Array.from(s);

        sb.add({
          operation: "Build need map",
          javaLines: [4, 5, 6],
          pythonLines: [3, 4, 5, 6],
          variables: { wLen, k, total, resCount: 0 },
          dataStructures: { array: chars, arrayLabel: "s", map: { ...need }, mapTitle: "need words", ans: [] },
          explanation: `Each valid substring spans ${k} word(s) × ${wLen} chars = ${total} chars.`,
          dryRun: { i: "-", slice: "-", matched: 0, res: "[]" },
        });

        for (let i = 0; i <= s.length - total; i++) {
          const seen: Record<string, number> = {};
          let j = 0;
          while (j < k) {
            const word = s.slice(i + j * wLen, i + (j + 1) * wLen);
            if (!need[word]) break;
            seen[word] = (seen[word] ?? 0) + 1;
            if (seen[word] > need[word]) break;
            j++;
          }
          const matched = j === k;
          if (matched) res.push(i);
          if (matched || i === 0 || i === s.length - total || j > 0) {
            sb.add({
              operation: matched ? `Match at i=${i}` : `Reject i=${i}`,
              javaLines: matched ? [17] : [12, 14],
              pythonLines: matched ? [18, 19] : [12, 13, 15, 16],
              variables: { i, j, k, resCount: res.length },
              pointers: { l: i, r: i + total - 1 },
              dataStructures: {
                array: chars,
                arrayLabel: "s",
                windowRange: [i, i + total - 1],
                map: { ...seen },
                mapTitle: "seen words",
                ans: [...res],
              },
              highlights: [{ target: "array", key: i, color: matched ? "green" : "yellow", label: matched ? "hit" : "try" }],
              explanation: matched
                ? `"${s.slice(i, i + total)}" contains all ${k} words — record index ${i}.`
                : `"${s.slice(i, i + total)}" failed at chunk ${j} — advance i.`,
              isIterationBoundary: true,
              dryRun: { i, slice: s.slice(i, i + total), matched: `${j}/${k}`, res: JSON.stringify(res) },
            });
          }
        }

        sb.add({
          operation: "Return indices",
          javaLines: [19],
          pythonLines: [20],
          variables: { result: res },
          dataStructures: { array: chars, arrayLabel: "s", map: { ...need }, mapTitle: "need words", ans: [...res] },
          explanation: `Finished! Valid start indices: ${JSON.stringify(res)}.`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
