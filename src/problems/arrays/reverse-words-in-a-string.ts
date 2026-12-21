import type { ProblemDefinition } from "@/engine/types";
import { stringApproach, validateStrings } from "@/engine/simulation/strings";

export const reverseWordsProblem: ProblemDefinition = {
  id: 151,
  slug: "reverse-words-in-a-string",
  title: "Reverse Words in a String",
  difficulty: "Medium",
  category: "array-string",
  pattern: "Backward Word Scan",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/reverse-words-in-a-string/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/reverse-words-in-a-string/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0151.Reverse%20Words%20in%20a%20String" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/151/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/reverse-words-in-a-string" },
  ],
  explanation: {
    problem: "Reverse the order of words in s, collapsing multiple spaces into single spaces with no leading/trailing spaces.",
    intuition: ["Scan from the right and skip spaces.", "Mark the end of each word and walk to its start.", "Join with a single space."],
    whyItWorks: "Reading complete words from right to left reverses their order while preserving their spelling.",
    commonMistake: ["Splitting on single ' ' keeps empty strings for consecutive spaces."],
    edgeCases: ["'  hello world  ' → 'world hello'"],
    followUps: [{ question: "In-place O(1) space?", answer: "Compact spaces, reverse whole char array, then reverse each word individually." }],
    hints: ["Skip spaces and append each word between its two boundaries."],
  },
  inputFields: [{ key: "s", label: "s", type: "string", placeholder: "the sky is blue" }],
  validateInput: (input) => validateStrings(151, input),
  examples: [
    { name: "Standard", inputLabel: '"the sky is blue"', input: { s: "the sky is blue" }, expectedOutput: "blue is sky the" },
    { name: "Extra Spaces", inputLabel: '"  hello world  "', input: { s: "  hello world  " }, expectedOutput: "world hello" },
  ],
  approaches: [
    stringApproach(151, {
      id: "split-reverse",
      name: "Backward Word Scan",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Scan from the right to find the last word first."],
      steps: ["Skip spaces.", "Find the word's left edge.", "Append a separator if needed, then copy the word."],
    }),
  ],
};
