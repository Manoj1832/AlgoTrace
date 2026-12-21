import type { ProblemDefinition } from "@/engine/types";
import { stringApproach, validateStrings } from "@/engine/simulation/strings";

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
      "Try each offset once. Advance by a whole word and remove excess copies from the left.",
    ],
    whyItWorks: "Checking fixed-size word chunks rejects unknown or over-used words immediately.",
    commonMistake: ["Forgetting duplicate words inside the words array."],
    edgeCases: ["s shorter than total window → []", "Overlapping matches (e.g., 'barfoofoobarthefoobarman')"],
    followUps: [{ question: "Why check multiple offsets?", answer: "Run wLen sliding windows, one per starting offset 0..wLen-1." }],
    hints: ["Slice s into chunks of length words[0].length."],
  },
  inputFields: [
    { key: "s", label: "s (string)", type: "string", placeholder: "barfoothefoobarman" },
    { key: "words", label: "words (JSON string array)", type: "string-array", placeholder: '["foo","bar"]' },
  ],
  validateInput: (input) => validateStrings(30, input),
  examples: [
    { name: "Two Matches", inputLabel: 's="barfoothefoobarman", words=["foo","bar"]', input: { s: "barfoothefoobarman", words: ["foo", "bar"] }, expectedOutput: [0, 9] },
    { name: "No Match", inputLabel: 's="wordgoodstudent", words=["word","good","best"]', input: { s: "wordgoodstudent", words: ["word", "good", "best"] }, expectedOutput: [] },
  ],
  approaches: [
    stringApproach(30, {
      id: "word-chunk-window",
      name: "Sliding Word Window",
      isOptimal: true,
      timeComplexity: "O((n + k) · word length)",
      spaceComplexity: "O(n + k)",
      intuition: ["All starts with the same offset can share word counts."],
      steps: ["Count the required copies.", "Read whole words at each offset.", "Shrink while a word is overrepresented.", "Append the start of every full window."],
    }),
  ],
};
