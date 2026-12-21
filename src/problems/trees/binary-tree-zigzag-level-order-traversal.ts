import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public List<List<Integer>> zigzagLevelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        boolean rev = false;
        while (!q.isEmpty()) {
            int size = q.size();
            List<Integer> level = new ArrayList<>();
            for (int i = 0; i < size; i++) {
                TreeNode cur = q.poll();
                level.add(cur.val);
                if (cur.left != null) q.offer(cur.left);
                if (cur.right != null) q.offer(cur.right);
            }
            if (rev) Collections.reverse(level);
            res.add(level);
            rev = !rev;
        }
        return res;
    }
}`;

const PYTHON = `class Solution:
    def zigzagLevelOrder(self, root: Optional[TreeNode]) -> list[list[int]]:
        if not root: return []
        res, q, rev = [], deque([root]), False
        while q:
            level = []
            for _ in range(len(q)):
                cur = q.popleft()
                level.append(cur.val)
                if cur.left: q.append(cur.left)
                if cur.right: q.append(cur.right)
            if rev: level.reverse()
            res.append(level)
            rev = not rev
        return res`;

export const zigzagLevelOrderProblem: ProblemDefinition = {
  id: 103,
  slug: "binary-tree-zigzag-level-order-traversal",
  title: "Binary Tree Zigzag Level Order Traversal",
  difficulty: "Medium",
  category: "binary-tree-bfs",
  pattern: "BFS + Alternating Reverse",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/binary-tree-zigzag-level-order-traversal/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0103.Binary%20Tree%20Zigzag%20Level%20Order%20Traversal" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/103/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/binary-tree-zigzag-level-order-traversal" },
  ],
  explanation: {
    problem: "Return level-order traversal alternating left-to-right and right-to-left on successive levels.",
    intuition: ["Keep standard left-to-right BFS enqueue order.", "Track a boolean rev toggling each depth.", "Reverse the collected level list on odd depths."],
    whyItWorks: "Separating queue order from output reversal keeps child traversal bug-free.",
    commonMistake: ["Reversing the order children are pushed into the queue corrupts subsequent levels."],
    edgeCases: ["Empty tree → []"],
    followUps: [{ question: "Avoid reversing the list?", answer: "Use a deque or pre-sized array writing at index i or size - 1 - i." }],
    hints: ["Standard BFS, then reverse every odd-numbered level."],
  },
  inputFields: [{ key: "tree", label: "tree (level-order JSON)", type: "tree", placeholder: "[3,9,20,null,null,15,7]" }],
  validateInput: (input) => (Array.isArray(input.tree) ? null : "Provide a tree array."),
  examples: [
    { name: "Standard", inputLabel: "[3,9,20,null,null,15,7]", input: { tree: [3, 9, 20, null, null, 15, 7] }, expectedOutput: [[3], [20, 9], [15, 7]] },
  ],
  approaches: [
    {
      id: "bfs-zigzag",
      name: "BFS + Toggle Reverse",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(w)",
      intuition: ["Keep queue L→R and reverse output on odd depths."],
      steps: ["Run standard BFS level loop.", "If rev is true, reverse level.", "Toggle rev = !rev."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["depth", "dir", "level"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [3, 9, 20, null, null, 15, 7]) as (number | null)[];
        const sb = new StepBuilder();
        if (tree.length === 0 || tree[0] === null) {
          sb.add({ operation: "Empty tree → []", javaLines: [4], pythonLines: [3], variables: { result: [] }, dataStructures: { tree: [], queue: [], ans: [] }, explanation: "Empty tree returns [].", output: [], isOutputStep: true });
          return sb.build();
        }
        const q: number[] = [0];
        const res: number[][] = [];
        let rev = false;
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
          if (rev) level.reverse();
          res.push(level);
          sb.add({
            operation: `Level ${depth} (${rev ? "←" : "→"}): [${level.join(", ")}]`,
            javaLines: [17, 18, 19],
            pythonLines: [12, 13, 14],
            variables: { depth, rev, size },
            dataStructures: { tree, queue: q.map((idx) => tree[idx] as number), queueTitle: "BFS Queue", ans: res.map((lv) => `[${lv.join(",")}]`) },
            highlights: hl,
            explanation: `Level ${depth} emitted ${rev ? "right-to-left" : "left-to-right"}: [${level.join(", ")}].`,
            isIterationBoundary: true,
            dryRun: { depth, dir: rev ? "R→L" : "L→R", level: JSON.stringify(level) },
          });
          rev = !rev;
          depth++;
        }

        sb.add({
          operation: "Return zigzag levels",
          javaLines: [21],
          pythonLines: [15],
          variables: { result: res },
          dataStructures: { tree, queue: [], queueTitle: "BFS Queue", ans: res.map((lv) => `[${lv.join(",")}]`) },
          explanation: `Zigzag traversal complete: ${JSON.stringify(res)}.`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
