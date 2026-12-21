import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            int size = q.size();
            List<Integer> level = new ArrayList<>();
            for (int i = 0; i < size; i++) {
                TreeNode cur = q.poll();
                level.add(cur.val);
                if (cur.left != null) q.offer(cur.left);
                if (cur.right != null) q.offer(cur.right);
            }
            res.add(level);
        }
        return res;
    }
}`;

const PYTHON = `class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> list[list[int]]:
        if not root: return []
        res, q = [], deque([root])
        while q:
            level = []
            for _ in range(len(q)):
                cur = q.popleft()
                level.append(cur.val)
                if cur.left: q.append(cur.left)
                if cur.right: q.append(cur.right)
            res.append(level)
        return res`;

export const levelOrderProblem: ProblemDefinition = {
  id: 102,
  slug: "binary-tree-level-order-traversal",
  title: "Binary Tree Level Order Traversal",
  difficulty: "Medium",
  category: "binary-tree-bfs",
  pattern: "BFS Queue Level Snapshot",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/binary-tree-level-order-traversal/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/binary-tree-level-order-traversal/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0102.Binary%20Tree%20Level%20Order%20Traversal" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/102/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/level-order-traversal-of-binary-tree" },
  ],
  explanation: {
    problem: "Return the level-by-level (left to right) node values of a binary tree.",
    intuition: ["Use a FIFO queue seeded with root.", "Snapshot size = q.size() before each level loop.", "Pop exactly size nodes while enqueuing their children for the next level."],
    whyItWorks: "Freezing q.size() cleanly separates nodes of the current depth from newly discovered children.",
    commonMistake: ["Calling q.size() directly in the loop condition mixes levels together."],
    edgeCases: ["Empty tree → []"],
    followUps: [{ question: "Bottom-up level order?", answer: "Reverse res at the end (LeetCode 107)." }],
    hints: ["Snapshot q.size() at the start of every level."],
  },
  inputFields: [{ key: "tree", label: "tree (level-order JSON)", type: "tree", placeholder: "[3,9,20,null,null,15,7]" }],
  validateInput: (input) => (Array.isArray(input.tree) ? null : "Provide a tree array."),
  examples: [
    { name: "Standard", inputLabel: "[3,9,20,null,null,15,7]", input: { tree: [3, 9, 20, null, null, 15, 7] }, expectedOutput: [[3], [9, 20], [15, 7]] },
    { name: "Empty", inputLabel: "[]", input: { tree: [] }, expectedOutput: [] },
  ],
  approaches: [
    {
      id: "bfs",
      name: "BFS Queue",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(w)",
      intuition: ["Process one frozen queue size per level."],
      steps: ["Push root into queue.", "Loop while queue non-empty.", "Pop size nodes into level list and push children.", "Append level to res."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["depth", "size", "level", "queue"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [3, 9, 20, null, null, 15, 7]) as (number | null)[];
        const sb = new StepBuilder();
        if (tree.length === 0 || tree[0] === null) {
          sb.add({ operation: "Empty tree → []", javaLines: [4], pythonLines: [3], variables: { result: [] }, dataStructures: { tree: [], queue: [], ans: [] }, explanation: "Root is null — return [].", output: [], isOutputStep: true });
          return sb.build();
        }
        const q: number[] = [0];
        const res: number[][] = [];
        let depth = 0;

        while (q.length > 0) {
          const size = q.length;
          const level: number[] = [];
          const hl: { target: "node"; key: number; color: "blue" }[] = [];
          for (let i = 0; i < size; i++) {
            const idx = q.shift()!;
            level.push(tree[idx] as number);
            hl.push({ target: "node", key: idx, color: "blue" });
            const l = 2 * idx + 1, r = 2 * idx + 2;
            if (l < tree.length && tree[l] !== null) q.push(l);
            if (r < tree.length && tree[r] !== null) q.push(r);
          }
          res.push(level);
          sb.add({
            operation: `Level ${depth}: [${level.join(", ")}]`,
            javaLines: [8, 12, 16],
            pythonLines: [7, 9, 12],
            variables: { depth, size, resCount: res.length },
            dataStructures: { tree, queue: q.map((idx) => tree[idx] as number), queueTitle: "BFS Queue", ans: res.map((lv) => `[${lv.join(",")}]`) },
            highlights: hl,
            explanation: `Popped ${size} node(s) at depth ${depth}: [${level.join(", ")}].`,
            isIterationBoundary: true,
            dryRun: { depth, size, level: JSON.stringify(level), queue: JSON.stringify(q.map((idx) => tree[idx])) },
          });
          depth++;
        }

        sb.add({
          operation: "Return levels",
          javaLines: [18],
          pythonLines: [13],
          variables: { result: res },
          dataStructures: { tree, queue: [], queueTitle: "BFS Queue", ans: res.map((lv) => `[${lv.join(",")}]`) },
          explanation: `Collected ${res.length} level(s).`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
