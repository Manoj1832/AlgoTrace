import type { ProblemDefinition } from "@/engine/types";
import {
  STRING_SOLUTIONS,
  generateStringTrace,
  validateStringInput,
} from "@/engine/simulation/stringPrograms";

const SOL = STRING_SOLUTIONS[30];

export const substringConcatenationProblem: ProblemDefinition = {
  id: 30,
  slug: "substring-with-concatenation-of-all-words",
  title: "Substring with Concatenation of All Words",
  difficulty: "Hard",
  category: "sliding-window",
  pattern: "Word-Chunk Offset Sliding Window",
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
      "Run wLen independent sliding windows, one per starting remainder offset 0..wLen-1.",
      "Slide right in word-sized steps; reset on an unknown word, shrink left on an excess word.",
      "Whenever used == k, record left — overlapping matches appear in offset discovery order.",
    ],
    whyItWorks: "Grouping starts by modulo wLen visits every chunk boundary once in O(n · wLen) total time.",
    commonMistake: ["Forgetting duplicate words inside words[], or expecting sorted output order instead of discovery order (0, 2, 1 for 'aaaaaa' / ['aa','aa'])."],
    edgeCases: ["'aaaaaa' with ['aa','aa'] discovers 0, 2, 1", "s shorter than total window → []"],
    followUps: [{ question: "Why does discovery order differ from sorted order?", answer: "Offset 0 finishes all even starts (0, 2) before offset 1 visits odd start (1)." }],
    hints: ["Loop offset in range(len(words[0])) and slide a word-frequency window."],
  },
  inputFields: [
    { key: "s", label: "s (string)", type: "string", placeholder: "aaaaaa" },
    { key: "words", label: "words (JSON string array)", type: "string-array", placeholder: '["aa","aa"]' },
  ],
  validateInput: (input) => validateStringInput(30, input),
  examples: [
    { name: "Overlapping", inputLabel: 's="aaaaaa", words=["aa","aa"]', input: { s: "aaaaaa", words: ["aa", "aa"] }, expectedOutput: [0, 2, 1] },
    { name: "Two Matches", inputLabel: 's="barfoothefoobarman", words=["foo","bar"]', input: { s: "barfoothefoobarman", words: ["foo", "bar"] }, expectedOutput: [0, 9] },
    { name: "No Match", inputLabel: 's="wordgoodstudent", words=["word","good","best"]', input: { s: "wordgoodstudent", words: ["word", "good", "best"] }, expectedOutput: [] },
  ],
  approaches: [
    {
      id: "word-chunk-window",
      name: "Offset Sliding Window",
      isOptimal: true,
      timeComplexity: "O(n · wLen)",
      spaceComplexity: "O(k)",
      intuition: ["Slide one word-chunk window per offset 0..wLen-1."],
      steps: ["Build need map.", "For offset = 0..wLen-1, slide right by wLen.", "Reset on unknown word; shrink left while seen[w] > need[w].", "Record left whenever used == k."],
      javaCode: SOL.java,
      pythonCode: SOL.python,
      dryRunColumns: ["off", "right", "word", "left", "res"],
      simulate: (input) =>
        generateStringTrace(30, {
          s: typeof input.s === "string" ? input.s : "aaaaaa",
          words: Array.isArray(input.words) ? input.words.map(String) : ["aa", "aa"],
        }),
    },
  ],
};
