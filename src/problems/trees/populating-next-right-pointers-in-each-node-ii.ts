import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public Node connect(Node root) {
        Node level = root;
        while (level != null) {
            Node dummy = new Node(0), tail = dummy;
            for (Node cur = level; cur != null; cur = cur.next) {
                if (cur.left != null) { tail.next = cur.left; tail = tail.next; }
                if (cur.right != null) { tail.next = cur.right; tail = tail.next; }
            }
            level = dummy.next;
        }
        return root;
    }
}`;

const PYTHON = `class Solution:
    def connect(self, root: Optional[Node]) -> Optional[Node]:
        level = root
        while level:
            dummy = tail = Node(0)
            cur = level
            while cur:
                if cur.left: tail.next = cur.left; tail = tail.next
                if cur.right: tail.next = cur.right; tail = tail.next
                cur = cur.next
            level = dummy.next
        return root`;

export const populatingNextRightIIProblem: ProblemDefinition = {
  id: 117,
  slug: "populating-next-right-pointers-in-each-node-ii",
  title: "Populating Next Right Pointers in Each Node II",
  difficulty: "Medium",
  category: "binary-tree-general",
  pattern: "O(1) Level Dummy Linking",
  visualizer: "tree",
  leetcodeUrl: "https://leetcode.com/problems/populating-next-right-pointers-in-each-node-ii/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/populating-next-right-pointers-in-each-node-ii/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0117.Populating%20Next%20Right%20Pointers%20in%20Each%20Node%20II" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/117/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/populating-next-right-pointers-in-each-node-ii" },
  ],
  explanation: {
    problem: "Connect each node's next pointer to its immediate right neighbor on the same level (or null if rightmost).",
    intuition: ["Treat each completed level as a linked list via existing next pointers.", "Use a dummy head to stitch together the next level's children left-to-right.", "Move level = dummy.next until no children remain."],
    whyItWorks: "Reusing the previous level's next links achieves O(1) extra space without a BFS queue.",
    commonMistake: ["Assuming the tree is perfect — #117 may have missing children on any level."],
    edgeCases: ["Empty tree", "Sparse levels with missing siblings"],
    followUps: [{ question: "Space complexity?", answer: "O(1) extra space." }],
    hints: ["Chain children of the next level using a dummy node and cur.next traversal."],
  },
  inputFields: [{ key: "tree", label: "tree (level-order JSON)", type: "tree", placeholder: "[1,2,3,4,5,null,7]" }],
  validateInput: (input) => (Array.isArray(input.tree) ? null : "Provide a tree array."),
  examples: [
    { name: "Sparse Tree", inputLabel: "[1,2,3,4,5,null,7]", input: { tree: [1, 2, 3, 4, 5, null, 7] }, expectedOutput: [1, null, 2, 3, null, 4, 5, 7, null] },
  ],
  approaches: [
    {
      id: "dummy-level",
      name: "O(1) Level Chain",
      isOptimal: true,
      timeComplexity: "O(n)",
      spaceComplexity: "O(1)",
      intuition: ["Link next level's nodes left-to-right using a dummy head."],
      steps: ["Walk current level via next pointers.", "Append non-null left/right children to dummy chain.", "Advance level = dummy.next."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["depth", "linked"],
      simulate: (input) => {
        const tree = (Array.isArray(input.tree) ? input.tree : [1, 2, 3, 4, 5, null, 7]) as (number | null)[];
        const sb = new StepBuilder();
        const out: (number | null)[] = [];
        let q: number[] = tree.length > 0 && tree[0] !== null ? [0] : [];
        let depth = 0;

        while (q.length > 0) {
          const vals = q.map((idx) => tree[idx] as number);
          out.push(...vals, null);
          sb.add({
            operation: `Level ${depth}: ${vals.join(" → ")} → null`,
            javaLines: [7, 8, 10],
            pythonLines: [8, 9, 11],
            variables: { depth, width: vals.length },
            dataStructures: { tree, ans: out.map((x) => (x === null ? "#" : x)) },
            highlights: q.map((idx) => ({ target: "node" as const, key: idx, color: "blue" as const })),
            explanation: `Connected level ${depth} next pointers: ${vals.join(" → ")} → null.`,
            isIterationBoundary: true,
            dryRun: { depth, linked: `${vals.join("→")}→null` },
          });
          const next: number[] = [];
          for (const idx of q) {
            const l = 2 * idx + 1, r = 2 * idx + 2;
            if (l < tree.length && tree[l] !== null) next.push(l);
            if (r < tree.length && tree[r] !== null) next.push(r);
          }
          q = next;
          depth++;
        }

        sb.add({ operation: "Return root", javaLines: [12], pythonLines: [12], variables: { result: out }, dataStructures: { tree, ans: out.map((x) => (x === null ? "#" : x)) }, explanation: `Linked all ${depth} level(s).`, output: out, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
