import type { ProblemDefinition, RecursionNode, StackFrame } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        dfs(nums, new boolean[nums.length], new ArrayList<>(), res);
        return res;
    }
    private void dfs(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> res) {
        if (path.size() == nums.length) { res.add(new ArrayList<>(path)); return; }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true; path.add(nums[i]);
            dfs(nums, used, path, res);
            path.remove(path.size() - 1); used[i] = false;
        }
    }
}`;

const PYTHON = `class Solution:
    def permute(self, nums: list[int]) -> list[list[int]]:
        res: list[list[int]] = []
        used = [False] * len(nums)
        def dfs(path: list[int]) -> None:
            if len(path) == len(nums):
                res.append(path[:]); return
            for i, x in enumerate(nums):
                if used[i]: continue
                used[i] = True; path.append(x)
                dfs(path)
                path.pop(); used[i] = False
        dfs([])
        return res`;

export const permutationsProblem: ProblemDefinition = {
  id: 46,
  slug: "permutations",
  title: "Permutations",
  difficulty: "Medium",
  category: "backtracking",
  pattern: "Used-Flag Decision Tree",
  visualizer: "backtracking",
  leetcodeUrl: "https://leetcode.com/problems/permutations/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/permutations/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0000-0099/0046.Permutations" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/46/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/permutations" },
  ],
  explanation: {
    problem: "Given distinct integers nums, return all possible permutations in any order.",
    intuition: ["At each level, pick any unused element and mark used[i] = true.", "Recurse until path.size() == nums.length.", "Undo by popping path and setting used[i] = false."],
    whyItWorks: "Tracking used[] guarantees every index appears exactly once per root-to-leaf permutation.",
    commonMistake: ["Forgetting to copy path when saving to res leaves all entries empty after backtracking."],
    edgeCases: ["Single element [1] → [[1]]"],
    followUps: [{ question: "With duplicate elements?", answer: "Sort nums and skip duplicates with if (i > 0 && nums[i] == nums[i-1] && !used[i-1]) continue (LeetCode 47)." }],
    hints: ["Try every unused index, recurse, then unmark and pop."],
  },
  inputFields: [{ key: "nums", label: "nums (max 3-4)", type: "number-array", placeholder: "1, 2, 3" }],
  validateInput: (input) => (Array.isArray(input.nums) && input.nums.length >= 1 && input.nums.length <= 3 ? null : "Use 1 to 3 elements for a clear recursion tree."),
  examples: [
    { name: "[1,2,3]", inputLabel: "[1,2,3]", input: { nums: [1, 2, 3] }, expectedOutput: [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]] },
    { name: "[1]", inputLabel: "[1]", input: { nums: [1] }, expectedOutput: [[1]] },
  ],
  approaches: [
    {
      id: "used-flag-dfs",
      name: "Used-Flag Backtracking",
      isOptimal: true,
      timeComplexity: "O(n · n!)",
      spaceComplexity: "O(n)",
      intuition: ["Branch on all unused indices, restore on backtrack."],
      steps: ["Save copy of path when full.", "For each unused i, mark used, push, recurse, pop, unmark."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["path", "used", "action"],
      simulate: (input) => {
        const nums = (Array.isArray(input.nums) ? input.nums : [1, 2, 3]).map(Number);
        const used = Array(nums.length).fill(false);
        const res: number[][] = [];
        const nodes: RecursionNode[] = [];
        const stack: StackFrame[] = [];
        const sb = new StepBuilder();
        let nid = 0;

        const dfs = (path: number[], parentId: string | null) => {
          const id = `p-${nid++}`;
          const label = `[${path.join(", ")}]`;
          const isValid = path.length === nums.length;
          nodes.push({ id, parentId, label, status: isValid ? "valid" : "active", depth: path.length, sublabel: isValid ? "VALID" : undefined });
          stack.push({ id, label: `dfs(${label})`, args: { path: label }, status: "active" });

          if (isValid) {
            res.push([...path]);
            sb.add({
              operation: `Accept ${label}`,
              javaLines: [8],
              pythonLines: [7],
              variables: { path: label, count: res.length },
              dataStructures: { results: res.map((r) => `[${r.join(",")}]`), ans: res.map((r) => `[${r.join(",")}]`) },
              recursionTree: [...nodes],
              callStack: [...stack],
              explanation: `Complete permutation ${label} — add copy to results.`,
              isIterationBoundary: true,
              dryRun: { path: label, used: JSON.stringify(used), action: "accept" },
            });
            stack.pop();
            return;
          }

          for (let i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true;
            path.push(nums[i]);
            dfs(path, id);
            path.pop();
            used[i] = false;
          }
          nodes.find((n) => n.id === id)!.status = "returned";
          stack.pop();
        };

        dfs([], null);
        sb.add({
          operation: "Return permutations",
          javaLines: [5],
          pythonLines: [14],
          variables: { result: res },
          dataStructures: { results: res.map((r) => `[${r.join(",")}]`), ans: res.map((r) => `[${r.join(",")}]`) },
          recursionTree: [...nodes],
          callStack: [],
          explanation: `Generated all ${res.length} permutation(s).`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
