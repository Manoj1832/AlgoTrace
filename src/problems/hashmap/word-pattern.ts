import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean wordPattern(String pattern, String s) {
        String[] words = s.split(" ");
        if (pattern.length() != words.length) return false;
        Map<Character, String> p2w = new HashMap<>();
        Map<String, Character> w2p = new HashMap<>();
        for (int i = 0; i < words.length; i++) {
            char c = pattern.charAt(i);
            String w = words[i];
            if ((p2w.containsKey(c) && !p2w.get(c).equals(w)) || (w2p.containsKey(w) && w2p.get(w) != c)) return false;
            p2w.put(c, w); w2p.put(w, c);
        }
        return true;
    }
}`;

const PYTHON = `class Solution:
    def wordPattern(self, pattern: str, s: str) -> bool:
        words = s.split()
        if len(pattern) != len(words): return False
        p2w, w2p = {}, {}
        for c, w in zip(pattern, words):
            if (c in p2w and p2w[c] != w) or (w in w2p and w2p[w] != c):
                return False
            p2w[c] = w; w2p[w] = c
        return True`;

export const wordPatternProblem: ProblemDefinition = {
  id: 290,
  slug: "word-pattern",
  title: "Word Pattern",
  difficulty: "Easy",
  category: "hashmap",
  pattern: "Bijection Char ↔ Word",
  visualizer: "hashmap",
  leetcodeUrl: "https://leetcode.com/problems/word-pattern/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/word-pattern/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0290.Word%20Pattern" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/290/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/word-pattern" },
  ],
  explanation: {
    problem: "Return true if string s follows the exact bijection pattern given by characters in pattern.",
    intuition: ["Split s into words and check length equality.", "Maintain bidirectional maps p2w and w2p.", "Any disagreement returns false immediately."],
    whyItWorks: "Checking both directions guarantees unique pairing between pattern letters and words.",
    commonMistake: ["Forgetting to check length equality or using .equals() for Java String comparison."],
    edgeCases: ["'abba' vs 'dog dog dog dog' → false"],
    followUps: [{ question: "Compare with #205 Isomorphic Strings?", answer: "Identical bijection logic with words instead of single characters." }],
    hints: ["Enforce both pattern→word and word→pattern."],
  },
  inputFields: [
    { key: "pattern", label: "pattern", type: "string", placeholder: "abba" },
    { key: "s", label: "s (words)", type: "string", placeholder: "dog cat cat dog" },
  ],
  validateInput: (input) => (typeof input.pattern === "string" && typeof input.s === "string" ? null : "Enter valid strings."),
  examples: [
    { name: "Match", inputLabel: '"abba" / "dog cat cat dog"', input: { pattern: "abba", s: "dog cat cat dog" }, expectedOutput: true },
    { name: "Mismatch", inputLabel: '"abba" / "dog cat cat fish"', input: { pattern: "abba", s: "dog cat cat fish" }, expectedOutput: false },
    { name: "Same Word", inputLabel: '"abba" / "dog dog dog dog"', input: { pattern: "abba", s: "dog dog dog dog" }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "bijection",
      name: "Bijection Maps",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Map each pattern char to one unique word and vice versa."],
      steps: ["Split s into words.", "Verify lengths match.", "Check p2w and w2p at every index."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "c↔w", "ok"],
      simulate: (input) => {
        const pattern = typeof input.pattern === "string" ? input.pattern : "abba";
        const s = typeof input.s === "string" ? input.s : "dog cat cat dog";
        const words = s.split(" ").filter(Boolean);
        const sb = new StepBuilder();

        if (pattern.length !== words.length) {
          sb.add({
            operation: "Length mismatch",
            javaLines: [4],
            pythonLines: [4],
            variables: { patLen: pattern.length, wordCount: words.length, result: false },
            dataStructures: { array: words, arrayLabel: "words", map: {}, mapTitle: "p → word" },
            explanation: `Length mismatch (${pattern.length} vs ${words.length}) — return false.`,
            output: false,
            isOutputStep: true,
          });
          return sb.build();
        }

        const p2w: Record<string, string> = {};
        const w2p: Record<string, string> = {};
        for (let i = 0; i < words.length; i++) {
          const c = pattern[i], w = words[i];
          if ((p2w[c] && p2w[c] !== w) || (w2p[w] && w2p[w] !== c)) {
            sb.add({
              operation: `Conflict '${c}' ↔ "${w}"`,
              javaLines: [10],
              pythonLines: [7, 8],
              variables: { i, c, word: w, result: false },
              pointers: { i },
              dataStructures: { array: words, arrayLabel: "words", map: { ...p2w }, mapTitle: "p → word" },
              highlights: [{ target: "array", key: i, color: "red", label: "clash" }],
              explanation: `Conflict pairing '${c}' with "${w}" — return false.`,
              output: false,
              isOutputStep: true,
              dryRun: { i, "c↔w": `${c}↔${w}`, ok: "false" },
            });
            return sb.build();
          }
          p2w[c] = w; w2p[w] = c;
          sb.add({
            operation: `Map '${c}' → "${w}"`,
            javaLines: [11],
            pythonLines: [9],
            variables: { i, c, word: w },
            pointers: { i },
            dataStructures: { array: words, arrayLabel: "words", map: { ...p2w }, mapTitle: "p → word" },
            highlights: [{ target: "array", key: i, color: "green", label: c }],
            explanation: `Paired '${c}' ↔ "${w}".`,
            isIterationBoundary: true,
            dryRun: { i, "c↔w": `${c}↔${w}`, ok: "true" },
          });
        }

        sb.add({
          operation: "Return true",
          javaLines: [13],
          pythonLines: [10],
          variables: { result: true },
          dataStructures: { array: words, arrayLabel: "words", map: { ...p2w }, mapTitle: "p → word" },
          explanation: "Pattern matches every word bijectively.",
          output: true,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
