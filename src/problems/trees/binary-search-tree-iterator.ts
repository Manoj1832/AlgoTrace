import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class BSTIterator {
    private Deque<TreeNode> st = new ArrayDeque<>();
    public BSTIterator(TreeNode root) { pushLeft(root); }
    public int next() {
        TreeNode node = st.pop();
        pushLeft(node.right);
        return node.val;
    }
    public boolean hasNext() { return !st.isEmpty(); }
    private void pushLeft(TreeNode cur) {
        while (cur != null) { st.push(cur); cur = cur.left; }
    }
}`;

const PYTHON = `class BSTIterator:
    def __init__(self, root: Optional[TreeNode]):
        self.st: list[TreeNode] = []
        self._push_left(root)
    def _push_left(self, cur):
        while cur: self.st.append(cur); cur = cur.left
    def next(self) -> int:
        node = self.st.pop()
        self._push_left(node.right)
        return node.val
    def hasNext(self) -> bool:
        return bool(self.st)`;

export const bstIteratorProblem: ProblemDefinition = {
  id: 173,
  slug: "binary-search-tree-iterator",
  title: "Binary Search Tree Iterator",
  difficulty: "Medium",
  category: "binary-tree-general",
  pattern: "Controlled Left-Spine Stack",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/binary-search-tree-iterator/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/binary-search-tree-iterator/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0173.Binary%20Search%20Tree%20Iterator" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/173/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/binary-search-tree-iterator" },
  ],
  explanation: {
    problem: "Implement an iterator over a BST returning values in ascending inorder using O(h) memory and amortized O(1) next().",
    intuition: ["Maintain a stack holding the current left spine.", "pushLeft(root) initializes the smallest element on top of the stack.", "On next(), pop the top node and call pushLeft(node.right)."],
    whyItWorks: "Each node is pushed and popped exactly once across the entire iteration — amortized O(1) time and O(h) space.",
    commonMistake: ["Flattening the entire BST into an array uses O(n) memory instead of O(h)."],
    edgeCases: ["hasNext() is simply !st.isEmpty()"],
    followUps: [{ question: "Why amortized O(1)?", answer: "n total nodes are pushed/popped over n calls to next()." }],
    hints: ["Keep only the left spine on a stack and pushLeft(node.right) on each next()."],
  },
  inputFields: [{ key: "tree", label: "BST (level-order JSON)", type: "tree", placeholder: "[7,3,15,null,null,9,20]" }],
  validateInput: (input) => (Array.isArray(input.tree) && input.tree.length > 0 ? null : "Provide a non-empty BST."),
  examples: [
    { name: "Standard BST", inputLabel: "[7,3,15,null,null,9,20]", input: { tree: [7, 3, 15, null, null, 9, 20] }, expectedOutput: [3, 7, 9, 15, 20] },
  ],
  approaches: [
    {
      id: "left-spine-stack",
      name: "Left-Spine Stack",
      isOptimal: true,
      timeComplexity: "O(1) avg next()",
      spaceComplexity: "O(h)",
      intuition: ["Pause inorder recursion explicitly on a stack."],
      steps: ["Constructor pushes root's left spine.", "next() pops top and pushes its right child's left spine.", "hasNext() checks !stack.isEmpty()."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["next()", "stack"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [7, 3, 15, null, null, 9, 20]) as (number | null)[];
        const hasVal = (i: number) => i < tree.length && tree[i] !== null;
        const st: number[] = [];
        const emitted: number[] = [];
        const sb = new StepBuilder();

        const pushLeft = (idx: number) => {
          let cur = idx;
          while (hasVal(cur)) { st.push(cur); cur = 2 * cur + 1; }
        };

        pushLeft(0);
        sb.add({
          operation: "Init pushLeft(root)",
          javaLines: [3, 11],
          pythonLines: [4, 6],
          variables: { stackSize: st.length },
          dataStructures: { tree, stack: st.map((i) => tree[i] as number), stackTitle: "Left-Spine Stack", ans: [] },
          explanation: `Pushed left spine onto stack: [${st.map((i) => tree[i]).join(", ")}].`,
          dryRun: { "next()": "-", stack: JSON.stringify(st.map((i) => tree[i])) },
        });

        while (st.length > 0) {
          const idx = st.pop()!;
          const v = tree[idx] as number;
          pushLeft(2 * idx + 2);
          emitted.push(v);
          sb.add({
            operation: `next() → ${v}`,
            javaLines: [5, 6, 7],
            pythonLines: [8, 9, 10],
            variables: { val: v, stackSize: st.length },
            dataStructures: { tree, stack: st.map((i) => tree[i] as number), stackTitle: "Left-Spine Stack", ans: [...emitted] },
            highlights: [{ target: "node", key: idx, color: "green", label: String(v) }],
            explanation: `Popped ${v}, pushed its right child's left spine.`,
            isIterationBoundary: true,
            dryRun: { "next()": v, stack: JSON.stringify(st.map((i) => tree[i])) },
          });
        }

        sb.add({ operation: "Iterator exhausted", javaLines: [9], pythonLines: [12], variables: { result: emitted }, dataStructures: { tree, stack: [], stackTitle: "Left-Spine Stack", ans: [...emitted] }, explanation: `Emitted ascending inorder: ${JSON.stringify(emitted)}.`, output: emitted, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
