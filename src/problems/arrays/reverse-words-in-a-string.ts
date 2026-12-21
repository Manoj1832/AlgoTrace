import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public String reverseWords(String s) {
        String[] words = s.trim().split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = words.length - 1; i >= 0; i--) {
            sb.append(words[i]);
            if (i > 0) sb.append(' ');
        }
        return sb.toString();
    }
}`;

const PYTHON = `class Solution:
    def reverseWords(self, s: str) -> str:
        return " ".join(reversed(s.split()))`;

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
    intuition: ["Trim and split s on whitespace runs.", "Iterate words in reverse order.", "Join with a single space."],
    whyItWorks: "Tokenizing automatically strips leading, trailing, and repeated spaces.",
    commonMistake: ["Splitting on single ' ' keeps empty strings for consecutive spaces."],
    edgeCases: ["'  hello world  ' → 'world hello'"],
    followUps: [{ question: "In-place O(1) space?", answer: "Compact spaces, reverse whole char array, then reverse each word individually." }],
    hints: ["Split on whitespace, reverse token list, join with ' '."],
  },
  inputFields: [{ key: "s", label: "s", type: "string", placeholder: "the sky is blue" }],
  validateInput: (input) => (typeof input.s === "string" && input.s.trim().length > 0 ? null : "Enter non-empty text."),
  examples: [
    { name: "Standard", inputLabel: '"the sky is blue"', input: { s: "the sky is blue" }, expectedOutput: "blue is sky the" },
    { name: "Extra Spaces", inputLabel: '"  hello world  "', input: { s: "  hello world  " }, expectedOutput: "world hello" },
  ],
  approaches: [
    {
      id: "split-reverse",
      name: "Split & Reverse",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Tokenize words, walk backward, join with single space."],
      steps: ["Trim & split on \\s+.", "Append words from end to start.", "Return joined string."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "word", "out"],
      simulate: (input) => {
        const s = typeof input.s === "string" ? input.s : "the sky is blue";
        const words = s.trim().split(/\s+/);
        const out: string[] = [];
        const sb = new StepBuilder();

        for (let i = words.length - 1; i >= 0; i--) {
          out.push(words[i]);
          sb.add({
            operation: `Append "${words[i]}"`,
            javaLines: [6],
            pythonLines: [3],
            variables: { i, word: words[i] },
            pointers: { i },
            dataStructures: { array: words, arrayLabel: "words", ans: out.join(" ") },
            highlights: [{ target: "array", key: i, color: "green", label: "add" }],
            explanation: `Reversed order: appended "${words[i]}" → "${out.join(" ")}".`,
            isIterationBoundary: true,
            dryRun: { i, word: words[i], out: out.join(" ") },
          });
        }

        const result = out.join(" ");
        sb.add({ operation: `Return "${result}"`, javaLines: [9], pythonLines: [3], variables: { result }, dataStructures: { array: words, arrayLabel: "words", ans: result }, explanation: `Reversed words: "${result}".`, output: result, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
