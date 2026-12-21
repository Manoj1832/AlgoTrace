import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    private int pre = 0;
    private Map<Integer, Integer> inPos = new HashMap<>();
    public TreeNode buildTree(int[] preorder, int[] inorder) {
        for (int i = 0; i < inorder.length; i++) inPos.put(inorder[i], i);
        return build(preorder, 0, inorder.length - 1);
    }
    private TreeNode build(int[] preorder, int l, int r) {
        if (l > r) return null;
        int val = preorder[pre++];
        TreeNode root = new TreeNode(val);
        int mid = inPos.get(val);
        root.left = build(preorder, l, mid - 1);
        root.right = build(preorder, mid + 1, r);
        return root;
    }
}`;

const PYTHON = `class Solution:
    def buildTree(self, preorder: list[int], inorder: list[int]) -> Optional[TreeNode]:
        pos = {v: i for i, v in enumerate(inorder)}
        pre = 0
        def build(l: int, r: int):
            nonlocal pre
            if l > r: return None
            val = preorder[pre]; pre += 1
            node = TreeNode(val)
            mid = pos[val]
            node.left = build(l, mid - 1)
            node.right = build(mid + 1, r)
            return node
        return build(0, len(inorder) - 1)`;

export const buildTreePreInProblem: ProblemDefinition = {
  id: 105,
  slug: "construct-binary-tree-from-preorder-and-inorder-traversal",
  title: "Construct Binary Tree from Preorder and Inorder Traversal",
  difficulty: "Medium",
  category: "binary-tree-general",
  pattern: "Preorder Root + Inorder Split",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/construct-binary-tree-from-preorder-and-inorder-traversal/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0105.Construct%20Binary%20Tree%20from%20Preorder%20and%20Inorder%20Traversal" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/105/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/binary-tree-from-preorder-and-inorder-traversal" },
  ],
  explanation: {
    problem: "Reconstruct a binary tree from its preorder and inorder traversal arrays (unique values).",
    intuition: ["The next unused element in preorder is always the root of the current subtree.", "Look up its index mid in inorder via a HashMap in O(1).", "Build left subtree [l..mid-1] BEFORE right subtree [mid+1..r]."],
    whyItWorks: "Preorder emits root → left → right, while inorder splits left and right cleanly around root.",
    commonMistake: ["Building right subtree before left consumes preorder values in the wrong order."],
    edgeCases: ["Single node tree"],
    followUps: [{ question: "Time and space?", answer: "O(n) time, O(n) space for the inorder index map." }],
    hints: ["Take root from preorder, find its split index in inorder."],
  },
  inputFields: [
    { key: "preorder", label: "preorder", type: "number-array", placeholder: "3, 9, 20, 15, 7" },
    { key: "inorder", label: "inorder", type: "number-array", placeholder: "9, 3, 15, 20, 7" },
  ],
  validateInput: (input) => (Array.isArray(input.preorder) && Array.isArray(input.inorder) && input.preorder.length === input.inorder.length ? null : "Provide equal-length preorder & inorder arrays."),
  examples: [
    { name: "5 Nodes", inputLabel: "pre=[3,9,20,15,7], in=[9,3,15,20,7]", input: { preorder: [3, 9, 20, 15, 7], inorder: [9, 3, 15, 20, 7] }, expectedOutput: [3, 9, 20, null, null, 15, 7] },
  ],
  approaches: [
    {
      id: "pre-in-build",
      name: "Index Map Build",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Consume preorder left-to-right, split inorder around root index."],
      steps: ["Index inorder values in a map.", "Take root = preorder[pre++].", "Recurse left [l..mid-1], then right [mid+1..r]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["pre", "root", "inSlice"],
      simulate: (input) => {
        const preorder = (Array.isArray(input.preorder) ? input.preorder : [3, 9, 20, 15, 7]).map(Number);
        const inorder = (Array.isArray(input.inorder) ? input.inorder : [9, 3, 15, 20, 7]).map(Number);
        const pos = new Map<number, number>();
        inorder.forEach((v, i) => pos.set(v, i));
        let pre = 0;
        const tree: (number | null)[] = [];
        const sb = new StepBuilder();

        const setNode = (idx: number, val: number) => {
          while (tree.length <= idx) tree.push(null);
          tree[idx] = val;
        };

        const build = (l: number, r: number, heapIdx: number) => {
          if (l > r) return;
          const val = preorder[pre++];
          const mid = pos.get(val)!;
          setNode(heapIdx, val);
          sb.add({
            operation: `Place root ${val}`,
            javaLines: [10, 11, 12],
            pythonLines: [8, 9, 10],
            variables: { pre: pre - 1, root: val, mid },
            dataStructures: { tree: [...tree] },
            highlights: [{ target: "node", key: heapIdx, color: "blue", label: String(val) }],
            explanation: `preorder[${pre - 1}]=${val} splits inorder[${l}..${r}] at mid=${mid}.`,
            isIterationBoundary: true,
            dryRun: { pre: pre - 1, root: val, inSlice: `[${l}..${r}]` },
          });
          build(l, mid - 1, 2 * heapIdx + 1);
          build(mid + 1, r, 2 * heapIdx + 2);
        };

        build(0, inorder.length - 1, 0);
        sb.add({ operation: "Return tree", javaLines: [6], pythonLines: [14], variables: { result: tree }, dataStructures: { tree: [...tree] }, explanation: `Reconstructed tree: ${JSON.stringify(tree)}.`, output: tree, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
