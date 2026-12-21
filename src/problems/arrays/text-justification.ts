import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public List<String> fullJustify(String[] words, int maxWidth) {
        List<String> res = new ArrayList<>();
        int i = 0;
        while (i < words.length) {
            int j = i, lineLen = 0;
            while (j < words.length && lineLen + words[j].length() + (j - i) <= maxWidth)
                lineLen += words[j++].length();
            int gaps = j - i - 1, spaces = maxWidth - lineLen;
            StringBuilder line = new StringBuilder();
            if (j == words.length || gaps == 0) {
                for (int k = i; k < j; k++) { line.append(words[k]); if (k < j - 1) line.append(' '); }
                line.append(" ".repeat(maxWidth - line.length()));
            } else {
                int base = spaces / gaps, extra = spaces % gaps;
                for (int k = i; k < j; k++) {
                    line.append(words[k]);
                    if (k < j - 1) line.append(" ".repeat(base + (k - i < extra ? 1 : 0)));
                }
            }
            res.add(line.toString());
            i = j;
        }
        return res;
    }
}`;

const PYTHON = `class Solution:
    def fullJustify(self, words: list[str], maxWidth: int) -> list[str]:
        res, i = [], 0
        while i < len(words):
            j, line_len = i, 0
            while j < len(words) and line_len + len(words[j]) + (j - i) <= maxWidth:
                line_len += len(words[j]); j += 1
            gaps, spaces = j - i - 1, maxWidth - line_len
            if j == len(words) or gaps == 0:
                line = " ".join(words[i:j]).ljust(maxWidth)
            else:
                base, extra = divmod(spaces, gaps)
                parts = []
                for k in range(i, j):
                    parts.append(words[k])
                    if k < j - 1:
                        parts.append(" " * (base + (1 if k - i < extra else 0)))
                line = "".join(parts)
            res.append(line)
            i = j
        return res`;

export const textJustificationProblem: ProblemDefinition = {
  id: 68,
  slug: "text-justification",
  title: "Text Justification",
  difficulty: "Hard",
  category: "array-string",
  pattern: "Greedy Line Packing",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/text-justification/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/text-justification/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0068.Text%20Justification" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/68/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/text-justification" },
  ],
  explanation: {
    problem: "Pack words greedily into lines of exact width maxWidth, distributing extra spaces evenly (last line left-justified).",
    intuition: ["Greedily pack as many words as fit with >= 1 space between adjacent words.", "For middle lines with multiple words, distribute spaces evenly using divmod(spaces, gaps).", "Left-justify the last line and single-word lines."],
    whyItWorks: "Assigning base + 1 spaces to the leftmost extra gaps guarantees exact width and balanced padding.",
    commonMistake: ["Full-justifying the final line or single-word line instead of left-justifying it."],
    edgeCases: ["Single word on a line gets padded on the right", "Final line left-justified"],
    followUps: [{ question: "Time complexity?", answer: "O(total characters across all lines)." }],
    hints: ["Use divmod(spaces, gaps) for interior lines and ljust for the last line."],
  },
  inputFields: [
    { key: "words", label: "words (JSON)", type: "string-array", placeholder: '["This","is","an","example","of","text","justification."]' },
    { key: "maxWidth", label: "maxWidth", type: "number", placeholder: "16" },
  ],
  validateInput: ({words, maxWidth}) =>
    Array.isArray(words) && words.length > 0 && typeof maxWidth === "number" &&
    Number.isInteger(maxWidth) && maxWidth > 0 && maxWidth <= 100 &&
    words.every((word) => typeof word === "string" && word.length > 0 && word.length <= maxWidth)
      ? null : "Use a width from 1 to 100 and nonempty words that fit on a line.",
  examples: [
    {
      name: "Width 16",
      inputLabel: "7 words, maxWidth=16",
      input: { words: ["This", "is", "an", "example", "of", "text", "justification."], maxWidth: 16 },
      expectedOutput: ["This    is    an", "example  of text", "justification.  "],
    },
  ],
  approaches: [
    {
      id: "greedy-pack",
      name: "Greedy Line Pack",
      isOptimal: true,
      timeComplexity: "O(total chars)",
      spaceComplexity: "O(total chars)",
      intuition: ["Pack max words per line, then distribute spaces evenly."],
      steps: ["Find largest slice words[i..j) fitting in maxWidth.", "Left-justify if last line or single word.", "Else assign divmod spaces left-to-right."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["line", "words", "spaces"],
      simulate: (input) => {
        const words = (Array.isArray(input.words) ? input.words : ["This", "is", "an"]).map(String);
        const maxWidth = Number(input.maxWidth ?? 16);
        const res: string[] = [];
        const sb = new StepBuilder();
        let i = 0;

        while (i < words.length) {
          let j = i, lineLen = 0;
          while (j < words.length && lineLen + words[j].length + (j - i) <= maxWidth) {
            lineLen += words[j++].length;
          }
          const gaps = j - i - 1;
          const spaces = maxWidth - lineLen;
          let line = "";
          if (j === words.length || gaps === 0) {
            line = words.slice(i, j).join(" ").padEnd(maxWidth, " ");
          } else {
            const base = Math.floor(spaces / gaps);
            const extra = spaces % gaps;
            for (let k = i; k < j; k++) {
              line += words[k];
              if (k < j - 1) line += " ".repeat(base + (k - i < extra ? 1 : 0));
            }
          }
          res.push(line);
          sb.add({
            operation: `Pack line ${res.length}`,
            javaLines: [12, 17, 21],
            pythonLines: [10, 17, 19],
            variables: { lineNum: res.length, gaps, spaces },
            pointers: { l: i, r: j - 1 },
            dataStructures: { array: [...res], arrayLabel: "justified lines", ans: [...res] },
            explanation: `Packed [${words.slice(i, j).join(", ")}] with ${spaces} space(s) → "${line}".`,
            isIterationBoundary: true,
            dryRun: { line: res.length, words: words.slice(i, j).join(" "), spaces },
          });
          i = j;
        }

        sb.add({ operation: "Return lines", javaLines: [24], pythonLines: [21], variables: { result: res }, dataStructures: { array: [...res], arrayLabel: "justified lines", ans: [...res] }, explanation: `Formatted ${res.length} justified line(s).`, output: res, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
