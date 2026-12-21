import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public List<Double> averageOfLevels(TreeNode root) {
        List<Double> res = new ArrayList<>();
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            int size = q.size();
            double sum = 0;
            for (int i = 0; i < size; i++) {
                TreeNode cur = q.poll();
                sum += cur.val;
                if (cur.left != null) q.offer(cur.left);
                if (cur.right != null) q.offer(cur.right);
            }
            res.add(sum / size);
        }
        return res;
    }
}`;

const PYTHON = `class Solution:
    def averageOfLevels(self, root: Optional[TreeNode]) -> list[float]:
        res, q = [], deque([root])
        while q:
            size, total = len(q), 0
            for _ in range(size):
                cur = q.popleft()
                total += cur.val
                if cur.left: q.append(cur.left)
                if cur.right: q.append(cur.right)
            res.append(total / size)
        return res`;

export const averageOfLevelsProblem: ProblemDefinition = {
  id: 637,
  slug: "average-of-levels-in-binary-tree",
  title: "Average of Levels in Binary Tree",
  difficulty: "Easy",
  category: "binary-tree-bfs",
  pattern: "BFS Level Sum & Average",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/average-of-levels-in-binary-tree/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/average-of-levels-in-binary-tree/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0600-0699/0637.Average%20of%20Levels%20in%20Binary%20Tree" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/637/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/average-of-levels-in-binary-tree" },
  ],
  explanation: {
    problem: "Return the average value of nodes on each level of a binary tree.",
    intuition: ["Run BFS level-by-level using q.size().", "Accumulate level sum as double/long to avoid int overflow.", "Append sum / size after finishing each level."],
    whyItWorks: "Processing one frozen level at a time gives exact sum and count for each depth.",
    commonMistake: ["Using 32-bit int for sum overflows when node values approach INT_MAX."],
    edgeCases: ["Single node → [node.val]"],
    followUps: [{ question: "Why double sum in Java?", answer: "Avoids both integer overflow and integer division truncation." }],
    hints: ["Sum each BFS level and divide by level size."],
  },
  inputFields: [{ key: "tree", label: "tree (level-order JSON)", type: "tree", placeholder: "[3,9,20,null,null,15,7]" }],
  validateInput: (input) => (Array.isArray(input.tree) && input.tree.length > 0 ? null : "Provide a non-empty tree."),
  examples: [
    { name: "Standard", inputLabel: "[3,9,20,null,null,15,7]", input: { tree: [3, 9, 20, null, null, 15, 7] }, expectedOutput: [3, 14.5, 11] },
  ],
  approaches: [
    {
      id: "bfs-avg",
      name: "BFS Level Averages",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(w)",
      intuition: ["Average every frozen BFS level."],
      steps: ["Seed queue with root.", "Sum size nodes at each level.", "Push sum / size to res."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["depth", "sum", "size", "avg"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [3, 9, 20, null, null, 15, 7]) as (number | null)[];
        const sb = new StepBuilder();
        const q: number[] = [0];
        const res: number[] = [];
        let depth = 0;

        while (q.length > 0) {
          const size = q.length;
          let sum = 0;
          const hl: { target: "node"; key: number; color: "blue" }[] = [];
          for (let i = 0; i < size; i++) {
            const idx = q.shift()!;
            sum += tree[idx] as number;
            hl.push({ target: "node", key: idx, color: "blue" });
            const l = 2 * idx + 1, r = 2 * idx + 2;
            if (l < tree.length && tree[l] !== null) q.push(l);
            if (r < tree.length && tree[r] !== null) q.push(r);
          }
          const avg = sum / size;
          res.push(avg);
          sb.add({
            operation: `Level ${depth}: avg = ${avg}`,
            javaLines: [15],
            pythonLines: [11],
            variables: { depth, sum, size, avg },
            dataStructures: { tree, queue: q.map((idx) => tree[idx] as number), queueTitle: "BFS Queue", ans: [...res] },
            highlights: hl,
            explanation: `Level ${depth}: ${sum} / ${size} = ${avg}.`,
            isIterationBoundary: true,
            dryRun: { depth, sum, size, avg },
          });
          depth++;
        }

        sb.add({
          operation: "Return averages",
          javaLines: [17],
          pythonLines: [12],
          variables: { result: res },
          dataStructures: { tree, queue: [], queueTitle: "BFS Queue", ans: [...res] },
          explanation: `Averages per level: ${JSON.stringify(res)}.`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
