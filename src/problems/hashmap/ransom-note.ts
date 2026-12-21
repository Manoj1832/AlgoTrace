import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean canConstruct(String ransomNote, String magazine) {
        Map<Character, Integer> cnt = new HashMap<>();
        for (char c : magazine.toCharArray()) cnt.merge(c, 1, Integer::sum);
        for (char c : ransomNote.toCharArray()) {
            int rem = cnt.getOrDefault(c, 0) - 1;
            if (rem < 0) return false;
            cnt.put(c, rem);
        }
        return true;
    }
}`;

const PYTHON = `class Solution:
    def canConstruct(self, ransomNote: str, magazine: str) -> bool:
        cnt = Counter(magazine)
        for c in ransomNote:
            cnt[c] -= 1
            if cnt[c] < 0:
                return False
        return True`;

export const ransomNoteProblem: ProblemDefinition = {
  id: 383,
  slug: "ransom-note",
  title: "Ransom Note",
  difficulty: "Easy",
  category: "hashmap",
  pattern: "Character Frequency Supply",
  visualizer: "hashmap",
  leetcodeUrl: "https://leetcode.com/problems/ransom-note/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/ransom-note/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0300-0399/0383.Ransom%20Note" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/383/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/ransom-note" },
  ],
  explanation: {
    problem: "Return true if ransomNote can be constructed using each letter from magazine at most once.",
    intuition: ["Count available letters in magazine.", "Subtract one for each letter needed in ransomNote.", "Return false immediately on the first shortage (< 0)."],
    whyItWorks: "Frequency counts track exact supply and demand per character.",
    commonMistake: ["Using a Set instead of a count Map ignores duplicate letters."],
    edgeCases: ["Empty ransomNote → true", "Shortage on the last character"],
    followUps: [{ question: "Faster for lowercase English letters?", answer: "Use int[26] instead of HashMap." }],
    hints: ["Count characters in magazine first, then decrement for ransomNote."],
  },
  inputFields: [
    { key: "ransomNote", label: "ransomNote", type: "string", placeholder: "aa" },
    { key: "magazine", label: "magazine", type: "string", placeholder: "aab" },
  ],
  validateInput: (input) => (typeof input.ransomNote === "string" && typeof input.magazine === "string" ? null : "Enter valid strings."),
  examples: [
    { name: "Valid", inputLabel: 'ransom="aa", mag="aab"', input: { ransomNote: "aa", magazine: "aab" }, expectedOutput: true },
    { name: "Shortage", inputLabel: 'ransom="aa", mag="ab"', input: { ransomNote: "aa", magazine: "ab" }, expectedOutput: false },
    { name: "Mismatch", inputLabel: 'ransom="a", mag="b"', input: { ransomNote: "a", magazine: "b" }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "freq-map",
      name: "Frequency Map",
      isOptimal: true,
      timeComplexity: "O(m + n)",
      spaceComplexity: "O(1) alphabet",
      intuition: ["Count magazine letters, decrement for ransomNote."],
      steps: ["Populate cnt from magazine.", "For each char in ransomNote, decrement cnt[c].", "Return false if cnt[c] < 0."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "char", "rem", "ok"],
      simulate: (input) => {
        const note = typeof input.ransomNote === "string" ? input.ransomNote : "aa";
        const mag = typeof input.magazine === "string" ? input.magazine : "aab";
        const cnt: Record<string, number> = {};
        for (const c of mag) cnt[c] = (cnt[c] ?? 0) + 1;
        const sb = new StepBuilder();

        sb.add({
          operation: "Count magazine",
          javaLines: [3, 4],
          pythonLines: [3],
          variables: { magLen: mag.length, noteLen: note.length },
          dataStructures: { array: Array.from(note), arrayLabel: "ransomNote", map: { ...cnt }, mapTitle: "magazine supply" },
          explanation: `Counted available letters from "${mag}".`,
          dryRun: { i: "-", char: "-", rem: "-", ok: "-" },
        });

        for (let i = 0; i < note.length; i++) {
          const c = note[i];
          const rem = (cnt[c] ?? 0) - 1;
          if (rem < 0) {
            sb.add({
              operation: `Shortage of '${c}'`,
              javaLines: [6, 7],
              pythonLines: [5, 6, 7],
              variables: { i, char: c, rem, result: false },
              pointers: { i },
              dataStructures: { array: Array.from(note), arrayLabel: "ransomNote", map: { ...cnt }, mapTitle: "magazine supply" },
              highlights: [{ target: "array", key: i, color: "red", label: "short" }],
              condition: `${rem} < 0`,
              conditionResult: true,
              explanation: `No '${c}' left in magazine — return false.`,
              output: false,
              isOutputStep: true,
              dryRun: { i, char: c, rem, ok: "false" },
            });
            return sb.build();
          }
          cnt[c] = rem;
          sb.add({
            operation: `Use '${c}' (left: ${rem})`,
            javaLines: [8],
            pythonLines: [5],
            variables: { i, char: c, rem },
            pointers: { i },
            dataStructures: { array: Array.from(note), arrayLabel: "ransomNote", map: { ...cnt }, mapTitle: "magazine supply" },
            highlights: [{ target: "array", key: i, color: "green", label: "ok" }],
            explanation: `Used '${c}', remaining supply = ${rem}.`,
            isIterationBoundary: true,
            dryRun: { i, char: c, rem, ok: "true" },
          });
        }

        sb.add({
          operation: "Return true",
          javaLines: [10],
          pythonLines: [8],
          variables: { result: true },
          dataStructures: { array: Array.from(note), arrayLabel: "ransomNote", map: { ...cnt }, mapTitle: "magazine supply" },
          explanation: "All letters satisfied — return true.",
          output: true,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
