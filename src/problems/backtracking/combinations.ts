import type { ProblemDefinition, RecursionNode, StackFrame } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public List<List<Integer>> combine(int n, int k) {
        List<List<Integer>> res = new ArrayList<>();
        dfs(1, n, k, new ArrayList<>(), res);
        return res;
    }
    private void dfs(int start, int n, int k, List<Integer> path, List<List<Integer>> res) {
        if (path.size() == k) { res.add(new ArrayList<>(path)); return; }
        for (int i = start; i <= n - (k - path.size()) + 1; i++) {
            path.add(i);
            dfs(i + 1, n, k, path, res);
            path.remove(path.size() - 1);
        }
    }
}`;

const PYTHON = `class Solution:
    def combine(self, n: int, k: int) -> list[list[int]]:
        res: list[list[int]] = []
        def dfs(start: int, path: list[int]) -> None:
            if len(path) == k:
                res.append(path[:]); return
            for i in range(start, n - (k - len(path)) + 2):
                path.append(i); dfs(i + 1, path); path.pop()
        dfs(1, [])
        return res`;

export const combinationsProblem: ProblemDefinition = {
  id: 77,
  slug: "combinations",
  title: "Combinations",
  difficulty: "Medium",
  category: "backtracking",
  pattern: "Pruning Combination Tree",
  visualizer: "backtracking",
  leetcodeUrl: "https://leetcode.com/problems/combinations/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/combinations/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0077.Combinations" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/77/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/combinations" },
  ],
  explanation: {
    problem: "Return all possible combinations of k numbers chosen from the range [1, n].",
    intuition: ["Pick numbers in strictly increasing order (start → n) to avoid duplicates.", "Prune the loop upper bound to n - (k - path.size()) + 1 when too few numbers remain.", "Backtrack by popping the last added number after returning."],
    whyItWorks: "Enforcing strictly increasing choices produces each subset exactly once.",
    commonMistake: ["Appending path directly instead of copying new ArrayList<>(path) mutates saved answers."],
    edgeCases: ["k == n → [[1..n]]", "k == 1 → [[1],[2],...,[n]]"],
    followUps: [{ question: "Number of combinations?", answer: "C(n, k) = n! / (k! (n-k)!)." }],
    hints: ["Loop from start up to n - (k - len(path)) + 1."],
  },
  inputFields: [
    { key: "n", label: "n", type: "number", placeholder: "4" },
    { key: "k", label: "k", type: "number", placeholder: "2" },
  ],
  validateInput: (input) => (Number(input.n) >= 1 && Number(input.n) <= 5 && Number(input.k) >= 1 && Number(input.k) <= Number(input.n) ? null : "Require 1 <= k <= n <= 5."),
  examples: [
    { name: "C(4,2)", inputLabel: "n=4, k=2", input: { n: 4, k: 2 }, expectedOutput: [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]] },
    { name: "C(1,1)", inputLabel: "n=1, k=1", input: { n: 1, k: 1 }, expectedOutput: [[1]] },
  ],
  approaches: [
    {
      id: "backtracking",
      name: "Pruned Backtracking",
      isOptimal: true,
      timeComplexity: "O(k · C(n, k))",
      spaceComplexity: "O(k)",
      intuition: ["Pick increasing numbers, prune branches with too few remaining."],
      steps: ["Stop when path.size() == k.", "Try i from start to pruned upper bound.", "Choose i, recurse with i+1, undo i."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["start", "path", "action"],
      simulate: (input) => {
        const n = Number(input.n ?? 4);
        const k = Number(input.k ?? 2);
        const res: number[][] = [];
        const nodes: RecursionNode[] = [];
        const stack: StackFrame[] = [];
        const sb = new StepBuilder();
        let nid = 0;

        const dfs = (start: number, path: number[], parentId: string | null) => {
          const id = `n-${nid++}`;
          const label = `[${path.join(",")}]`;
          const isValid = path.length === k;
          nodes.push({ id, parentId, label, status: isValid ? "valid" : "active", depth: path.length, sublabel: isValid ? "VALID" : undefined });
          stack.push({ id, label: `dfs(${start}, ${label})`, args: { start, path: label }, status: "active" });

          if (isValid) {
            res.push([...path]);
            sb.add({
              operation: `Accept ${label}`,
              javaLines: [8],
              pythonLines: [6],
              variables: { start, size: path.length, count: res.length },
              dataStructures: { results: res.map((r) => `[${r.join(",")}]`), ans: res.map((r) => `[${r.join(",")}]`) },
              recursionTree: [...nodes],
              callStack: [...stack],
              explanation: `Length ${k} reached — save ${label}.`,
              isIterationBoundary: true,
              dryRun: { start, path: label, action: "accept" },
            });
            stack.pop();
            return;
          }

          const limit = n - (k - path.length) + 1;
          for (let i = start; i <= limit; i++) {
            path.push(i);
            dfs(i + 1, path, id);
            path.pop();
          }
          nodes.find((x) => x.id === id)!.status = "returned";
          stack.pop();
        };

        dfs(1, [], null);
        sb.add({
          operation: "Return combinations",
          javaLines: [5],
          pythonLines: [10],
          variables: { result: res },
          dataStructures: { results: res.map((r) => `[${r.join(",")}]`), ans: res.map((r) => `[${r.join(",")}]`) },
          recursionTree: [...nodes],
          callStack: [],
          explanation: `Generated all ${res.length} combination(s).`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
