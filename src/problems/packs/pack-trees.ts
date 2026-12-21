import { buildProblem } from "@/engine/simulation/builders";
import type { ProblemDefinition } from "@/engine/types";

export const PACK_TREES: ProblemDefinition[] = [
  // Binary Tree General (rest: 13) — #104 handcrafted
  buildProblem({
    id: 100, slug: "same-tree", title: "Same Tree", difficulty: "Easy",
    category: "binary-tree-general", pattern: "Synchronized DFS", visualizer: "tree",
    time: "O(n)", space: "O(h)",
    summary: "Check if two binary trees are structurally identical and have the same node values.",
    intuition: ["If both nodes are null, return true.", "If only one is null or values differ, return false.", "Recurse on both left and right pairs."],
    whyItWorks: "Structural equality holds iff root values match and both subtrees are equal.",
    mistake: "Checking only one value without checking nullness of both pointers first.",
    edgeCases: ["Both empty → true", "One empty → false"],
    followUpQ: "How to do this iteratively?", followUpA: "Push pairs (p, q) onto a queue or stack.",
    javaCode: `class Solution {
    public boolean isSameTree(TreeNode p, TreeNode q) {
        if (p == null && q == null) return true;
        if (p == null || q == null || p.val != q.val) return false;
        return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
    }
}`,
    pythonCode: `class Solution:
    def isSameTree(self, p: Optional[TreeNode], q: Optional[TreeNode]) -> bool:
        if not p and not q:
            return True
        if not p or not q or p.val != q.val:
            return False
        return self.isSameTree(p.left, q.left) and self.isSameTree(p.right, q.right)`,
    sampleInput: { p: [1, 2, 3], q: [1, 2, 3] }, sampleLabel: "p=[1,2,3], q=[1,2,3]", expectedOutput: true,
  }),
  buildProblem({
    id: 226, slug: "invert-binary-tree", title: "Invert Binary Tree", difficulty: "Easy",
    category: "binary-tree-general", pattern: "DFS Swap Children", visualizer: "tree",
    time: "O(n)", space: "O(h)",
    summary: "Invert a binary tree by swapping the left and right children of every node.",
    intuition: ["Swap root.left and root.right.", "Recursively invert both subtrees."],
    whyItWorks: "Swapping at every node mirrors the entire tree hierarchy.",
    mistake: "Overwriting root.left before saving it in a temp variable.",
    edgeCases: ["Empty tree → null", "Single node"],
    followUpQ: "How to invert iteratively?", followUpA: "Use BFS queue: pop node, swap children, enqueue non-null children.",
    javaCode: `class Solution {
    public TreeNode invertTree(TreeNode root) {
        if (root == null) return null;
        TreeNode tmp = root.left;
        root.left = invertTree(root.right);
        root.right = invertTree(tmp);
        return root;
    }
}`,
    pythonCode: `class Solution:
    def invertTree(self, root: Optional[TreeNode]) -> Optional[TreeNode]:
        if not root:
            return None
        root.left, root.right = self.invertTree(root.right), self.invertTree(root.left)
        return root`,
    sampleInput: { root: [4, 2, 7, 1, 3, 6, 9] }, sampleLabel: "[4,2,7,1,3,6,9]", expectedOutput: [4, 7, 2, 9, 6, 3, 1],
  }),
  buildProblem({
    id: 101, slug: "symmetric-tree", title: "Symmetric Tree", difficulty: "Easy",
    category: "binary-tree-general", pattern: "Mirror DFS", visualizer: "tree",
    time: "O(n)", space: "O(h)",
    summary: "Check whether a binary tree is a mirror image of itself around its center.",
    intuition: ["Compare left.left with right.right and left.right with right.left."],
    whyItWorks: "Mirror symmetry matches outer pairs together and inner pairs together.",
    mistake: "Comparing left.left with right.left (that checks Same Tree, not Mirror).",
    edgeCases: ["Empty tree → true", "Single node → true"],
    followUpQ: "How to check iteratively?", followUpA: "Queue pairs (a.left, b.right) and (a.right, b.left).",
    javaCode: `class Solution {
    public boolean isSymmetric(TreeNode root) {
        return root == null || mirror(root.left, root.right);
    }
    private boolean mirror(TreeNode a, TreeNode b) {
        if (a == null && b == null) return true;
        if (a == null || b == null || a.val != b.val) return false;
        return mirror(a.left, b.right) && mirror(a.right, b.left);
    }
}`,
    pythonCode: `class Solution:
    def isSymmetric(self, root: Optional[TreeNode]) -> bool:
        def mirror(a: Optional[TreeNode], b: Optional[TreeNode]) -> bool:
            if not a and not b:
                return True
            if not a or not b or a.val != b.val:
                return False
            return mirror(a.left, b.right) and mirror(a.right, b.left)
        return not root or mirror(root.left, root.right)`,
    sampleInput: { root: [1, 2, 2, 3, 4, 4, 3] }, sampleLabel: "[1,2,2,3,4,4,3]", expectedOutput: true,
  }),
  buildProblem({
    id: 105, slug: "construct-binary-tree-from-preorder-and-inorder-traversal", title: "Construct Binary Tree from Preorder and Inorder Traversal",
    difficulty: "Medium", category: "binary-tree-general", pattern: "Divide & Conquer + Index Map", visualizer: "tree",
    time: "O(n)", space: "O(n)",
    summary: "Rebuild a binary tree from its preorder and inorder traversal arrays (unique values).",
    intuition: ["First element of preorder is always the current root.", "Find root in inorder (via HashMap) to split left and right subtrees.", "Recurse left then right."],
    whyItWorks: "Preorder supplies roots in exact build order; inorder partitions subtree sizes.",
    mistake: "Recursing right before left when using a shared preorder index pointer.",
    edgeCases: ["Single node tree", "Left-skewed or right-skewed tree"],
    followUpQ: "Why use a HashMap for inorder indices?", followUpA: "Avoids O(n) linear scan per node, cutting total time from O(n²) to O(n).",
    javaCode: `class Solution {
    private int preIdx = 0;
    private Map<Integer, Integer> inMap = new HashMap<>();
    public TreeNode buildTree(int[] preorder, int[] inorder) {
        for (int i = 0; i < inorder.length; i++) inMap.put(inorder[i], i);
        return build(preorder, 0, inorder.length - 1);
    }
    private TreeNode build(int[] pre, int l, int r) {
        if (l > r) return null;
        TreeNode root = new TreeNode(pre[preIdx++]);
        int mid = inMap.get(root.val);
        root.left = build(pre, l, mid - 1);
        root.right = build(pre, mid + 1, r);
        return root;
    }
}`,
    pythonCode: `class Solution:
    def buildTree(self, preorder: list[int], inorder: list[int]) -> Optional[TreeNode]:
        in_map = {v: i for i, v in enumerate(inorder)}
        pre_idx = 0
        def build(l: int, r: int) -> Optional[TreeNode]:
            nonlocal pre_idx
            if l > r:
                return None
            val = preorder[pre_idx]
            pre_idx += 1
            root = TreeNode(val)
            mid = in_map[val]
            root.left = build(l, mid - 1)
            root.right = build(mid + 1, r)
            return root
        return build(0, len(inorder) - 1)`,
    sampleInput: { preorder: [3, 9, 20, 15, 7], inorder: [9, 3, 15, 20, 7] }, sampleLabel: "pre=[3,9,20,15,7], in=[9,3,15,20,7]", expectedOutput: [3, 9, 20, null, null, 15, 7],
  }),
  buildProblem({
    id: 106, slug: "construct-binary-tree-from-inorder-and-postorder-traversal", title: "Construct Binary Tree from Inorder and Postorder Traversal",
    difficulty: "Medium", category: "binary-tree-general", pattern: "Divide & Conquer (Build Right First)", visualizer: "tree",
    time: "O(n)", space: "O(n)",
    summary: "Rebuild a binary tree from its inorder and postorder traversal arrays.",
    intuition: ["Last element of postorder is the current root.", "Because postorder is Left→Right→Root, walking backward yields Root→Right→Left.", "Build the RIGHT subtree before the left subtree."],
    whyItWorks: "Reverse postorder mirrors preorder with swapped left/right order.",
    mistake: "Building root.left before root.right when decrementing postIdx.",
    edgeCases: ["Single node tree"],
    followUpQ: "Can preorder + postorder uniquely reconstruct a general binary tree?", followUpA: "No, unless the tree is full (every node has 0 or 2 children).",
    javaCode: `class Solution {
    private int postIdx;
    private Map<Integer, Integer> inMap = new HashMap<>();
    public TreeNode buildTree(int[] inorder, int[] postorder) {
        postIdx = postorder.length - 1;
        for (int i = 0; i < inorder.length; i++) inMap.put(inorder[i], i);
        return build(postorder, 0, inorder.length - 1);
    }
    private TreeNode build(int[] post, int l, int r) {
        if (l > r) return null;
        TreeNode root = new TreeNode(post[postIdx--]);
        int mid = inMap.get(root.val);
        root.right = build(post, mid + 1, r);
        root.left = build(post, l, mid - 1);
        return root;
    }
}`,
    pythonCode: `class Solution:
    def buildTree(self, inorder: list[int], postorder: list[int]) -> Optional[TreeNode]:
        in_map = {v: i for i, v in enumerate(inorder)}
        post_idx = len(postorder) - 1
        def build(l: int, r: int) -> Optional[TreeNode]:
            nonlocal post_idx
            if l > r:
                return None
            val = postorder[post_idx]
            post_idx -= 1
            root = TreeNode(val)
            mid = in_map[val]
            root.right = build(mid + 1, r)
            root.left = build(l, mid - 1)
            return root
        return build(0, len(inorder) - 1)`,
    sampleInput: { inorder: [9, 3, 15, 20, 7], postorder: [9, 15, 7, 20, 3] }, sampleLabel: "in=[9,3,15,20,7], post=[9,15,7,20,3]", expectedOutput: [3, 9, 20, null, null, 15, 7],
  }),
  buildProblem({
    id: 117, slug: "populating-next-right-pointers-in-each-node-ii", title: "Populating Next Right Pointers in Each Node II",
    difficulty: "Medium", category: "binary-tree-general", pattern: "O(1) Space Level Dummy List", visualizer: "tree",
    time: "O(n)", space: "O(1)",
    summary: "Connect each node's next pointer to its next right node on the same level using O(1) extra space.",
    intuition: ["Walk current level using already-connected next pointers.", "Chain all children of the next level using a dummy head.", "Move cur = dummy.next to step down one level."],
    whyItWorks: "Treats each level as a singly linked list, avoiding a BFS queue.",
    mistake: "Not handling missing left or right children (non-perfect tree).",
    edgeCases: ["Empty tree", "Skewed tree"],
    followUpQ: "How does this improve on standard BFS?", followUpA: "Reduces extra memory from O(width) to O(1).",
    javaCode: `class Solution {
    public Node connect(Node root) {
        Node cur = root;
        while (cur != null) {
            Node dummy = new Node(0), tail = dummy;
            while (cur != null) {
                if (cur.left != null) { tail.next = cur.left; tail = tail.next; }
                if (cur.right != null) { tail.next = cur.right; tail = tail.next; }
                cur = cur.next;
            }
            cur = dummy.next;
        }
        return root;
    }
}`,
    pythonCode: `class Solution:
    def connect(self, root: Optional[Node]) -> Optional[Node]:
        cur = root
        while cur:
            dummy = tail = Node(0)
            while cur:
                if cur.left:
                    tail.next = cur.left; tail = tail.next
                if cur.right:
                    tail.next = cur.right; tail = tail.next
                cur = cur.next
            cur = dummy.next
        return root`,
    sampleInput: { root: [1, 2, 3, 4, 5, null, 7] }, sampleLabel: "[1,2,3,4,5,null,7]", expectedOutput: [1, "#", 2, 3, "#", 4, 5, 7, "#"],
  }),
  buildProblem({
    id: 114, slug: "flatten-binary-tree-to-linked-list", title: "Flatten Binary Tree to Linked List",
    difficulty: "Medium", category: "binary-tree-general", pattern: "Morris-Style Right Rewiring", visualizer: "tree",
    time: "O(n)", space: "O(1)",
    summary: "Flatten a binary tree into a right-skewed linked list in preorder traversal order in-place.",
    intuition: ["If cur has a left child, find the rightmost node of cur.left.", "Attach cur.right to that rightmost node.", "Move cur.left to cur.right and null out cur.left."],
    whyItWorks: "In preorder, the right subtree always immediately follows the rightmost node of the left subtree.",
    mistake: "Forgetting to set cur.left = null after moving it right.",
    edgeCases: ["Empty tree", "Already right-skewed"],
    followUpQ: "What is the alternative recursive approach?", followUpA: "Reverse postorder (right → left → root) maintaining a prev pointer.",
    javaCode: `class Solution {
    public void flatten(TreeNode root) {
        TreeNode cur = root;
        while (cur != null) {
            if (cur.left != null) {
                TreeNode prev = cur.left;
                while (prev.right != null) prev = prev.right;
                prev.right = cur.right;
                cur.right = cur.left;
                cur.left = null;
            }
            cur = cur.right;
        }
    }
}`,
    pythonCode: `class Solution:
    def flatten(self, root: Optional[TreeNode]) -> None:
        cur = root
        while cur:
            if cur.left:
                prev = cur.left
                while prev.right:
                    prev = prev.right
                prev.right = cur.right
                cur.right = cur.left
                cur.left = None
            cur = cur.right`,
    sampleInput: { root: [1, 2, 5, 3, 4, null, 6] }, sampleLabel: "[1,2,5,3,4,null,6]", expectedOutput: [1, 2, 3, 4, 5, 6],
  }),
  buildProblem({
    id: 112, slug: "path-sum", title: "Path Sum", difficulty: "Easy",
    category: "binary-tree-general", pattern: "Root-to-Leaf DFS", visualizer: "tree",
    time: "O(n)", space: "O(h)",
    summary: "Return true if the tree has a root-to-leaf path whose values sum to targetSum.",
    intuition: ["Subtract node.val from targetSum as you descend.", "Only return true when reaching a LEAF with remaining sum == node.val."],
    whyItWorks: "Checking only at leaves prevents accepting partial root-to-internal paths.",
    mistake: "Checking targetSum == 0 at a null child instead of at a leaf node.",
    edgeCases: ["Empty tree → false even if targetSum == 0", "Negative node values"],
    followUpQ: "How to return all matching paths?", followUpA: "Use backtracking DFS storing current path (LeetCode 113).",
    javaCode: `class Solution {
    public boolean hasPathSum(TreeNode root, int targetSum) {
        if (root == null) return false;
        if (root.left == null && root.right == null) return root.val == targetSum;
        int rem = targetSum - root.val;
        return hasPathSum(root.left, rem) || hasPathSum(root.right, rem);
    }
}`,
    pythonCode: `class Solution:
    def hasPathSum(self, root: Optional[TreeNode], targetSum: int) -> bool:
        if not root:
            return False
        if not root.left and not root.right:
            return root.val == targetSum
        rem = targetSum - root.val
        return self.hasPathSum(root.left, rem) or self.hasPathSum(root.right, rem)`,
    sampleInput: { root: [5, 4, 8, 11, null, 13, 4], targetSum: 20 }, sampleLabel: "[5,4,8,11,null,13,4], target=20", expectedOutput: true,
  }),
  buildProblem({
    id: 129, slug: "sum-root-to-leaf-numbers", title: "Sum Root to Leaf Numbers", difficulty: "Medium",
    category: "binary-tree-general", pattern: "Running Value DFS", visualizer: "tree",
    time: "O(n)", space: "O(h)",
    summary: "Each root-to-leaf path represents a decimal integer. Return the total sum of all root-to-leaf numbers.",
    intuition: ["Pass cur = cur * 10 + node.val down the tree.", "At each leaf, return cur."],
    whyItWorks: "Accumulating base-10 digits downward avoids storing path lists.",
    mistake: "Returning cur at null nodes instead of leaves double-counts internal nodes.",
    edgeCases: ["Single node [5] → 5"],
    followUpQ: "Can this be solved with BFS?", followUpA: "Yes, enqueue (node, runningNumber) pairs.",
    javaCode: `class Solution {
    public int sumNumbers(TreeNode root) {
        return dfs(root, 0);
    }
    private int dfs(TreeNode node, int cur) {
        if (node == null) return 0;
        cur = cur * 10 + node.val;
        if (node.left == null && node.right == null) return cur;
        return dfs(node.left, cur) + dfs(node.right, cur);
    }
}`,
    pythonCode: `class Solution:
    def sumNumbers(self, root: Optional[TreeNode]) -> int:
        def dfs(node: Optional[TreeNode], cur: int) -> int:
            if not node:
                return 0
            cur = cur * 10 + node.val
            if not node.left and not node.right:
                return cur
            return dfs(node.left, cur) + dfs(node.right, cur)
        return dfs(root, 0)`,
    sampleInput: { root: [1, 2, 3] }, sampleLabel: "[1,2,3]", expectedOutput: 25,
  }),
  buildProblem({
    id: 124, slug: "binary-tree-maximum-path-sum", title: "Binary Tree Maximum Path Sum", difficulty: "Hard",
    category: "binary-tree-general", pattern: "Postorder Max Gain", visualizer: "tree",
    time: "O(n)", space: "O(h)",
    summary: "Find the maximum sum of any non-empty path between any two nodes in a binary tree.",
    intuition: ["For each node, clamp negative child gains to 0.", "Update global best with node.val + leftGain + rightGain (path bending through node).", "Return node.val + max(leftGain, rightGain) to parent."],
    whyItWorks: "A path passing through a parent can only use one branch from each child, while the global answer can bend at any node.",
    mistake: "Returning both left + right gains to the parent (creates an invalid forked path).",
    edgeCases: ["All negative node values (initialize maxSum to Integer.MIN_VALUE)"],
    followUpQ: "Why clamp negative gains to 0?", followUpA: "Because taking a negative subtree always reduces the path sum.",
    javaCode: `class Solution {
    private int best = Integer.MIN_VALUE;
    public int maxPathSum(TreeNode root) {
        gain(root);
        return best;
    }
    private int gain(TreeNode node) {
        if (node == null) return 0;
        int l = Math.max(0, gain(node.left));
        int r = Math.max(0, gain(node.right));
        best = Math.max(best, node.val + l + r);
        return node.val + Math.max(l, r);
    }
}`,
    pythonCode: `class Solution:
    def maxPathSum(self, root: Optional[TreeNode]) -> int:
        best = float("-inf")
        def gain(node: Optional[TreeNode]) -> int:
            nonlocal best
            if not node:
                return 0
            l = max(0, gain(node.left))
            r = max(0, gain(node.right))
            best = max(best, node.val + l + r)
            return node.val + max(l, r)
        gain(root)
        return int(best)`,
    sampleInput: { root: [-10, 9, 20, null, null, 15, 7] }, sampleLabel: "[-10,9,20,null,null,15,7]", expectedOutput: 42,
  }),
  buildProblem({
    id: 173, slug: "binary-search-tree-iterator", title: "Binary Search Tree Iterator", difficulty: "Medium",
    category: "binary-tree-general", pattern: "Controlled Inorder Stack", visualizer: "tree",
    time: "O(1) amortized next", space: "O(h)",
    summary: "Implement an iterator over a BST returning values in ascending inorder using O(h) memory.",
    intuition: ["Push the entire left spine onto a stack in constructor.", "On next(), pop top, then push the left spine of top.right."],
    whyItWorks: "Simulating recursive inorder lazily keeps only one root-to-leaf path on the stack.",
    mistake: "Flattening the whole tree into a list (uses O(n) space instead of O(h)).",
    edgeCases: ["Right-skewed vs left-skewed trees"],
    followUpQ: "Why is next() amortized O(1)?", followUpA: "Each node is pushed and popped exactly once across n calls.",
    javaCode: `class BSTIterator {
    private final Deque<TreeNode> st = new ArrayDeque<>();
    public BSTIterator(TreeNode root) { pushLeft(root); }
    public int next() {
        TreeNode node = st.pop();
        if (node.right != null) pushLeft(node.right);
        return node.val;
    }
    public boolean hasNext() { return !st.isEmpty(); }
    private void pushLeft(TreeNode n) {
        while (n != null) { st.push(n); n = n.left; }
    }
}`,
    pythonCode: `class BSTIterator:
    def __init__(self, root: Optional[TreeNode]) -> None:
        self.st: list[TreeNode] = []
        self._push_left(root)

    def _push_left(self, node: Optional[TreeNode]) -> None:
        while node:
            self.st.append(node)
            node = node.left

    def next(self) -> int:
        node = self.st.pop()
        if node.right:
            self._push_left(node.right)
        return node.val

    def hasNext(self) -> bool:
        return bool(self.st)`,
    sampleInput: { root: [7, 3, 15, null, null, 9, 20] }, sampleLabel: "[7,3,15,null,null,9,20]", expectedOutput: [3, 7, 9, 15, 20],
  }),
  buildProblem({
    id: 222, slug: "count-complete-tree-nodes", title: "Count Complete Tree Nodes", difficulty: "Easy",
    category: "binary-tree-general", pattern: "Subtree Height Comparison", visualizer: "tree",
    time: "O(log² n)", space: "O(log n)",
    summary: "Count nodes in a complete binary tree in strictly less than O(n) time.",
    intuition: ["Measure leftmost height lh and rightmost height rh.", "If lh == rh, subtree is perfect → return (1 << lh) - 1 in O(1).", "Otherwise recurse on left and right."],
    whyItWorks: "At least one of the two children of any complete tree node is always a perfect tree.",
    mistake: "Doing simple O(n) DFS misses the O(log² n) optimization.",
    edgeCases: ["Empty tree → 0", "Perfect binary tree"],
    followUpQ: "Why is complexity O(log² n)?", followUpA: "Recursion depth is log n, and each height scan takes log n.",
    javaCode: `class Solution {
    public int countNodes(TreeNode root) {
        if (root == null) return 0;
        int lh = 0, rh = 0;
        for (TreeNode p = root; p != null; p = p.left) lh++;
        for (TreeNode p = root; p != null; p = p.right) rh++;
        if (lh == rh) return (1 << lh) - 1;
        return 1 + countNodes(root.left) + countNodes(root.right);
    }
}`,
    pythonCode: `class Solution:
    def countNodes(self, root: Optional[TreeNode]) -> int:
        if not root:
            return 0
        lh = rh = 0
        p = root
        while p: lh += 1; p = p.left
        p = root
        while p: rh += 1; p = p.right
        if lh == rh:
            return (1 << lh) - 1
        return 1 + self.countNodes(root.left) + self.countNodes(root.right)`,
    sampleInput: { root: [1, 2, 3, 4, 5, 6] }, sampleLabel: "[1,2,3,4,5,6]", expectedOutput: 6,
  }),
  buildProblem({
    id: 236, slug: "lowest-common-ancestor-of-a-binary-tree", title: "Lowest Common Ancestor of a Binary Tree",
    difficulty: "Medium", category: "binary-tree-general", pattern: "Postorder LCA", visualizer: "tree",
    time: "O(n)", space: "O(h)",
    summary: "Find the lowest common ancestor (LCA) of two given nodes p and q in a binary tree.",
    intuition: ["If root is null, p, or q, return root.", "Search both subtrees.", "If both return non-null, root is the LCA; otherwise bubble up the non-null one."],
    whyItWorks: "The first node where p and q split into opposite subtrees is their deepest shared ancestor.",
    mistake: "Forgetting that a node can be an ancestor of itself.",
    edgeCases: ["p is an ancestor of q"],
    followUpQ: "How is LCA simpler in a BST?", followUpA: "Use BST ordering to walk down in O(h) time and O(1) space (LeetCode 235).",
    javaCode: `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        if (root == null || root == p || root == q) return root;
        TreeNode l = lowestCommonAncestor(root.left, p, q);
        TreeNode r = lowestCommonAncestor(root.right, p, q);
        if (l != null && r != null) return root;
        return l != null ? l : r;
    }
}`,
    pythonCode: `class Solution:
    def lowestCommonAncestor(self, root: TreeNode, p: TreeNode, q: TreeNode) -> TreeNode:
        if not root or root == p or root == q:
            return root
        l = self.lowestCommonAncestor(root.left, p, q)
        r = self.lowestCommonAncestor(root.right, p, q)
        if l and r:
            return root
        return l or r`,
    sampleInput: { root: [3, 5, 1, 6, 2, 0, 8], p: 5, q: 1 }, sampleLabel: "tree=[3,5,1,6,2,0,8], p=5, q=1", expectedOutput: 3,
  }),

  // Binary Tree BFS (4: 199, 637, 102, 103)
  buildProblem({
    id: 199, slug: "binary-tree-right-side-view", title: "Binary Tree Right Side View", difficulty: "Medium",
    category: "binary-tree-bfs", pattern: "Level-Order Last Node", visualizer: "tree",
    time: "O(n)", space: "O(w)",
    summary: "Return the values of nodes visible when looking at a binary tree from the right side.",
    intuition: ["Run standard BFS level by level.", "Append the last node's value from each level."],
    whyItWorks: "The rightmost node of every depth obscures all nodes to its left.",
    mistake: "Only walking root.right misses deeper left-subtree nodes.",
    edgeCases: ["Empty tree → []", "Left-heavy tree"],
    followUpQ: "Can DFS solve this too?", followUpA: "Yes, traverse root→right→left and record the first node seen at each depth.",
    javaCode: `class Solution {
    public List<Integer> rightSideView(TreeNode root) {
        List<Integer> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            int sz = q.size();
            for (int i = 0; i < sz; i++) {
                TreeNode cur = q.poll();
                if (i == sz - 1) res.add(cur.val);
                if (cur.left != null) q.offer(cur.left);
                if (cur.right != null) q.offer(cur.right);
            }
        }
        return res;
    }
}`,
    pythonCode: `from collections import deque

class Solution:
    def rightSideView(self, root: Optional[TreeNode]) -> list[int]:
        if not root:
            return []
        res: list[int] = []
        q = deque([root])
        while q:
            sz = len(q)
            for i in range(sz):
                cur = q.popleft()
                if i == sz - 1:
                    res.append(cur.val)
                if cur.left: q.append(cur.left)
                if cur.right: q.append(cur.right)
        return res`,
    sampleInput: { root: [1, 2, 3, null, 5, null, 4] }, sampleLabel: "[1,2,3,null,5,null,4]", expectedOutput: [1, 3, 4],
  }),
  buildProblem({
    id: 637, slug: "average-of-levels-in-binary-tree", title: "Average of Levels in Binary Tree", difficulty: "Easy",
    category: "binary-tree-bfs", pattern: "Level-Order Sum / Count", visualizer: "tree",
    time: "O(n)", space: "O(w)",
    summary: "Return the average value of nodes on each level of a binary tree.",
    intuition: ["Use BFS to process one level at a time.", "Use double/long for sum to prevent integer overflow."],
    whyItWorks: "Processing q.size() nodes guarantees exact level boundaries.",
    mistake: "Integer overflow when summing large 32-bit node values.",
    edgeCases: ["Values equal to Integer.MAX_VALUE"],
    followUpQ: "How to prevent overflow in Java?", followUpA: "Accumulate level sum in a double or long.",
    javaCode: `class Solution {
    public List<Double> averageOfLevels(TreeNode root) {
        List<Double> res = new ArrayList<>();
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            int sz = q.size();
            double sum = 0;
            for (int i = 0; i < sz; i++) {
                TreeNode cur = q.poll();
                sum += cur.val;
                if (cur.left != null) q.offer(cur.left);
                if (cur.right != null) q.offer(cur.right);
            }
            res.add(sum / sz);
        }
        return res;
    }
}`,
    pythonCode: `from collections import deque

class Solution:
    def averageOfLevels(self, root: Optional[TreeNode]) -> list[float]:
        res: list[float] = []
        q = deque([root])
        while q:
            sz = len(q)
            total = 0
            for _ in range(sz):
                cur = q.popleft()
                total += cur.val
                if cur.left: q.append(cur.left)
                if cur.right: q.append(cur.right)
            res.append(total / sz)
        return res`,
    sampleInput: { root: [3, 9, 20, null, null, 15, 7] }, sampleLabel: "[3,9,20,null,null,15,7]", expectedOutput: [3, 14.5, 11],
  }),
  buildProblem({
    id: 102, slug: "binary-tree-level-order-traversal", title: "Binary Tree Level Order Traversal", difficulty: "Medium",
    category: "binary-tree-bfs", pattern: "BFS Queue", visualizer: "tree",
    time: "O(n)", space: "O(w)",
    summary: "Return the level order traversal of a binary tree's node values (left to right, level by level).",
    intuition: ["Snapshot queue size at the start of each level.", "Pop sz nodes, recording values and pushing children."],
    whyItWorks: "Queue FIFO order guarantees nodes are grouped strictly by depth.",
    mistake: "Checking q.size() dynamically inside the inner for loop.",
    edgeCases: ["Empty tree → []"],
    followUpQ: "How to return bottom-up level order?", followUpA: "Reverse the final result list (LeetCode 107).",
    javaCode: `class Solution {
    public List<List<Integer>> levelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        while (!q.isEmpty()) {
            int sz = q.size();
            List<Integer> level = new ArrayList<>(sz);
            for (int i = 0; i < sz; i++) {
                TreeNode cur = q.poll();
                level.add(cur.val);
                if (cur.left != null) q.offer(cur.left);
                if (cur.right != null) q.offer(cur.right);
            }
            res.add(level);
        }
        return res;
    }
}`,
    pythonCode: `from collections import deque

class Solution:
    def levelOrder(self, root: Optional[TreeNode]) -> list[list[int]]:
        if not root:
            return []
        res: list[list[int]] = []
        q = deque([root])
        while q:
            level = []
            for _ in range(len(q)):
                cur = q.popleft()
                level.append(cur.val)
                if cur.left: q.append(cur.left)
                if cur.right: q.append(cur.right)
            res.append(level)
        return res`,
    sampleInput: { root: [3, 9, 20, null, null, 15, 7] }, sampleLabel: "[3,9,20,null,null,15,7]", expectedOutput: [[3], [9, 20], [15, 7]],
  }),
  buildProblem({
    id: 103, slug: "binary-tree-zigzag-level-order-traversal", title: "Binary Tree Zigzag Level Order Traversal", difficulty: "Medium",
    category: "binary-tree-bfs", pattern: "Alternating Direction BFS", visualizer: "tree",
    time: "O(n)", space: "O(w)",
    summary: "Return level order traversal alternating between left-to-right and right-to-left on each level.",
    intuition: ["Run standard BFS.", "Reverse every odd-indexed level (or toggle a boolean flag)."],
    whyItWorks: "Queue order stays simple while only output direction alternates.",
    mistake: "Altering queue push order incorrectly scrambles deeper levels.",
    edgeCases: ["Empty tree → []", "Single node → [[x]]"],
    followUpQ: "How to avoid reversing the level list?", followUpA: "Use a deque (addLast/addFirst) or pre-sized array writing from end when reversed.",
    javaCode: `class Solution {
    public List<List<Integer>> zigzagLevelOrder(TreeNode root) {
        List<List<Integer>> res = new ArrayList<>();
        if (root == null) return res;
        Queue<TreeNode> q = new ArrayDeque<>();
        q.offer(root);
        boolean ltr = true;
        while (!q.isEmpty()) {
            int sz = q.size();
            List<Integer> level = new ArrayList<>(sz);
            for (int i = 0; i < sz; i++) {
                TreeNode cur = q.poll();
                level.add(cur.val);
                if (cur.left != null) q.offer(cur.left);
                if (cur.right != null) q.offer(cur.right);
            }
            if (!ltr) Collections.reverse(level);
            res.add(level);
            ltr = !ltr;
        }
        return res;
    }
}`,
    pythonCode: `from collections import deque

class Solution:
    def zigzagLevelOrder(self, root: Optional[TreeNode]) -> list[list[int]]:
        if not root:
            return []
        res: list[list[int]] = []
        q = deque([root])
        ltr = True
        while q:
            level = []
            for _ in range(len(q)):
                cur = q.popleft()
                level.append(cur.val)
                if cur.left: q.append(cur.left)
                if cur.right: q.append(cur.right)
            if not ltr:
                level.reverse()
            res.append(level)
            ltr = not ltr
        return res`,
    sampleInput: { root: [3, 9, 20, null, null, 15, 7] }, sampleLabel: "[3,9,20,null,null,15,7]", expectedOutput: [[3], [20, 9], [15, 7]],
  }),

  // Binary Search Tree (3: 530, 230, 98)
  buildProblem({
    id: 530, slug: "minimum-absolute-difference-in-bst", title: "Minimum Absolute Difference in BST", difficulty: "Easy",
    category: "binary-search-tree", pattern: "Inorder Adjacent Diff", visualizer: "tree",
    time: "O(n)", space: "O(h)",
    summary: "Return the minimum absolute difference between the values of any two distinct nodes in a BST.",
    intuition: ["Inorder traversal of a BST yields values in sorted ascending order.", "Minimum difference must occur between two consecutive inorder nodes."],
    whyItWorks: "In a sorted sequence, non-adjacent pairs always have gap >= adjacent pairs.",
    mistake: "Checking only parent-child differences (misses cross-subtree closest values).",
    edgeCases: ["Two-node BST"],
    followUpQ: "What if the tree is a general binary tree (not BST)?", followUpA: "Collect all values, sort them in O(n log n), then check adjacent diffs.",
    javaCode: `class Solution {
    private Integer prev = null;
    private int minDiff = Integer.MAX_VALUE;
    public int getMinimumDifference(TreeNode root) {
        inorder(root);
        return minDiff;
    }
    private void inorder(TreeNode node) {
        if (node == null) return;
        inorder(node.left);
        if (prev != null) minDiff = Math.min(minDiff, node.val - prev);
        prev = node.val;
        inorder(node.right);
    }
}`,
    pythonCode: `class Solution:
    def getMinimumDifference(self, root: Optional[TreeNode]) -> int:
        prev = None
        best = float("inf")
        def inorder(node: Optional[TreeNode]) -> None:
            nonlocal prev, best
            if not node:
                return
            inorder(node.left)
            if prev is not None:
                best = min(best, node.val - prev)
            prev = node.val
            inorder(node.right)
        inorder(root)
        return int(best)`,
    sampleInput: { root: [4, 2, 6, 1, 3] }, sampleLabel: "[4,2,6,1,3]", expectedOutput: 1,
  }),
  buildProblem({
    id: 230, slug: "kth-smallest-element-in-a-bst", title: "Kth Smallest Element in a BST", difficulty: "Medium",
    category: "binary-search-tree", pattern: "Iterative Inorder Counter", visualizer: "tree",
    time: "O(h + k)", space: "O(h)",
    summary: "Return the kth smallest (1-indexed) value in a Binary Search Tree.",
    intuition: ["Walk BST in ascending inorder using a stack.", "Decrement k on each popped node; return when k == 0."],
    whyItWorks: "Stopping immediately at the kth pop avoids visiting the rest of the tree.",
    mistake: "Confusing 0-indexed and 1-indexed k.",
    edgeCases: ["k = 1 (leftmost node)", "k = n (rightmost node)"],
    followUpQ: "What if the BST is modified frequently with many kth queries?", followUpA: "Augment each node with its left subtree size for O(h) lookup.",
    javaCode: `class Solution {
    public int kthSmallest(TreeNode root, int k) {
        Deque<TreeNode> st = new ArrayDeque<>();
        TreeNode cur = root;
        while (cur != null || !st.isEmpty()) {
            while (cur != null) { st.push(cur); cur = cur.left; }
            cur = st.pop();
            if (--k == 0) return cur.val;
            cur = cur.right;
        }
        return -1;
    }
}`,
    pythonCode: `class Solution:
    def kthSmallest(self, root: Optional[TreeNode], k: int) -> int:
        st: list[TreeNode] = []
        cur = root
        while cur or st:
            while cur:
                st.append(cur)
                cur = cur.left
            cur = st.pop()
            k -= 1
            if k == 0:
                return cur.val
            cur = cur.right
        return -1`,
    sampleInput: { root: [3, 1, 4, null, 2], k: 1 }, sampleLabel: "[3,1,4,null,2], k=1", expectedOutput: 1,
  }),
  buildProblem({
    id: 98, slug: "validate-binary-search-tree", title: "Validate Binary Search Tree", difficulty: "Medium",
    category: "binary-search-tree", pattern: "Min/Max Bounds DFS", visualizer: "tree",
    time: "O(n)", space: "O(h)",
    summary: "Determine if a binary tree is a valid Binary Search Tree (strictly less left, strictly greater right).",
    intuition: ["Pass valid open range (low, high) down to each node.", "Use Long.MIN_VALUE / Long.MAX_VALUE to handle 32-bit int edge values."],
    whyItWorks: "Checking only immediate children fails when a deep descendant violates an ancestor's bound.",
    mistake: "Allowing equal values (BST requires strict inequality).",
    edgeCases: ["Node value equals Integer.MIN_VALUE or Integer.MAX_VALUE", "Duplicate values → false"],
    followUpQ: "Can we validate using inorder traversal?", followUpA: "Yes, verify every inorder value is strictly greater than the previous one.",
    javaCode: `class Solution {
    public boolean isValidBST(TreeNode root) {
        return dfs(root, Long.MIN_VALUE, Long.MAX_VALUE);
    }
    private boolean dfs(TreeNode node, long low, long high) {
        if (node == null) return true;
        if (node.val <= low || node.val >= high) return false;
        return dfs(node.left, low, node.val) && dfs(node.right, node.val, high);
    }
}`,
    pythonCode: `class Solution:
    def isValidBST(self, root: Optional[TreeNode]) -> bool:
        def dfs(node: Optional[TreeNode], low: float, high: float) -> bool:
            if not node:
                return True
            if not (low < node.val < high):
                return False
            return dfs(node.left, low, node.val) and dfs(node.right, node.val, high)
        return dfs(root, float("-inf"), float("inf"))`,
    sampleInput: { root: [2, 1, 3] }, sampleLabel: "[2,1,3]", expectedOutput: true,
  }),
];
