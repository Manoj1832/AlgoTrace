import type { ProblemDefinition } from "@/engine/types";
import {
  STRING_SOLUTIONS,
  generateStringTrace,
  validateStringInput,
} from "@/engine/simulation/stringPrograms";

const SOL = STRING_SOLUTIONS[151];

export const reverseWordsProblem: ProblemDefinition = {
  id: 151,
  slug: "reverse-words-in-a-string",
  title: "Reverse Words in a String",
  difficulty: "Medium",
  category: "array-string",
  pattern: "Token Split & Reverse",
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
    intuition: ["Trim and split s on whitespace runs in one library call.", "Append words in reverse order.", "Write the space separator as its own operation only when i > 0."],
    whyItWorks: "Tokenizing automatically strips leading, trailing, and repeated spaces.",
    commonMistake: ["Splitting on single ' ' keeps empty strings for consecutive spaces."],
    edgeCases: ["'  a   b ' → 'b a' (separator written separately)", "Whitespace-only string → ''"],
    followUps: [{ question: "In-place O(1) space?", answer: "Compact spaces, reverse whole char array, then reverse each word individually." }],
    hints: ["Split on whitespace, reverse token list, append ' ' between words."],
  },
  inputFields: [{ key: "s", label: "s", type: "string", placeholder: "  a   b " }],
  validateInput: (input) => validateStringInput(151, input),
  examples: [
    { name: "Extra Spaces", inputLabel: '"  a   b "', input: { s: "  a   b " }, expectedOutput: "b a" },
    { name: "Standard", inputLabel: '"the sky is blue"', input: { s: "the sky is blue" }, expectedOutput: "blue is sky the" },
    { name: "Blank", inputLabel: '"   "', input: { s: "   " }, expectedOutput: "" },
  ],
  approaches: [
    {
      id: "split-reverse",
      name: "Split & Reverse",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Tokenize words, walk backward, append ' ' between words."],
      steps: ["Trim & split on \\s+.", "Append words[i] from end to start.", "If i > 0, append ' ' separately.", "Return joined string."],
      javaCode: SOL.java,
      pythonCode: SOL.python,
      dryRunColumns: ["i", "token", "out"],
      simulate: (input) =>
        generateStringTrace(151, { s: typeof input.s === "string" ? input.s : "  a   b " }),
    },
  ],
};
