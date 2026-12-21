import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean isIsomorphic(String s, String t) {
        Map<Character, Character> st = new HashMap<>(), ts = new HashMap<>();
        for (int i = 0; i < s.length(); i++) {
            char a = s.charAt(i), b = t.charAt(i);
            if ((st.containsKey(a) && st.get(a) != b) || (ts.containsKey(b) && ts.get(b) != a)) return false;
            st.put(a, b);
            ts.put(b, a);
        }
        return true;
    }
}`;

const PYTHON = `class Solution:
    def isIsomorphic(self, s: str, t: str) -> bool:
        st, ts = {}, {}
        for a, b in zip(s, t):
            if (a in st and st[a] != b) or (b in ts and ts[b] != a):
                return False
            st[a] = b
            ts[b] = a
        return True`;

export const isomorphicStringsProblem: ProblemDefinition = {
  id: 205,
  slug: "isomorphic-strings",
  title: "Isomorphic Strings",
  difficulty: "Easy",
  category: "hashmap",
  pattern: "Bijection Two-Map Check",
  visualizer: "hashmap",
  leetcodeUrl: "https://leetcode.com/problems/isomorphic-strings/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/isomorphic-strings/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0205.Isomorphic%20Strings" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/205/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/isomorphic-strings" },
  ],
  explanation: {
    problem: "Return true if characters in s can be replaced one-to-one to form t while preserving order.",
    intuition: ["Maintain both s→t and t→s maps.", "Two characters from s cannot map to the same character in t.", "Mismatch in either direction returns false immediately."],
    whyItWorks: "Checking both directions enforces a strict bijection.",
    commonMistake: ["Using only one map allows 'ab' → 'aa'."],
    edgeCases: ["'badc' vs 'baba' → false"],
    followUps: [{ question: "Alternative without two maps?", answer: "Track last seen index of each char in int[256] arrays and verify equality." }],
    hints: ["Enforce a 1-to-1 mapping in both directions."],
  },
  inputFields: [
    { key: "s", label: "s", type: "string", placeholder: "egg" },
    { key: "t", label: "t", type: "string", placeholder: "add" },
  ],
  validateInput: (input) => (typeof input.s === "string" && typeof input.t === "string" && input.s.length === input.t.length ? null : "Strings must have equal length."),
  examples: [
    { name: "Valid", inputLabel: 's="egg", t="add"', input: { s: "egg", t: "add" }, expectedOutput: true },
    { name: "Conflict", inputLabel: 's="foo", t="bar"', input: { s: "foo", t: "bar" }, expectedOutput: false },
    { name: "Reverse Conflict", inputLabel: 's="badc", t="baba"', input: { s: "badc", t: "baba" }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "two-maps",
      name: "Bijection Maps",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1) charset",
      intuition: ["Verify s→t and t→s consistency at each index."],
      steps: ["Loop i through s and t.", "If existing mapping disagrees, return false.", "Record both directions."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "a→b", "status"],
      simulate: (input) => {
        const s = typeof input.s === "string" ? input.s : "egg";
        const t = typeof input.t === "string" ? input.t : "add";
        const st: Record<string, string> = {};
        const ts: Record<string, string> = {};
        const sb = new StepBuilder();

        for (let i = 0; i < s.length; i++) {
          const a = s[i], b = t[i];
          const conflict = (st[a] !== undefined && st[a] !== b) || (ts[b] !== undefined && ts[b] !== a);
          if (conflict) {
            sb.add({
              operation: `Conflict '${a}' ↔ '${b}'`,
              javaLines: [6],
              pythonLines: [5, 6],
              variables: { i, a, b, result: false },
              pointers: { i },
              dataStructures: { array: Array.from(s), arrayLabel: "s", map: { ...st }, mapTitle: "s → t" },
              highlights: [{ target: "array", key: i, color: "red", label: "clash" }],
              explanation: `'${a}' ↔ '${b}' violates 1-to-1 bijection — return false.`,
              output: false,
              isOutputStep: true,
              dryRun: { i, "a→b": `${a}→${b}`, status: "false" },
            });
            return sb.build();
          }
          st[a] = b; ts[b] = a;
          sb.add({
            operation: `Map '${a}' ↔ '${b}'`,
            javaLines: [7, 8],
            pythonLines: [7, 8],
            variables: { i, a, b },
            pointers: { i },
            dataStructures: { array: Array.from(s), arrayLabel: "s", map: { ...st }, mapTitle: "s → t" },
            highlights: [{ target: "array", key: i, color: "green", label: b }],
            explanation: `Mapped '${a}' ↔ '${b}' consistently.`,
            isIterationBoundary: true,
            dryRun: { i, "a→b": `${a}→${b}`, status: "ok" },
          });
        }

        sb.add({
          operation: "Return true",
          javaLines: [10],
          pythonLines: [9],
          variables: { result: true },
          dataStructures: { array: Array.from(s), arrayLabel: "s", map: { ...st }, mapTitle: "s → t" },
          explanation: "All character pairs form a valid bijection.",
          output: true,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
