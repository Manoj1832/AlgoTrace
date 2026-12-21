import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int lengthOfLastWord(String s) {
        int i = s.length() - 1, len = 0;
        while (i >= 0 && s.charAt(i) == ' ') i--;
        while (i >= 0 && s.charAt(i) != ' ') { len++; i--; }
        return len;
    }
}`;

const PYTHON = `class Solution:
    def lengthOfLastWord(self, s: str) -> int:
        i, length = len(s) - 1, 0
        while i >= 0 and s[i] == ' ': i -= 1
        while i >= 0 and s[i] != ' ': length += 1; i -= 1
        return length`;

export const lengthLastWordProblem: ProblemDefinition = {
  id: 58,
  slug: "length-of-last-word",
  title: "Length of Last Word",
  difficulty: "Easy",
  category: "array-string",
  pattern: "Reverse Space-Skip Scan",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/length-of-last-word/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/length-of-last-word/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0058.Length%20of%20Last%20Word" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/58/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/length-of-last-word" },
  ],
  explanation: {
    problem: "Return the length of the last word in string s (ignoring trailing spaces).",
    intuition: ["Start at the end of s and skip trailing spaces.", "Count non-space characters until hitting a space or index -1.", "Avoids allocating split arrays — O(1) space."],
    whyItWorks: "Scanning backward touches only trailing spaces and the final word.",
    commonMistake: ["Splitting without trimming leaves empty trailing tokens."],
    edgeCases: ["Trailing spaces like 'fly me to the moon  ' → 4"],
    followUps: [{ question: "Time and space?", answer: "O(n) worst-case time, O(1) space." }],
    hints: ["Scan backward: skip spaces, then count non-spaces."],
  },
  inputFields: [{ key: "s", label: "s", type: "string", placeholder: "   fly me   to   the moon  " }],
  validateInput: (input) => (typeof input.s === "string" && input.s.trim().length > 0 ? null : "Enter a string with at least one word."),
  examples: [
    { name: "Trailing spaces", inputLabel: '"   fly me   to   the moon  "', input: { s: "   fly me   to   the moon  " }, expectedOutput: 4 },
    { name: "Hello World", inputLabel: '"Hello World"', input: { s: "Hello World" }, expectedOutput: 5 },
  ],
  approaches: [
    {
      id: "reverse-scan",
      name: "Reverse Scan",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Skip trailing spaces from right, then count word length."],
      steps: ["i = n - 1.", "Skip ' '.", "Count chars until ' ' or start."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "ch", "len"],
      simulate: (input) => {
        const s = typeof input.s === "string" ? input.s : "Hello World";
        const chars = Array.from(s);
        let i = s.length - 1, len = 0;
        const sb = new StepBuilder();

        while (i >= 0 && s[i] === " ") i--;
        const endIdx = i;
        while (i >= 0 && s[i] !== " ") {
          len++;
          sb.add({
            operation: `Count '${s[i]}' → len=${len}`,
            javaLines: [5],
            pythonLines: [5],
            variables: { i, ch: s[i], len },
            pointers: { i, end: endIdx },
            dataStructures: { array: chars, arrayLabel: "s" },
            highlights: [{ target: "array", key: i, color: "green", label: String(len) }],
            explanation: `Last word char s[${i}]='${s[i]}' — len = ${len}.`,
            isIterationBoundary: true,
            dryRun: { i, ch: s[i], len },
          });
          i--;
        }

        sb.add({ operation: `Return ${len}`, javaLines: [6], pythonLines: [6], variables: { result: len }, dataStructures: { array: chars, arrayLabel: "s" }, explanation: `Length of last word is ${len}.`, output: len, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
