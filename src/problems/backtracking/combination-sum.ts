import type { ProblemDefinition, RecursionNode, StackFrame } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        List<List<Integer>> res = new ArrayList<>();
        dfs(candidates, 0, target, new ArrayList<>(), res);
        return res;
    }
    private void dfs(int[] c, int idx, int rem, List<Integer> path, List<List<Integer>> res) {
        if (rem == 0) { res.add(new ArrayList<>(path)); return; }
        if (rem < 0 || idx == c.length) return;
        path.add(c[idx]);
        dfs(c, idx, rem - c[idx], path, res);
        path.remove(path.size() - 1);
        dfs(c, idx + 1, rem, path, res);
    }
}`;

const PYTHON = `class Solution:
    def combinationSum(self, candidates: list[int], target: int) -> list[list[int]]:
        res: list[list[int]] = []
        def dfs(idx: int, rem: int, path: list[int]) -> None:
            if rem == 0: res.append(path[:]); return
            if rem < 0 or idx == len(candidates): return
            path.append(candidates[idx])
            dfs(idx, rem - candidates[idx], path)
            path.pop()
            dfs(idx + 1, rem, path)
        dfs(0, target, [])
        return res`;

export const combinationSumProblem: ProblemDefinition = {
  id: 39,
  slug: "combination-sum",
  title: "Combination Sum",
  difficulty: "Medium",
  category: "backtracking",
  pattern: "Include / Skip Backtracking",
  visualizer: "backtracking",
  leetcodeUrl: "https://leetcode.com/problems/combination-sum/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/combination-sum/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0039.Combination%20Sum" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/39/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/combination-target-sum" },
  ],
  explanation: {
    problem: "Return all unique combinations of candidates that sum to target. Each number may be reused unlimited times.",
    intuition: ["At index idx, either TAKE candidates[idx] (staying at idx for reuse) or SKIP it (advancing to idx + 1).", "Accept path when rem == 0.", "Prune when rem < 0 or idx == len."],
    whyItWorks: "Fixing index order prevents duplicate permutations like [2, 3] and [3, 2].",
    commonMistake: ["Advancing idx + 1 on the take branch disallows reusing the same candidate."],
    edgeCases: ["No combination sums to target → []"],
    followUps: [{ question: "Each number used at most once?", answer: "Sort candidates, skip duplicates, and pass idx + 1 on take (LeetCode 40)." }],
    hints: ["Take (stay at idx, rem - c[idx]) or skip (move to idx + 1, rem)."],
  },
  inputFields: [
    { key: "candidates", label: "candidates", type: "number-array", placeholder: "2, 3, 6, 7" },
    { key: "target", label: "target", type: "number", placeholder: "7" },
  ],
  validateInput: (input) => (Array.isArray(input.candidates) && Number(input.target) > 0 ? null : "Provide candidates and positive target."),
  examples: [
    { name: "Target 7", inputLabel: "[2,3,6,7], target=7", input: { candidates: [2, 3, 6, 7], target: 7 }, expectedOutput: [[2, 2, 3], [7]] },
    { name: "No Match", inputLabel: "[2], target=1", input: { candidates: [2], target: 1 }, expectedOutput: [] },
  ],
  approaches: [
    {
      id: "include-skip",
      name: "Include / Skip Tree",
      isOptimal: true,
      timeComplexity: "O(2^(t/m))",
      spaceComplexity: "O(t/m)",
      intuition: ["Take current candidate (reusable) or skip to next."],
      steps: ["Accept when rem == 0.", "Prune when rem < 0 or idx == n.", "Branch take (idx) and skip (idx+1)."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["idx", "rem", "path"],
      simulate: (input) => {
        const c = (Array.isArray(input.candidates) ? input.candidates : [2, 3, 6, 7]).map(Number);
        const target = Number(input.target ?? 7);
        const res: number[][] = [];
        const nodes: RecursionNode[] = [];
        const stack: StackFrame[] = [];
        const sb = new StepBuilder();
        let nid = 0;

        const dfs = (idx: number, rem: number, path: number[], parentId: string | null) => {
          const id = `c-${nid++}`;
          const label = `[${path.join(",")}]`;
          const status = rem === 0 ? "valid" : rem < 0 || idx === c.length ? "pruned" : "active";
          if (nodes.length < 24) {
            nodes.push({ id, parentId, label, status, depth: path.length, sublabel: rem === 0 ? "VALID" : rem < 0 ? "PRUNE" : undefined });
          }
          stack.push({ id, label: `dfs(${idx}, rem=${rem})`, args: { idx, rem }, status: "active" });

          if (rem === 0) {
            res.push([...path]);
            sb.add({
              operation: `Accept ${label}`,
              javaLines: [8],
              pythonLines: [5],
              variables: { idx, rem, count: res.length },
              dataStructures: { results: res.map((r) => `[${r.join(",")}]`), ans: res.map((r) => `[${r.join(",")}]`) },
              recursionTree: [...nodes],
              callStack: [...stack],
              explanation: `rem == 0 — save valid combination ${label}.`,
              isIterationBoundary: true,
              dryRun: { idx, rem, path: label },
            });
            stack.pop();
            return;
          }
          if (rem < 0 || idx === c.length) { stack.pop(); return; }
          path.push(c[idx]);
          dfs(idx, rem - c[idx], path, id);
          path.pop();
          dfs(idx + 1, rem, path, id);
          stack.pop();
        };

        dfs(0, target, [], null);
        sb.add({
          operation: "Return combinations",
          javaLines: [5],
          pythonLines: [12],
          variables: { result: res },
          dataStructures: { results: res.map((r) => `[${r.join(",")}]`), ans: res.map((r) => `[${r.join(",")}]`) },
          recursionTree: [...nodes],
          callStack: [],
          explanation: `Found ${res.length} valid combination(s) summing to ${target}.`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
