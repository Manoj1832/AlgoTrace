import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean isSymmetric(TreeNode root) {
        return mirror(root.left, root.right);
    }
    private boolean mirror(TreeNode a, TreeNode b) {
        if (a == null && b == null) return true;
        if (a == null || b == null || a.val != b.val) return false;
        return mirror(a.left, b.right) && mirror(a.right, b.left);
    }
}`;

const PYTHON = `class Solution:
    def isSymmetric(self, root: Optional[TreeNode]) -> bool:
        def mirror(a, b):
            if not a and not b: return True
            if not a or not b or a.val != b.val: return False
            return mirror(a.left, b.right) and mirror(a.right, b.left)
        return mirror(root.left, root.right)`;

export const symmetricTreeProblem: ProblemDefinition = {
  id: 101,
  slug: "symmetric-tree",
  title: "Symmetric Tree",
  difficulty: "Easy",
  category: "binary-tree-general",
  pattern: "Mirrored Pair DFS",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/symmetric-tree/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/symmetric-tree/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0101.Symmetric%20Tree" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/101/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/symmetric-tree" },
  ],
  explanation: {
    problem: "Check whether a binary tree is a mirror image of itself around its center.",
    intuition: ["Compare left subtree with right subtree as mirrored pairs (a, b).", "Outer pair: (a.left, b.right). Inner pair: (a.right, b.left).", "Return false on the first mismatched value or shape."],
    whyItWorks: "Checking mirrored opposite children recursively verifies exact bilateral symmetry.",
    commonMistake: ["Comparing (a.left, b.left) tests equality, not mirror symmetry."],
    edgeCases: ["[1,2,2,null,3,null,3] → false"],
    followUps: [{ question: "Iterative option?", answer: "Use a queue pushing mirrored pairs." }],
    hints: ["Compare (a.left, b.right) and (a.right, b.left)."],
  },
  inputFields: [{ key: "tree", label: "tree (level-order JSON)", type: "tree", placeholder: "[1,2,2,3,4,4,3]" }],
  validateInput: (input) => (Array.isArray(input.tree) ? null : "Provide a tree array."),
  examples: [
    { name: "Symmetric", inputLabel: "[1,2,2,3,4,4,3]", input: { tree: [1, 2, 2, 3, 4, 4, 3] }, expectedOutput: true },
    { name: "Asymmetric", inputLabel: "[1,2,2,null,3,null,3]", input: { tree: [1, 2, 2, null, 3, null, 3] }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "mirror-dfs",
      name: "Mirror DFS",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(h)",
      intuition: ["Compare opposite outer and inner child pairs."],
      steps: ["Call mirror(root.left, root.right).", "Check null/value equality.", "Recurse (a.left, b.right) && (a.right, b.left)."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["pair", "match"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [1, 2, 2, 3, 4, 4, 3]) as (number | null)[];
        const sb = new StepBuilder();

        const mirror = (a: number, b: number): boolean => {
          const av = a < tree.length ? tree[a] : null;
          const bv = b < tree.length ? tree[b] : null;
          if (av === null && bv === null) return true;
          const ok = av !== null && bv !== null && av === bv;
          sb.add({
            operation: ok ? `Mirror ${av} == ${bv}` : `Mismatch ${av} vs ${bv}`,
            javaLines: ok ? [8] : [7],
            pythonLines: ok ? [6] : [5],
            variables: { a: av ?? "null", b: bv ?? "null", ok },
            dataStructures: { tree },
            highlights: [
              ...(a < tree.length && av !== null ? [{ target: "node" as const, key: a, color: ok ? ("green" as const) : ("red" as const) }] : []),
              ...(b < tree.length && bv !== null ? [{ target: "node" as const, key: b, color: ok ? ("green" as const) : ("red" as const) }] : []),
            ],
            explanation: ok ? `Mirrored nodes match (${av} == ${bv}).` : `Mirror mismatch: ${av} vs ${bv}.`,
            isIterationBoundary: true,
            dryRun: { pair: `(${av},${bv})`, match: ok ? "true" : "false" },
          });
          if (!ok) return false;
          return mirror(2 * a + 1, 2 * b + 2) && mirror(2 * a + 2, 2 * b + 1);
        };

        const result = tree.length === 0 ? true : mirror(1, 2);
        sb.add({ operation: `Return ${result}`, javaLines: [3], pythonLines: [7], variables: { result }, dataStructures: { tree }, explanation: result ? "Tree is symmetric." : "Tree is NOT symmetric.", output: result, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
