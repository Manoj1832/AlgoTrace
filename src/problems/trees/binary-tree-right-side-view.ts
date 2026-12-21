import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public List<Integer> rightSideView(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            int size = q.size();
            for (int i = 0; i < size; i++) {
                TreeNode cur = q.poll();
                if (i == size - 1) res.add(cur.val);
                if (cur.left != null) q.offer(cur.left);
                if (cur.right != null) q.offer(cur.right);
            }
        }
        return res;
    }
}`;

const PYTHON = `class Solution:
    def rightSideView(self, root: Optional[TreeNode]) -> list[int]:
        if not root: return []
        res, q = [], deque([root])
        while q:
            size = len(q)
            for i in range(size):
                cur = q.popleft()
                if i == size - 1: res.append(cur.val)
                if cur.left: q.append(cur.left)
                if cur.right: q.append(cur.right)
        return res`;

export const rightSideViewProblem: ProblemDefinition = {
  id: 199,
  slug: "binary-tree-right-side-view",
  title: "Binary Tree Right Side View",
  difficulty: "Medium",
  category: "binary-tree-bfs",
  pattern: "BFS Last Node per Level",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/binary-tree-right-side-view/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/binary-tree-right-side-view/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0199.Binary%20Tree%20Right%20Side%20View" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/199/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/binary-tree-right-side-view" },
  ],
  explanation: {
    problem: "Return the values of nodes visible when looking at a binary tree from the right side, top to bottom.",
    intuition: ["Run level-order BFS.", "The rightmost node at each level is the last one popped (i == size - 1).", "Append that node's value to res."],
    whyItWorks: "Even if the left subtree goes deeper than the right, BFS picks the rightmost node at every depth.",
    commonMistake: ["Following only root.right pointers misses deeper left-subtree nodes."],
    edgeCases: ["Empty tree → []", "Left-skewed tree returns all nodes"],
    followUps: [{ question: "DFS alternative?", answer: "Traverse root → right → left and record the first node seen at each depth." }],
    hints: ["Keep the last node processed in each BFS level."],
  },
  inputFields: [{ key: "tree", label: "tree (level-order JSON)", type: "tree", placeholder: "[1,2,3,null,5,null,4]" }],
  validateInput: (input) => (Array.isArray(input.tree) ? null : "Provide a tree array."),
  examples: [
    { name: "Standard", inputLabel: "[1,2,3,null,5,null,4]", input: { tree: [1, 2, 3, null, 5, null, 4] }, expectedOutput: [1, 3, 4] },
    { name: "Empty", inputLabel: "[]", input: { tree: [] }, expectedOutput: [] },
  ],
  approaches: [
    {
      id: "bfs-right",
      name: "BFS Level End",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(w)",
      intuition: ["Record the last node popped at every BFS depth."],
      steps: ["Seed queue with root.", "For each level, pop size nodes.", "Record node when i == size - 1."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["depth", "visible", "queue"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [1, 2, 3, null, 5, null, 4]) as (number | null)[];
        const sb = new StepBuilder();
        if (tree.length === 0 || tree[0] === null) {
          sb.add({ operation: "Empty tree → []", javaLines: [4], pythonLines: [3], variables: { result: [] }, dataStructures: { tree: [], queue: [], ans: [] }, explanation: "Empty tree returns [].", output: [], isOutputStep: true });
          return sb.build();
        }
        const q: number[] = [0];
        const res: number[] = [];
        let depth = 0;

        while (q.length > 0) {
          const size = q.length;
          let lastIdx = -1;
          for (let i = 0; i < size; i++) {
            const idx = q.shift()!;
            lastIdx = idx;
            const l = 2 * idx + 1, r = 2 * idx + 2;
            if (l < tree.length && tree[l] !== null) q.push(l);
            if (r < tree.length && tree[r] !== null) q.push(r);
          }
          res.push(tree[lastIdx] as number);
          sb.add({
            operation: `Depth ${depth}: visible ${tree[lastIdx]}`,
            javaLines: [11],
            pythonLines: [9],
            variables: { depth, visible: tree[lastIdx], size },
            dataStructures: { tree, queue: q.map((idx) => tree[idx] as number), queueTitle: "BFS Queue", ans: [...res] },
            highlights: [{ target: "node", key: lastIdx, color: "green", label: "view" }],
            explanation: `Rightmost node at depth ${depth} is ${tree[lastIdx]}.`,
            isIterationBoundary: true,
            dryRun: { depth, visible: tree[lastIdx] as number, queue: JSON.stringify(q.map((idx) => tree[idx])) },
          });
          depth++;
        }

        sb.add({
          operation: "Return view",
          javaLines: [16],
          pythonLines: [12],
          variables: { result: res },
          dataStructures: { tree, queue: [], queueTitle: "BFS Queue", ans: [...res] },
          explanation: `Right side view: ${JSON.stringify(res)}.`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
