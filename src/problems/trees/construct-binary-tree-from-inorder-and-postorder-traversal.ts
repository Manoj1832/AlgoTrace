import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    private int post;
    private Map<Integer, Integer> inPos = new HashMap<>();
    public TreeNode buildTree(int[] inorder, int[] postorder) {
        post = postorder.length - 1;
        for (int i = 0; i < inorder.length; i++) inPos.put(inorder[i], i);
        return build(postorder, 0, inorder.length - 1);
    }
    private TreeNode build(int[] postorder, int l, int r) {
        if (l > r) return null;
        int val = postorder[post--];
        TreeNode root = new TreeNode(val);
        int mid = inPos.get(val);
        root.right = build(postorder, mid + 1, r);
        root.left = build(postorder, l, mid - 1);
        return root;
    }
}`;

const PYTHON = `class Solution:
    def buildTree(self, inorder: list[int], postorder: list[int]) -> Optional[TreeNode]:
        pos = {v: i for i, v in enumerate(inorder)}
        post = len(postorder) - 1
        def build(l: int, r: int):
            nonlocal post
            if l > r: return None
            val = postorder[post]; post -= 1
            node = TreeNode(val)
            mid = pos[val]
            node.right = build(mid + 1, r)
            node.left = build(l, mid - 1)
            return node
        return build(0, len(inorder) - 1)`;

export const buildTreeInPostProblem: ProblemDefinition = {
  id: 106,
  slug: "construct-binary-tree-from-inorder-and-postorder-traversal",
  title: "Construct Binary Tree from Inorder and Postorder Traversal",
  difficulty: "Medium",
  category: "binary-tree-general",
  pattern: "Postorder Root + Right-First",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/construct-binary-tree-from-inorder-and-postorder-traversal/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/construct-binary-tree-from-inorder-and-postorder-traversal/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0106.Construct%20Binary%20Tree%20from%20Inorder%20and%20Postorder%20Traversal" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/106/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/construct-binary-tree-from-inorder-and-postorder-traversal" },
  ],
  explanation: {
    problem: "Reconstruct a binary tree from its inorder and postorder traversal arrays (unique values).",
    intuition: ["Walk postorder backward — the last unused value is always the subtree root.", "Split inorder at mid using a HashMap.", "Build RIGHT subtree [mid+1..r] BEFORE left subtree [l..mid-1]."],
    whyItWorks: "Postorder reversed is root → right → left, matching the recursive build order.",
    commonMistake: ["Building left before right misaligns every postorder value."],
    edgeCases: ["Single node tree"],
    followUps: [{ question: "Time and space?", answer: "O(n) time, O(n) space." }],
    hints: ["Consume postorder from the end and recurse right before left."],
  },
  inputFields: [
    { key: "inorder", label: "inorder", type: "number-array", placeholder: "9, 3, 15, 20, 7" },
    { key: "postorder", label: "postorder", type: "number-array", placeholder: "9, 15, 7, 20, 3" },
  ],
  validateInput: (input) => (Array.isArray(input.inorder) && Array.isArray(input.postorder) && input.inorder.length === input.postorder.length ? null : "Provide equal-length inorder & postorder arrays."),
  examples: [
    { name: "5 Nodes", inputLabel: "in=[9,3,15,20,7], post=[9,15,7,20,3]", input: { inorder: [9, 3, 15, 20, 7], postorder: [9, 15, 7, 20, 3] }, expectedOutput: [3, 9, 20, null, null, 15, 7] },
  ],
  approaches: [
    {
      id: "in-post-build",
      name: "Reverse Postorder Build",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(n)",
      intuition: ["Consume postorder backward, build right subtree before left."],
      steps: ["Index inorder in a map.", "Take root = postorder[post--].", "Recurse right [mid+1..r], then left [l..mid-1]."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["post", "root", "inSlice"],
      simulate: (input) => {
        const inorder = (Array.isArray(input.inorder) ? input.inorder : [9, 3, 15, 20, 7]).map(Number);
        const postorder = (Array.isArray(input.postorder) ? input.postorder : [9, 15, 7, 20, 3]).map(Number);
        const pos = new Map<number, number>();
        inorder.forEach((v, i) => pos.set(v, i));
        let post = postorder.length - 1;
        const tree: (number | null)[] = [];
        const sb = new StepBuilder();

        const setNode = (idx: number, val: number) => {
          while (tree.length <= idx) tree.push(null);
          tree[idx] = val;
        };

        const build = (l: number, r: number, heapIdx: number) => {
          if (l > r) return;
          const val = postorder[post--];
          const mid = pos.get(val)!;
          setNode(heapIdx, val);
          sb.add({
            operation: `Place root ${val}`,
            javaLines: [11, 12, 13],
            pythonLines: [8, 9, 10],
            variables: { post: post + 1, root: val, mid },
            dataStructures: { tree: [...tree] },
            highlights: [{ target: "node", key: heapIdx, color: "blue", label: String(val) }],
            explanation: `postorder[${post + 1}]=${val} splits inorder[${l}..${r}] at mid=${mid}. Build right first.`,
            isIterationBoundary: true,
            dryRun: { post: post + 1, root: val, inSlice: `[${l}..${r}]` },
          });
          build(mid + 1, r, 2 * heapIdx + 2);
          build(l, mid - 1, 2 * heapIdx + 1);
        };

        build(0, inorder.length - 1, 0);
        sb.add({ operation: "Return tree", javaLines: [7], pythonLines: [14], variables: { result: tree }, dataStructures: { tree: [...tree] }, explanation: `Reconstructed tree: ${JSON.stringify(tree)}.`, output: tree, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
