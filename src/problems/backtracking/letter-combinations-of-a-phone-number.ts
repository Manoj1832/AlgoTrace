import type { ProblemDefinition, RecursionNode, StackFrame } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    private static final String[] MAP = {"","","abc","def","ghi","jkl","mno","pqrs","tuv","wxyz"};
    public List<String> letterCombinations(String digits) {
        List<String> res = new ArrayList<>();
        if (digits.isEmpty()) return res;
        dfs(digits, 0, new StringBuilder(), res);
        return res;
    }
    private void dfs(String d, int i, StringBuilder path, List<String> res) {
        if (i == d.length()) { res.add(path.toString()); return; }
        for (char c : MAP[d.charAt(i) - '0'].toCharArray()) {
            path.append(c);
            dfs(d, i + 1, path, res);
            path.deleteCharAt(path.length() - 1);
        }
    }
}`;

const PYTHON = `class Solution:
    def letterCombinations(self, digits: str) -> list[str]:
        if not digits: return []
        MAP = {"2":"abc","3":"def","4":"ghi","5":"jkl","6":"mno","7":"pqrs","8":"tuv","9":"wxyz"}
        res: list[str] = []
        def dfs(i: int, path: list[str]) -> None:
            if i == len(digits):
                res.append("".join(path)); return
            for c in MAP[digits[i]]:
                path.append(c); dfs(i + 1, path); path.pop()
        dfs(0, [])
        return res`;

const KEYPAD: Record<string, string> = { "2": "abc", "3": "def", "4": "ghi", "5": "jkl", "6": "mno", "7": "pqrs", "8": "tuv", "9": "wxyz" };

export const letterCombinationsProblem: ProblemDefinition = {
  id: 17,
  slug: "letter-combinations-of-a-phone-number",
  title: "Letter Combinations of a Phone Number",
  difficulty: "Medium",
  category: "backtracking",
  pattern: "Phone Keypad Backtracking",
  visualizer: "backtracking",
  leetcodeUrl: "https://leetcode.com/problems/letter-combinations-of-a-phone-number/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/letter-combinations-of-a-phone-number/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0017.Letter%20Combinations%20of%20a%20Phone%20Number" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/17/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/combinations-of-a-phone-number" },
  ],
  explanation: {
    problem: "Given digits 2–9, return all possible letter combinations they can represent on a phone keypad.",
    intuition: ["Each digit maps to 3–4 letters, forming one level of the recursion tree.", "Choose a letter, recurse to i + 1, then undo (pop) to try the next letter.", "Record the path when i == digits.length()."],
    whyItWorks: "DFS explores every root-to-leaf path in the Cartesian product of digit letter sets.",
    commonMistake: ["Forgetting to handle empty input '' → [] (not [''])."],
    edgeCases: ["Empty string '' → []"],
    followUps: [{ question: "Time complexity?", answer: "O(n · 4ⁿ)." }],
    hints: ["Branch one recursion level per digit."],
  },
  inputFields: [{ key: "digits", label: "digits (2-9)", type: "string", placeholder: "23" }],
  validateInput: (input) => (typeof input.digits === "string" && /^[2-9]{0,3}$/.test(input.digits) ? null : "Use up to 3 digits from 2-9."),
  examples: [
    { name: "23", inputLabel: '"23"', input: { digits: "23" }, expectedOutput: ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"] },
    { name: "Empty", inputLabel: '""', input: { digits: "" }, expectedOutput: [] },
  ],
  approaches: [
    {
      id: "backtracking",
      name: "DFS Backtracking",
      isOptimal: true,
      timeComplexity: "O(n · 4ⁿ)",
      spaceComplexity: "O(n)",
      intuition: ["Choose a letter per digit, recurse, undo on return."],
      steps: ["Handle empty digits.", "Recurse across mapped letters at index i.", "Emit path at depth len(digits)."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["i", "path", "action"],
      simulate: (input) => {
        const digits = typeof input.digits === "string" ? input.digits : "23";
        const sb = new StepBuilder();
        const res: string[] = [];
        const nodes: RecursionNode[] = [];
        const stack: StackFrame[] = [];
        let nid = 0;

        if (!digits) {
          sb.add({ operation: "Empty → []", javaLines: [5], pythonLines: [3], variables: { result: [] }, dataStructures: { results: [], ans: [] }, explanation: "Empty input returns [].", output: [], isOutputStep: true });
          return sb.build();
        }

        const dfs = (i: number, path: string, parentId: string | null) => {
          const id = `n-${nid++}`;
          nodes.push({ id, parentId, label: path || '""', status: i === digits.length ? "valid" : "active", depth: i, sublabel: i === digits.length ? "VALID" : undefined });
          stack.push({ id, label: `dfs(${i}, "${path}")`, args: { i, path }, status: "active" });

          if (i === digits.length) {
            res.push(path);
            sb.add({
              operation: `Accept "${path}"`,
              javaLines: [10],
              pythonLines: [8],
              variables: { i, path, count: res.length },
              dataStructures: { results: [...res], ans: [...res] },
              callStack: [...stack],
              recursionTree: [...nodes],
              explanation: `Completed combination "${path}" — add to results.`,
              isIterationBoundary: true,
              dryRun: { i, path, action: "accept" },
            });
            stack.pop();
            return;
          }

          for (const ch of KEYPAD[digits[i]] ?? "") {
            dfs(i + 1, path + ch, id);
          }
          nodes.find((n) => n.id === id)!.status = "returned";
          stack.pop();
        };

        dfs(0, "", null);
        sb.add({
          operation: "Return combinations",
          javaLines: [7],
          pythonLines: [12],
          variables: { result: res },
          dataStructures: { results: [...res], ans: [...res] },
          recursionTree: [...nodes],
          callStack: [],
          explanation: `Generated ${res.length} letter combination(s).`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
