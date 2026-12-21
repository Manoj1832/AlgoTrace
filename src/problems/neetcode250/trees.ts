import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder, makeNCProblem, numVal } from "./helpers";

function treeArr(val: unknown, fb: (number | null)[]): (number | null)[] {
  return Array.isArray(val) ? val.map((v) => (v === null ? null : Number(v))) : fb;
}

function buildTree<T>(arr: (number | null)[], fn: (i: number) => T): T | null {
  return arr.length === 0 || arr[0] === null ? null : fn(0);
}

export const NC_TREES: ProblemDefinition[] = [
  makeNCProblem({
    id: 94, slug: "binary-tree-inorder-traversal", title: "Binary Tree Inorder Traversal", difficulty: "Easy", category: "binary-tree-general",
    pattern: "Inorder DFS", visualizer: "tree", approachId: "inorder-dfs", approachName: "Left → Root → Right",
    timeComplexity: "O(n)", spaceComplexity: "O(h)",
    problem: "Return the inorder (Left → Node → Right) traversal of a binary tree's values.",
    intuition: ["Recurse down left subtree.", "Record current node value.", "Recurse down right subtree."],
    whyItWorks: "Inorder visits every BST node in sorted ascending order.",
    commonMistake: ["Recording node before recursing left produces preorder instead of inorder."],
    edgeCases: ["Empty tree returns []"],
    followUp: ["Iterative version?", "Push left spine onto a stack, pop to visit, move right."],
    hint: "Visit left, emit node, then visit right.",
    javaCode: `class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        dfs(root, res);
        return res;
    }
    private void dfs(TreeNode n, List<Integer> res) {
        if (n == null) return;
        dfs(n.left, res);
        res.add(n.val);
        dfs(n.right, res);
    }
}`,
    pythonCode: `class Solution:
    def inorderTraversal(self, root: Optional[TreeNode]) -> list[int]:
        res: list[int] = []
        def dfs(n: Optional[TreeNode]) -> None:
            if not n: return
            dfs(n.left)
            res.append(n.val)
            dfs(n.right)
        dfs(root)
        return res`,
    inputFields: [{ key: "tree", label: "tree", type: "tree", placeholder: "[1,null,2,null,null,3]" }],
    examples: [{ name: "Example 1", inputLabel: "[1,null,2,null,null,3]", input: { tree: [1, null, 2, null, null, 3] }, expectedOutput: [1, 3, 2] }],
    dryRunColumns: ["visit", "order"],
    simulate: (input) => {
      const t = treeArr(input.tree, [1, null, 2, null, null, 3]);
      const res: number[] = [];
      const sb = new StepBuilder();
      const dfs = (i: number) => {
        if (i >= t.length || t[i] === null) return;
        dfs(2 * i + 1);
        res.push(t[i]!);
        sb.add({ operation: `Visit ${t[i]}`, javaLines: [10], pythonLines: [7], variables: { idx: i, val: t[i] }, dataStructures: { tree: t, ans: [...res] }, highlights: [{ target: "node", key: i, color: "green", label: String(res.length) }], explanation: `Inorder visit node ${t[i]}.`, isIterationBoundary: true, dryRun: { visit: t[i]!, order: JSON.stringify(res) } });
        dfs(2 * i + 2);
      };
      dfs(0);
      sb.add({ operation: "Return inorder", javaLines: [5], pythonLines: [10], variables: { result: res }, dataStructures: { tree: t, ans: res }, explanation: `Inorder: [${res.join(", ")}].`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 144, slug: "binary-tree-preorder-traversal", title: "Binary Tree Preorder Traversal", difficulty: "Easy", category: "binary-tree-general",
    pattern: "Preorder DFS", visualizer: "tree", approachId: "preorder-dfs", approachName: "Root → Left → Right",
    timeComplexity: "O(n)", spaceComplexity: "O(h)",
    problem: "Return the preorder (Root → Left → Right) traversal of a binary tree's values.",
    intuition: ["Emit node immediately upon entry.", "Recurse into left child.", "Recurse into right child."],
    whyItWorks: "Preorder captures tree root-first structure, making it ideal for serialization.",
    commonMistake: ["With an iterative stack, push right BEFORE left so left pops first."],
    edgeCases: ["Empty tree returns []"],
    followUp: ["Iterative version?", "Use explicit stack pushing right then left."],
    hint: "Emit node, then left, then right.",
    javaCode: `class Solution {
    public List<Integer> preorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        dfs(root, res);
        return res;
    }
    private void dfs(TreeNode n, List<Integer> res) {
        if (n == null) return;
        res.add(n.val);
        dfs(n.left, res);
        dfs(n.right, res);
    }
}`,
    pythonCode: `class Solution:
    def preorderTraversal(self, root: Optional[TreeNode]) -> list[int]:
        res: list[int] = []
        def dfs(n: Optional[TreeNode]) -> None:
            if not n: return
            res.append(n.val)
            dfs(n.left)
            dfs(n.right)
        dfs(root)
        return res`,
    inputFields: [{ key: "tree", label: "tree", type: "tree", placeholder: "[1,2,3,4,5]" }],
    examples: [{ name: "Example 1", inputLabel: "[1,2,3,4,5]", input: { tree: [1, 2, 3, 4, 5] }, expectedOutput: [1, 2, 4, 5, 3] }],
    dryRunColumns: ["visit", "order"],
    simulate: (input) => {
      const t = treeArr(input.tree, [1, 2, 3, 4, 5]);
      const res: number[] = [];
      const sb = new StepBuilder();
      const dfs = (i: number) => {
        if (i >= t.length || t[i] === null) return;
        res.push(t[i]!);
        sb.add({ operation: `Visit ${t[i]}`, javaLines: [9], pythonLines: [6], variables: { idx: i, val: t[i] }, dataStructures: { tree: t, ans: [...res] }, highlights: [{ target: "node", key: i, color: "blue", label: String(res.length) }], explanation: `Preorder visit node ${t[i]}.`, isIterationBoundary: true, dryRun: { visit: t[i]!, order: JSON.stringify(res) } });
        dfs(2 * i + 1);
        dfs(2 * i + 2);
      };
      dfs(0);
      sb.add({ operation: "Return preorder", javaLines: [5], pythonLines: [10], variables: { result: res }, dataStructures: { tree: t, ans: res }, explanation: `Preorder: [${res.join(", ")}].`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 145, slug: "binary-tree-postorder-traversal", title: "Binary Tree Postorder Traversal", difficulty: "Easy", category: "binary-tree-general",
    pattern: "Postorder DFS", visualizer: "tree", approachId: "postorder-dfs", approachName: "Left → Right → Root",
    timeComplexity: "O(n)", spaceComplexity: "O(h)",
    problem: "Return the postorder (Left → Right → Root) traversal of a binary tree's values.",
    intuition: ["Recurse left, then recurse right.", "Visit root only after both subtrees complete."],
    whyItWorks: "Postorder processes children before parents — essential for deletion and bottom-up DP.",
    commonMistake: ["Reversing Root→Right→Left works iteratively and avoids visited flags."],
    edgeCases: ["Empty tree returns []"],
    followUp: ["Iterative trick?", "Run Root→Right→Left and reverse the output."],
    hint: "Visit left, right, then emit node.",
    javaCode: `class Solution {
    public List<Integer> postorderTraversal(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        dfs(root, res);
        return res;
    }
    private void dfs(TreeNode n, List<Integer> res) {
        if (n == null) return;
        dfs(n.left, res);
        dfs(n.right, res);
        res.add(n.val);
    }
}`,
    pythonCode: `class Solution:
    def postorderTraversal(self, root: Optional[TreeNode]) -> list[int]:
        res: list[int] = []
        def dfs(n: Optional[TreeNode]) -> None:
            if not n: return
            dfs(n.left)
            dfs(n.right)
            res.append(n.val)
        dfs(root)
        return res`,
    inputFields: [{ key: "tree", label: "tree", type: "tree", placeholder: "[1,2,3,4,5]" }],
    examples: [{ name: "Example 1", inputLabel: "[1,2,3,4,5]", input: { tree: [1, 2, 3, 4, 5] }, expectedOutput: [4, 5, 2, 3, 1] }],
    dryRunColumns: ["visit", "order"],
    simulate: (input) => {
      const t = treeArr(input.tree, [1, 2, 3, 4, 5]);
      const res: number[] = [];
      const sb = new StepBuilder();
      const dfs = (i: number) => {
        if (i >= t.length || t[i] === null) return;
        dfs(2 * i + 1);
        dfs(2 * i + 2);
        res.push(t[i]!);
        sb.add({ operation: `Visit ${t[i]}`, javaLines: [11], pythonLines: [8], variables: { idx: i, val: t[i] }, dataStructures: { tree: t, ans: [...res] }, highlights: [{ target: "node", key: i, color: "purple", label: String(res.length) }], explanation: `Postorder visit node ${t[i]}.`, isIterationBoundary: true, dryRun: { visit: t[i]!, order: JSON.stringify(res) } });
      };
      dfs(0);
      sb.add({ operation: "Return postorder", javaLines: [5], pythonLines: [10], variables: { result: res }, dataStructures: { tree: t, ans: res }, explanation: `Postorder: [${res.join(", ")}].`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 543, slug: "diameter-of-binary-tree", title: "Diameter of Binary Tree", difficulty: "Easy", category: "binary-tree-general",
    pattern: "Postorder Depth Sum", visualizer: "tree", approachId: "diameter-dfs", approachName: "Single-Pass Height + Best",
    timeComplexity: "O(n)", spaceComplexity: "O(h)",
    problem: "Return the length (in edges) of the longest path between any two nodes in a binary tree.",
    intuition: ["At every node, the longest path passing through it is leftHeight + rightHeight.", "Update global best = max(best, l + r).", "Return 1 + max(l, r) as this subtree's height to its parent."],
    whyItWorks: "Every path has a unique highest node; postorder evaluates every highest node in O(n).",
    commonMistake: ["Returning node count instead of edge count adds 1 extra."],
    edgeCases: ["Single node has diameter 0"],
    followUp: ["Can a diameter skip the root?", "Yes, track a global best = max(best, left + right) across every node."],
    hint: "Update best = max(best, leftH + rightH) during height DFS.",
    javaCode: `class Solution {
    private int best = 0;
    public int diameterOfBinaryTree(TreeNode root) {
        depth(root);
        return best;
    }
    private int depth(TreeNode n) {
        if (n == null) return 0;
        int l = depth(n.left), r = depth(n.right);
        best = Math.max(best, l + r);
        return 1 + Math.max(l, r);
    }
}`,
    pythonCode: `class Solution:
    def diameterOfBinaryTree(self, root: Optional[TreeNode]) -> int:
        best = 0
        def depth(n: Optional[TreeNode]) -> int:
            nonlocal best
            if not n: return 0
            l, r = depth(n.left), depth(n.right)
            best = max(best, l + r)
            return 1 + max(l, r)
        depth(root)
        return best`,
    inputFields: [{ key: "tree", label: "tree", type: "tree", placeholder: "[1,2,3,4,5]" }],
    examples: [{ name: "Example 1", inputLabel: "[1,2,3,4,5]", input: { tree: [1, 2, 3, 4, 5] }, expectedOutput: 3 }],
    dryRunColumns: ["node", "l+r", "best"],
    simulate: (input) => {
      const t = treeArr(input.tree, [1, 2, 3, 4, 5]);
      let best = 0;
      const sb = new StepBuilder();
      const dfs = (i: number): number => {
        if (i >= t.length || t[i] === null) return 0;
        const l = dfs(2 * i + 1), r = dfs(2 * i + 2);
        best = Math.max(best, l + r);
        sb.add({ operation: `Node ${t[i]}: l=${l}, r=${r}`, javaLines: [10, 11], pythonLines: [8, 9], variables: { node: t[i], l, r, best }, dataStructures: { tree: t, nodeBadges: { [i]: `d=${l + r}` } }, highlights: [{ target: "node", key: i, color: l + r === best ? "green" : "blue" }], explanation: `Path through ${t[i]} has ${l + r} edges; best=${best}.`, isIterationBoundary: true, dryRun: { node: t[i]!, "l+r": l + r, best } });
        return 1 + Math.max(l, r);
      };
      dfs(0);
      sb.add({ operation: `Return ${best}`, javaLines: [5], pythonLines: [11], variables: { result: best }, dataStructures: { tree: t }, explanation: `Tree diameter is ${best}.`, output: best, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 110, slug: "balanced-binary-tree", title: "Balanced Binary Tree", difficulty: "Easy", category: "binary-tree-general",
    pattern: "Bottom-Up Height Check", visualizer: "tree", approachId: "balanced-dfs", approachName: "Sentinel -1 Height DFS",
    timeComplexity: "O(n)", spaceComplexity: "O(h)",
    problem: "Return true if every node's left and right subtree heights differ by at most 1.",
    intuition: ["Return actual height when balanced, or sentinel -1 when unbalanced.", "If left == -1, right == -1, or |l - r| > 1, return -1 immediately."],
    whyItWorks: "Single bottom-up pass avoids O(n²) repeated height recomputation.",
    commonMistake: ["Checking only root balance ignores unbalanced deeper subtrees."],
    edgeCases: ["Empty tree is balanced (true)"],
    followUp: ["Naive top-down time?", "O(n log n) balanced, O(n²) skewed."],
    hint: "Propagate -1 upward as soon as any node has |l - r| > 1.",
    javaCode: `class Solution {
    public boolean isBalanced(TreeNode root) {
        return height(root) != -1;
    }
    private int height(TreeNode n) {
        if (n == null) return 0;
        int l = height(n.left); if (l == -1) return -1;
        int r = height(n.right); if (r == -1) return -1;
        return Math.abs(l - r) > 1 ? -1 : 1 + Math.max(l, r);
    }
}`,
    pythonCode: `class Solution:
    def isBalanced(self, root: Optional[TreeNode]) -> bool:
        def h(n: Optional[TreeNode]) -> int:
            if not n: return 0
            l = h(n.left)
            if l == -1: return -1
            r = h(n.right)
            if r == -1 or abs(l - r) > 1: return -1
            return 1 + max(l, r)
        return h(root) != -1`,
    inputFields: [{ key: "tree", label: "tree", type: "tree", placeholder: "[3,9,20,null,null,15,7]" }],
    examples: [
      { name: "Balanced", inputLabel: "[3,9,20,null,null,15,7]", input: { tree: [3, 9, 20, null, null, 15, 7] }, expectedOutput: true },
      { name: "Unbalanced", inputLabel: "[1,2,2,3,3,null,null,4,4]", input: { tree: [1, 2, 2, 3, 3, null, null, 4, 4] }, expectedOutput: false },
    ],
    dryRunColumns: ["node", "l,r", "height"],
    simulate: (input) => {
      const t = treeArr(input.tree, [3, 9, 20, null, null, 15, 7]);
      const sb = new StepBuilder();
      const dfs = (i: number): number => {
        if (i >= t.length || t[i] === null) return 0;
        const l = dfs(2 * i + 1); if (l === -1) return -1;
        const r = dfs(2 * i + 2); if (r === -1) return -1;
        const res = Math.abs(l - r) > 1 ? -1 : 1 + Math.max(l, r);
        sb.add({ operation: `Node ${t[i]} → ${res}`, javaLines: [9], pythonLines: [8, 9], variables: { node: t[i], l, r, res }, dataStructures: { tree: t, nodeBadges: { [i]: `h=${res}` } }, highlights: [{ target: "node", key: i, color: res === -1 ? "red" : "green" }], explanation: res === -1 ? `|${l}-${r}| > 1 — unbalanced!` : `Balanced height ${res}.`, isIterationBoundary: true, dryRun: { node: t[i]!, "l,r": `${l},${r}`, height: res } });
        return res;
      };
      const ok = dfs(0) !== -1;
      sb.add({ operation: `Return ${ok}`, javaLines: [3], pythonLines: [10], variables: { result: ok }, dataStructures: { tree: t }, explanation: `Tree balanced: ${ok}.`, output: ok, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 572, slug: "subtree-of-another-tree", title: "Subtree of Another Tree", difficulty: "Easy", category: "binary-tree-general",
    pattern: "DFS + Same Tree", visualizer: "tree", approachId: "subtree-dfs", approachName: "Candidate Node SameTree Check",
    timeComplexity: "O(m · n)", spaceComplexity: "O(h)",
    problem: "Return true if subRoot matches any subtree of root identically (structure and values).",
    intuition: ["At every node of root, check sameTree(node, subRoot).", "If false, recurse left or right.", "Base: null subRoot always matches."],
    whyItWorks: "Checking exact equality at every candidate root tests all possible subtrees.",
    commonMistake: ["Matching only preorder values without null markers produces false positives."],
    edgeCases: ["Matching a non-leaf partial section must return false"],
    followUp: ["Linear-time approach?", "Serialize both with null markers and run KMP substring match."],
    hint: "Call isSame(node, subRoot) at each node in root.",
    javaCode: `class Solution {
    public boolean isSubtree(TreeNode root, TreeNode sub) {
        if (root == null) return false;
        return same(root, sub) || isSubtree(root.left, sub) || isSubtree(root.right, sub);
    }
    private boolean same(TreeNode a, TreeNode b) {
        if (a == null && b == null) return true;
        if (a == null || b == null || a.val != b.val) return false;
        return same(a.left, b.left) && same(a.right, b.right);
    }
}`,
    pythonCode: `class Solution:
    def isSubtree(self, root: Optional[TreeNode], sub: Optional[TreeNode]) -> bool:
        def same(a: Optional[TreeNode], b: Optional[TreeNode]) -> bool:
            if not a and not b: return True
            if not a or not b or a.val != b.val: return False
            return same(a.left, b.left) and same(a.right, b.right)
        if not root: return False
        return same(root, sub) or self.isSubtree(root.left, sub) or self.isSubtree(root.right, sub)`,
    inputFields: [{ key: "tree", label: "root", type: "tree", placeholder: "[3,4,5,1,2]" }, { key: "sub", label: "subRoot", type: "tree", placeholder: "[4,1,2]" }],
    examples: [{ name: "Match", inputLabel: "root=[3,4,5,1,2], sub=[4,1,2]", input: { tree: [3, 4, 5, 1, 2], sub: [4, 1, 2] }, expectedOutput: true }],
    dryRunColumns: ["node", "same"],
    simulate: (input) => {
      const a = treeArr(input.tree, [3, 4, 5, 1, 2]), b = treeArr(input.sub, [4, 1, 2]);
      const sb = new StepBuilder();
      const same = (i: number, j: number): boolean => {
        const av = i < a.length ? a[i] : null, bv = j < b.length ? b[j] : null;
        if (av === null && bv === null) return true;
        if (av === null || bv === null || av !== bv) return false;
        return same(2 * i + 1, 2 * j + 1) && same(2 * i + 2, 2 * j + 2);
      };
      const dfs = (i: number): boolean => {
        if (i >= a.length || a[i] === null) return false;
        const ok = same(i, 0);
        sb.add({ operation: `Test node ${a[i]} → ${ok}`, javaLines: [4], pythonLines: [8], variables: { node: a[i], match: ok }, dataStructures: { tree: a }, highlights: [{ target: "node", key: i, color: ok ? "green" : "yellow" }], explanation: ok ? `Subtree rooted at ${a[i]} matches!` : `No match at ${a[i]} — descend.`, isIterationBoundary: true, dryRun: { node: a[i]!, same: String(ok) } });
        return ok || dfs(2 * i + 1) || dfs(2 * i + 2);
      };
      const ans = dfs(0);
      sb.add({ operation: `Return ${ans}`, javaLines: [4], pythonLines: [8], variables: { result: ans }, dataStructures: { tree: a }, explanation: `isSubtree = ${ans}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 235, slug: "lowest-common-ancestor-of-a-binary-search-tree", title: "Lowest Common Ancestor of a BST", difficulty: "Medium", category: "binary-tree-general",
    pattern: "BST Split Point", visualizer: "tree", approachId: "bst-lca", approachName: "Iterative Split Search",
    timeComplexity: "O(h)", spaceComplexity: "O(1)",
    problem: "Find the lowest common ancestor of nodes p and q in a Binary Search Tree.",
    intuition: ["If both p and q < cur, go left.", "If both p and q > cur, go right.", "Otherwise cur splits p and q (or equals one) — return cur."],
    whyItWorks: "BST ordering uniquely identifies the first divergence node without scanning both subtrees.",
    commonMistake: ["Using general binary tree LCA ignores BST ordering and wastes O(n) time."],
    edgeCases: ["One node is the ancestor of the other"],
    followUp: ["Space complexity?", "O(1) iteratively."],
    hint: "Walk down until p and q split across cur.",
    javaCode: `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        TreeNode cur = root;
        while (cur != null) {
            if (p.val < cur.val && q.val < cur.val) cur = cur.left;
            else if (p.val > cur.val && q.val > cur.val) cur = cur.right;
            else return cur;
        }
        return null;
    }
}`,
    pythonCode: `class Solution:
    def lowestCommonAncestor(self, root: TreeNode, p: TreeNode, q: TreeNode) -> TreeNode:
        cur = root
        while cur:
            if p.val < cur.val and q.val < cur.val: cur = cur.left
            elif p.val > cur.val and q.val > cur.val: cur = cur.right
            else: return cur
        return cur`,
    inputFields: [{ key: "tree", label: "BST", type: "tree", placeholder: "[6,2,8,0,4,7,9]" }, { key: "p", label: "p", type: "number", placeholder: "2" }, { key: "q", label: "q", type: "number", placeholder: "8" }],
    examples: [{ name: "Split at root", inputLabel: "p=2, q=8", input: { tree: [6, 2, 8, 0, 4, 7, 9], p: 2, q: 8 }, expectedOutput: 6 }],
    dryRunColumns: ["cur", "move"],
    simulate: (input) => {
      const t = treeArr(input.tree, [6, 2, 8, 0, 4, 7, 9]);
      const p = numVal(input.p, 2), q = numVal(input.q, 8);
      const sb = new StepBuilder();
      let i = 0;
      while (i < t.length && t[i] !== null) {
        const v = t[i]!;
        if (p < v && q < v) {
          sb.add({ operation: `${v} → go left`, javaLines: [5], pythonLines: [5], variables: { cur: v, p, q }, dataStructures: { tree: t }, highlights: [{ target: "node", key: i, color: "blue" }], explanation: `Both ${p},${q} < ${v}.`, isIterationBoundary: true, dryRun: { cur: v, move: "left" } });
          i = 2 * i + 1;
        } else if (p > v && q > v) {
          sb.add({ operation: `${v} → go right`, javaLines: [6], pythonLines: [6], variables: { cur: v, p, q }, dataStructures: { tree: t }, highlights: [{ target: "node", key: i, color: "blue" }], explanation: `Both ${p},${q} > ${v}.`, isIterationBoundary: true, dryRun: { cur: v, move: "right" } });
          i = 2 * i + 2;
        } else {
          sb.add({ operation: `LCA = ${v}`, javaLines: [7], pythonLines: [7], variables: { result: v }, dataStructures: { tree: t }, highlights: [{ target: "node", key: i, color: "green", label: "LCA" }], explanation: `${v} splits ${p} and ${q} — return ${v}.`, output: v, isOutputStep: true, dryRun: { cur: v, move: "return" } });
          return sb.build();
        }
      }
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 701, slug: "insert-into-a-binary-search-tree", title: "Insert into a Binary Search Tree", difficulty: "Medium", category: "binary-tree-general",
    pattern: "Recursive BST Insert", visualizer: "tree", approachId: "bst-insert", approachName: "Walk to Empty Leaf Slot",
    timeComplexity: "O(h)", spaceComplexity: "O(h)",
    problem: "Insert val into a Binary Search Tree and return the root (val is guaranteed not present).",
    intuition: ["Compare val against cur.val.", "Recurse left if smaller, right if larger.", "Place new node when hitting null."],
    whyItWorks: "Inserting at the natural null slot preserves the BST ordering invariant everywhere.",
    commonMistake: ["Forgetting to assign `root.left = insertIntoBST(...)` drops the new node."],
    edgeCases: ["Empty tree returns single-node tree [val]"],
    followUp: ["Iterative space?", "O(1) space tracking parent pointer."],
    hint: "Descend left/right by comparison until you find a null slot.",
    javaCode: `class Solution {
    public TreeNode insertIntoBST(TreeNode root, int val) {
        if (root == null) return new TreeNode(val);
        if (val < root.val) root.left = insertIntoBST(root.left, val);
        else root.right = insertIntoBST(root.right, val);
        return root;
    }
}`,
    pythonCode: `class Solution:
    def insertIntoBST(self, root: Optional[TreeNode], val: int) -> TreeNode:
        if not root: return TreeNode(val)
        if val < root.val: root.left = self.insertIntoBST(root.left, val)
        else: root.right = self.insertIntoBST(root.right, val)
        return root`,
    inputFields: [{ key: "tree", label: "BST", type: "tree", placeholder: "[4,2,7,1,3]" }, { key: "val", label: "val", type: "number", placeholder: "5" }],
    examples: [{ name: "Insert 5", inputLabel: "[4,2,7,1,3], val=5", input: { tree: [4, 2, 7, 1, 3], val: 5 }, expectedOutput: [4, 2, 7, 1, 3, 5] }],
    dryRunColumns: ["idx", "action"],
    simulate: (input) => {
      const t = [...treeArr(input.tree, [4, 2, 7, 1, 3])];
      const val = numVal(input.val, 5);
      const sb = new StepBuilder();
      let i = 0;
      while (i < t.length && t[i] !== null) {
        const goLeft = val < t[i]!;
        sb.add({ operation: `${val} ${goLeft ? "<" : ">"} ${t[i]}`, javaLines: goLeft ? [4] : [5], pythonLines: goLeft ? [4] : [5], variables: { cur: t[i], val }, dataStructures: { tree: [...t] }, highlights: [{ target: "node", key: i, color: "blue" }], explanation: `Go ${goLeft ? "left" : "right"}.`, isIterationBoundary: true, dryRun: { idx: i, action: goLeft ? "left" : "right" } });
        i = goLeft ? 2 * i + 1 : 2 * i + 2;
      }
      while (t.length <= i) t.push(null);
      t[i] = val;
      sb.add({ operation: `Insert ${val} at idx ${i}`, javaLines: [3], pythonLines: [3], variables: { result: t }, dataStructures: { tree: [...t] }, highlights: [{ target: "node", key: i, color: "green", label: "new" }], explanation: `Inserted ${val} preserving BST order.`, output: t, isOutputStep: true, dryRun: { idx: i, action: `insert ${val}` } });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 450, slug: "delete-node-in-a-bst", title: "Delete Node in a BST", difficulty: "Medium", category: "binary-tree-general",
    pattern: "Successor Replacement", visualizer: "tree", approachId: "bst-delete", approachName: "Inorder Successor Replace",
    timeComplexity: "O(h)", spaceComplexity: "O(h)",
    problem: "Delete the node with value key from a BST and return the updated root.",
    intuition: ["Search left/right for key.", "If 0 or 1 child, return the non-null child.", "If 2 children, replace value with inorder successor (min of right subtree) and delete successor."],
    whyItWorks: "The smallest value in the right subtree is strictly > left subtree and <= remaining right subtree.",
    commonMistake: ["Deleting the node without reattaching the returned child breaks tree links."],
    edgeCases: ["Deleting missing key leaves BST unchanged"],
    followUp: ["Can you use inorder predecessor?", "Yes — max of left subtree works symmetrically."],
    hint: "For 2 children, swap value with min(root.right) and delete that min.",
    javaCode: `class Solution {
    public TreeNode deleteNode(TreeNode root, int key) {
        if (root == null) return null;
        if (key < root.val) root.left = deleteNode(root.left, key);
        else if (key > root.val) root.right = deleteNode(root.right, key);
        else {
            if (root.left == null) return root.right;
            if (root.right == null) return root.left;
            TreeNode s = root.right;
            while (s.left != null) s = s.left;
            root.val = s.val;
            root.right = deleteNode(root.right, s.val);
        }
        return root;
    }
}`,
    pythonCode: `class Solution:
    def deleteNode(self, root: Optional[TreeNode], key: int) -> Optional[TreeNode]:
        if not root: return None
        if key < root.val: root.left = self.deleteNode(root.left, key)
        elif key > root.val: root.right = self.deleteNode(root.right, key)
        else:
            if not root.left: return root.right
            if not root.right: return root.left
            s = root.right
            while s.left: s = s.left
            root.val = s.val
            root.right = self.deleteNode(root.right, s.val)
        return root`,
    inputFields: [{ key: "tree", label: "BST", type: "tree", placeholder: "[5,3,6,2,4,null,7]" }, { key: "key", label: "key", type: "number", placeholder: "3" }],
    examples: [{ name: "Delete 3", inputLabel: "[5,3,6,2,4,null,7], key=3", input: { tree: [5, 3, 6, 2, 4, null, 7], key: 3 }, expectedOutput: [5, 4, 6, 2, null, null, 7] }],
    dryRunColumns: ["action", "key"],
    simulate: (input) => {
      const t = [...treeArr(input.tree, [5, 3, 6, 2, 4, null, 7])];
      const key = numVal(input.key, 3);
      const sb = new StepBuilder();
      let cur = 0;
      while (cur < t.length && t[cur] !== null && t[cur] !== key) {
        const goLeft = key < t[cur]!;
        sb.add({ operation: `Compare ${key} vs ${t[cur]}`, javaLines: goLeft ? [4] : [5], pythonLines: goLeft ? [4] : [5], variables: { curVal: t[cur], key }, dataStructures: { tree: [...t] }, highlights: [{ target: "node", key: cur, color: "blue" }], explanation: `${key} ${goLeft ? "<" : ">"} ${t[cur]} → go ${goLeft ? "left" : "right"}.`, isIterationBoundary: true, dryRun: { action: goLeft ? "left" : "right", key: t[cur]! } });
        cur = goLeft ? 2 * cur + 1 : 2 * cur + 2;
      }
      if (cur < t.length && t[cur] === key) {
        sb.add({ operation: `Found key ${key}`, javaLines: [6], pythonLines: [6], variables: { key, idx: cur }, dataStructures: { tree: [...t] }, highlights: [{ target: "node", key: cur, color: "red", label: "del" }], explanation: `Located node ${key}; inspect children.`, dryRun: { action: "found", key } });
        const rIdx = 2 * cur + 2;
        if (rIdx < t.length && t[rIdx] !== null) {
          let s = rIdx;
          while (2 * s + 1 < t.length && t[2 * s + 1] !== null) {
            sb.add({ operation: `Walk to successor (${t[s]})`, javaLines: [9, 10], pythonLines: [9, 10], variables: { succCandidate: t[s] }, dataStructures: { tree: [...t] }, highlights: [{ target: "node", key: cur, color: "red" }, { target: "node", key: s, color: "yellow" }], explanation: `Go left from ${t[s]} to find min in right subtree.`, dryRun: { action: "succ", key: t[s]! } });
            s = 2 * s + 1;
          }
          sb.add({ operation: `Replace ${t[cur]} with ${t[s]}`, javaLines: [11, 12], pythonLines: [11, 12], variables: { replaced: t[cur], successor: t[s] }, dataStructures: { tree: [...t] }, highlights: [{ target: "node", key: cur, color: "orange" }, { target: "node", key: s, color: "green", label: "succ" }], explanation: `Inorder successor is ${t[s]}; copy to node and delete leaf ${t[s]}.`, dryRun: { action: "swap", key: t[s]! } });
          t[cur] = t[s];
          t[s] = null;
        } else {
          t[cur] = null;
        }
      }
      sb.add({ operation: "Return updated BST", javaLines: [14], pythonLines: [13], variables: { result: t }, dataStructures: { tree: [...t] }, explanation: `Deleted ${key} cleanly.`, output: t, isOutputStep: true, dryRun: { action: "done", key } });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1325, slug: "delete-leaves-with-a-given-value", title: "Delete Leaves With a Given Value", difficulty: "Medium", category: "binary-tree-general",
    pattern: "Postorder Pruning", visualizer: "tree", approachId: "prune-leaves", approachName: "Postorder Cascade Delete",
    timeComplexity: "O(n)", spaceComplexity: "O(h)",
    problem: "Repeatedly remove every leaf node whose value equals target (including newly exposed leaves).",
    intuition: ["Prune left and right subtrees FIRST (postorder).", "Then check if current node is now a leaf with value == target.", "If so, return null to remove it."],
    whyItWorks: "Postorder naturally cascades deletions upward in one single pass.",
    commonMistake: ["Using preorder misses parent nodes that only become leaves after children are deleted."],
    edgeCases: ["Root itself deleted when entire tree matches target"],
    followUp: ["Why not BFS?", "Leaves cascade upward toward root, making postorder DFS ideal."],
    hint: "Recurse children first, then drop node if leaf && val == target.",
    javaCode: `class Solution {
    public TreeNode removeLeafNodes(TreeNode root, int target) {
        if (root == null) return null;
        root.left = removeLeafNodes(root.left, target);
        root.right = removeLeafNodes(root.right, target);
        if (root.left == null && root.right == null && root.val == target) return null;
        return root;
    }
}`,
    pythonCode: `class Solution:
    def removeLeafNodes(self, root: Optional[TreeNode], target: int) -> Optional[TreeNode]:
        if not root: return None
        root.left = self.removeLeafNodes(root.left, target)
        root.right = self.removeLeafNodes(root.right, target)
        if not root.left and not root.right and root.val == target:
            return None
        return root`,
    inputFields: [{ key: "tree", label: "tree", type: "tree", placeholder: "[1,2,3,2,null,2,4]" }, { key: "target", label: "target", type: "number", placeholder: "2" }],
    examples: [{ name: "Cascade", inputLabel: "[1,2,3,2,null,2,4], target=2", input: { tree: [1, 2, 3, 2, null, 2, 4], target: 2 }, expectedOutput: [1, null, 3, null, null, null, 4] }],
    dryRunColumns: ["node", "pruned"],
    simulate: (input) => {
      const t = [...treeArr(input.tree, [1, 2, 3, 2, null, 2, 4])];
      const target = numVal(input.target, 2);
      const sb = new StepBuilder();
      const dfs = (i: number): boolean => {
        if (i >= t.length || t[i] === null) return true;
        const lEmpty = dfs(2 * i + 1);
        const rEmpty = dfs(2 * i + 2);
        if (lEmpty && rEmpty && t[i] === target) {
          const val = t[i];
          t[i] = null;
          sb.add({ operation: `Delete leaf ${val} (idx ${i})`, javaLines: [6], pythonLines: [6, 7], variables: { idx: i, val }, dataStructures: { tree: [...t] }, explanation: `Removed leaf ${val} matching target=${target}.`, isIterationBoundary: true, dryRun: { node: val!, pruned: "YES" } });
          return true;
        }
        return false;
      };
      dfs(0);
      sb.add({ operation: "Return pruned tree", javaLines: [7], pythonLines: [8], variables: { result: t }, dataStructures: { tree: [...t] }, explanation: `Pruned all target=${target} leaves.`, output: t, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1448, slug: "count-good-nodes-in-binary-tree", title: "Count Good Nodes in Binary Tree", difficulty: "Medium", category: "binary-tree-general",
    pattern: "Path Maximum DFS", visualizer: "tree", approachId: "good-nodes", approachName: "Preorder Running Max",
    timeComplexity: "O(n)", spaceComplexity: "O(h)",
    problem: "Count nodes X where no ancestor on the path from root to X has a value strictly greater than X.",
    intuition: ["Pass pathMax down each DFS call.", "If node.val >= pathMax, count++ and update pathMax = node.val.", "Recurse left and right with updated pathMax."],
    whyItWorks: "Checking against pathMax enforces the path ancestor invariant in O(1) per node.",
    commonMistake: ["Using strict > instead of >= skips nodes tied with an ancestor (which are good)."],
    edgeCases: ["Negative node values require initializing pathMax = root.val (not 0)"],
    followUp: ["Can you solve with BFS?", "Yes, store (node, pathMax) pairs in the queue."],
    hint: "Carry pathMax downward; a node is good if val >= pathMax.",
    javaCode: `class Solution {
    public int goodNodes(TreeNode root) {
        return dfs(root, root.val);
    }
    private int dfs(TreeNode n, int maxSoFar) {
        if (n == null) return 0;
        int good = n.val >= maxSoFar ? 1 : 0;
        maxSoFar = Math.max(maxSoFar, n.val);
        return good + dfs(n.left, maxSoFar) + dfs(n.right, maxSoFar);
    }
}`,
    pythonCode: `class Solution:
    def goodNodes(self, root: TreeNode) -> int:
        def dfs(n: Optional[TreeNode], mx: int) -> int:
            if not n: return 0
            good = 1 if n.val >= mx else 0
            mx = max(mx, n.val)
            return good + dfs(n.left, mx) + dfs(n.right, mx)
        return dfs(root, root.val)`,
    inputFields: [{ key: "tree", label: "tree", type: "tree", placeholder: "[3,1,4,3,null,1,5]" }],
    examples: [{ name: "Example 1", inputLabel: "[3,1,4,3,null,1,5]", input: { tree: [3, 1, 4, 3, null, 1, 5] }, expectedOutput: 4 }],
    dryRunColumns: ["node", "max", "good"],
    simulate: (input) => {
      const t = treeArr(input.tree, [3, 1, 4, 3, null, 1, 5]);
      let count = 0;
      const sb = new StepBuilder();
      const dfs = (i: number, mx: number) => {
        if (i >= t.length || t[i] === null) return;
        const v = t[i]!;
        const isGood = v >= mx;
        if (isGood) count++;
        const nextMx = Math.max(mx, v);
        sb.add({ operation: `${v} >= ${mx}? ${isGood ? "GOOD" : "no"}`, javaLines: [7, 8], pythonLines: [5, 6], variables: { node: v, pathMax: mx, good: count }, dataStructures: { tree: t, nodeBadges: { [i]: `mx=${nextMx}` } }, highlights: [{ target: "node", key: i, color: isGood ? "green" : "grey" }], explanation: isGood ? `Good node! Total=${count}.` : `Blocked by ancestor ${mx}.`, isIterationBoundary: true, dryRun: { node: v, max: mx, good: String(isGood) } });
        dfs(2 * i + 1, nextMx); dfs(2 * i + 2, nextMx);
      };
      buildTree(t, () => { dfs(0, t[0]!); return true; });
      sb.add({ operation: `Return ${count}`, javaLines: [3], pythonLines: [8], variables: { result: count }, dataStructures: { tree: t }, explanation: `Found ${count} good node(s).`, output: count, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 337, slug: "house-robber-iii", title: "House Robber III", difficulty: "Medium", category: "binary-tree-general",
    pattern: "Tree DP (Rob / Skip)", visualizer: "tree", approachId: "tree-rob-dp", approachName: "Postorder Pair DP",
    timeComplexity: "O(n)", spaceComplexity: "O(h)",
    problem: "Maximize money robbed in a binary-tree neighborhood without robbing two directly linked nodes.",
    intuition: ["For every node, return pair [rob, skip].", "rob = node.val + left.skip + right.skip.", "skip = max(left.rob, left.skip) + max(right.rob, right.skip)."],
    whyItWorks: "Returning both decisions eliminates overlapping subproblems in a single O(n) pass.",
    commonMistake: ["Forgetting that skipping a node lets you choose either rob OR skip independently for each child."],
    edgeCases: ["Empty tree returns 0"],
    followUp: ["Related 1D problems?", "House Robber (#198) and House Robber II (#213)."],
    hint: "Return [take, skip] from every subtree.",
    javaCode: `class Solution {
    public int rob(TreeNode root) {
        int[] p = dfs(root);
        return Math.max(p[0], p[1]);
    }
    private int[] dfs(TreeNode n) {
        if (n == null) return new int[]{0, 0};
        int[] l = dfs(n.left), r = dfs(n.right);
        return new int[]{n.val + l[1] + r[1], Math.max(l[0], l[1]) + Math.max(r[0], r[1])};
    }
}`,
    pythonCode: `class Solution:
    def rob(self, root: Optional[TreeNode]) -> int:
        def dfs(n: Optional[TreeNode]) -> tuple[int, int]:
            if not n: return (0, 0)
            l, r = dfs(n.left), dfs(n.right)
            return (n.val + l[1] + r[1], max(l) + max(r))
        return max(dfs(root))`,
    inputFields: [{ key: "tree", label: "tree", type: "tree", placeholder: "[3,2,3,null,3,null,1]" }],
    examples: [{ name: "Example 1", inputLabel: "[3,2,3,null,3,null,1]", input: { tree: [3, 2, 3, null, 3, null, 1] }, expectedOutput: 7 }],
    dryRunColumns: ["node", "rob", "skip"],
    simulate: (input) => {
      const t = treeArr(input.tree, [3, 2, 3, null, 3, null, 1]);
      const sb = new StepBuilder();
      const dfs = (i: number): [number, number] => {
        if (i >= t.length || t[i] === null) return [0, 0];
        const l = dfs(2 * i + 1), r = dfs(2 * i + 2);
        const take = t[i]! + l[1] + r[1];
        const skip = Math.max(l[0], l[1]) + Math.max(r[0], r[1]);
        sb.add({ operation: `Node ${t[i]} → [${take}, ${skip}]`, javaLines: [9], pythonLines: [6], variables: { node: t[i], take, skip }, dataStructures: { tree: t, nodeBadges: { [i]: `${take}/${skip}` } }, highlights: [{ target: "node", key: i, color: take > skip ? "green" : "blue" }], explanation: `rob=${take}, skip=${skip}.`, isIterationBoundary: true, dryRun: { node: t[i]!, rob: take, skip } });
        return [take, skip];
      };
      const [take, skip] = dfs(0);
      const ans = Math.max(take, skip);
      sb.add({ operation: `Return ${ans}`, javaLines: [4], pythonLines: [7], variables: { result: ans }, dataStructures: { tree: t }, explanation: `Maximum robbed value is ${ans}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 297, slug: "serialize-and-deserialize-binary-tree", title: "Serialize and Deserialize Binary Tree", difficulty: "Hard", category: "binary-tree-general",
    pattern: "Preorder Token Codec", visualizer: "tree", approachId: "preorder-codec", approachName: "Preorder + Null Markers",
    timeComplexity: "O(n)", spaceComplexity: "O(n)",
    problem: "Encode a binary tree into a string and decode it back to the identical tree structure.",
    intuition: ["Preorder emit node value or '#' for null separated by commas.", "To decode, consume next token from iterator: '#' → null, else create node and recursively decode left then right."],
    whyItWorks: "Explicit null markers uniquely determine the exact tree topology in one preorder pass.",
    commonMistake: ["Omitting null markers makes serialization ambiguous."],
    edgeCases: ["Empty tree serializes to '#'"],
    followUp: ["Alternative approach?", "Level-order BFS queue encoding."],
    hint: "Use preorder traversal emitting '#' for every null child.",
    javaCode: `public class Codec {
    public String serialize(TreeNode root) {
        if (root == null) return "#";
        return root.val + "," + serialize(root.left) + "," + serialize(root.right);
    }
    public TreeNode deserialize(String data) {
        Queue<String> q = new ArrayDeque<>(Arrays.asList(data.split(",")));
        return build(q);
    }
    private TreeNode build(Queue<String> q) {
        String s = q.poll();
        if (s.equals("#")) return null;
        TreeNode n = new TreeNode(Integer.parseInt(s));
        n.left = build(q); n.right = build(q);
        return n;
    }
}`,
    pythonCode: `class Codec:
    def serialize(self, root: Optional[TreeNode]) -> str:
        out: list[str] = []
        def dfs(n: Optional[TreeNode]) -> None:
            if not n: out.append("#"); return
            out.append(str(n.val))
            dfs(n.left); dfs(n.right)
        dfs(root)
        return ",".join(out)
    def deserialize(self, data: str) -> Optional[TreeNode]:
        it = iter(data.split(","))
        def build() -> Optional[TreeNode]:
            v = next(it)
            if v == "#": return None
            n = TreeNode(int(v))
            n.left = build(); n.right = build()
            return n
        return build()`,
    inputFields: [{ key: "tree", label: "tree", type: "tree", placeholder: "[1,2,3,null,null,4,5]" }],
    examples: [{ name: "Round-Trip", inputLabel: "[1,2,3,null,null,4,5]", input: { tree: [1, 2, 3, null, null, 4, 5] }, expectedOutput: "1,2,#,#,3,4,#,#,5,#,#" }],
    dryRunColumns: ["phase", "tokens"],
    simulate: (input) => {
      const t = treeArr(input.tree, [1, 2, 3, null, null, 4, 5]);
      const tokens: string[] = [];
      const sb = new StepBuilder();
      const dfs = (i: number) => {
        if (i >= t.length || t[i] === null) { tokens.push("#"); return; }
        tokens.push(String(t[i]));
        sb.add({ operation: `Emit "${t[i]}"`, javaLines: [4], pythonLines: [6], variables: { token: t[i] }, dataStructures: { tree: t, ans: tokens.join(",") }, highlights: [{ target: "node", key: i, color: "blue" }], explanation: `Serialized node ${t[i]}.`, isIterationBoundary: true, dryRun: { phase: "ser", tokens: tokens.join(",") } });
        dfs(2 * i + 1); dfs(2 * i + 2);
      };
      dfs(0);
      const wire = tokens.join(",");
      sb.add({ operation: "Return serialized string", javaLines: [4], pythonLines: [9], variables: { result: wire }, dataStructures: { tree: t, ans: wire }, explanation: `Wire format: "${wire}".`, output: wire, isOutputStep: true, dryRun: { phase: "done", tokens: wire } });
      return sb.build();
    },
  }),
];
