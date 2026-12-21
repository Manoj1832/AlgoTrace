import type { CatalogCategory, CatalogEntry } from "@/engine/types";

export const CATEGORIES: CatalogCategory[] = [
  { id: "array-string", order: 1, name: "Array / String", expectedCount: 24 },
  { id: "two-pointers", order: 2, name: "Two Pointers", expectedCount: 5 },
  { id: "sliding-window", order: 3, name: "Sliding Window", expectedCount: 4 },
  { id: "matrix", order: 4, name: "Matrix", expectedCount: 5 },
  { id: "hashmap", order: 5, name: "Hashmap", expectedCount: 9 },
  { id: "intervals", order: 6, name: "Intervals", expectedCount: 4 },
  { id: "stack", order: 7, name: "Stack", expectedCount: 5 },
  { id: "linked-list", order: 8, name: "Linked List", expectedCount: 11 },
  { id: "binary-tree-general", order: 9, name: "Binary Tree General", expectedCount: 14 },
  { id: "binary-tree-bfs", order: 10, name: "Binary Tree BFS", expectedCount: 4 },
  { id: "binary-search-tree", order: 11, name: "Binary Search Tree", expectedCount: 3 },
  { id: "graph-general", order: 12, name: "Graph General", expectedCount: 6 },
  { id: "graph-bfs", order: 13, name: "Graph BFS", expectedCount: 3 },
  { id: "trie", order: 14, name: "Trie", expectedCount: 3 },
  { id: "backtracking", order: 15, name: "Backtracking", expectedCount: 7 },
  { id: "divide-and-conquer", order: 16, name: "Divide and Conquer", expectedCount: 4 },
  { id: "kadanes-algorithm", order: 17, name: "Kadane's Algorithm", expectedCount: 2 },
  { id: "binary-search", order: 18, name: "Binary Search", expectedCount: 7 },
  { id: "heap", order: 19, name: "Heap", expectedCount: 4 },
  { id: "bit-manipulation", order: 20, name: "Bit Manipulation", expectedCount: 6 },
  { id: "math", order: 21, name: "Math", expectedCount: 6 },
  { id: "1d-dp", order: 22, name: "1D Dynamic Programming", expectedCount: 5 },
  { id: "multidimensional-dp", order: 23, name: "Multidimensional DP", expectedCount: 9 },
];

export const IMPLEMENTED_PROBLEM_IDS = new Set<number>([
  // Batch 1 (Representative 10)
  1, 20, 22, 35, 70, 104, 121, 141, 200, 209,
  // Batch 2 (Array / String Part 1)
  26, 27, 45, 55, 80, 88, 122, 169, 189, 274,
]);

function entry(
  id: number,
  slug: string,
  title: string,
  difficulty: "Easy" | "Medium" | "Hard",
  category: CatalogEntry["category"],
  pattern: string
): CatalogEntry {
  return {
    id,
    slug,
    title,
    difficulty,
    category,
    pattern,
    leetcodeUrl: `https://leetcode.com/problems/${slug}/`,
    implemented: true,
  };
}

/**
 * Official LeetCode Top Interview 150 Study Plan — all 150 problems across 23 categories.
 */
export const CATALOG: CatalogEntry[] = [
  // 01. Array / String (24)
  entry(88, "merge-sorted-array", "Merge Sorted Array", "Easy", "array-string", "Backward Two Pointers"),
  entry(27, "remove-element", "Remove Element", "Easy", "array-string", "Slow / Fast Pointers"),
  entry(26, "remove-duplicates-from-sorted-array", "Remove Duplicates from Sorted Array", "Easy", "array-string", "Slow / Fast Pointers"),
  entry(80, "remove-duplicates-from-sorted-array-ii", "Remove Duplicates from Sorted Array II", "Medium", "array-string", "Slow / Fast Pointers"),
  entry(169, "majority-element", "Majority Element", "Easy", "array-string", "Boyer-Moore Voting"),
  entry(189, "rotate-array", "Rotate Array", "Medium", "array-string", "Array Reversal"),
  entry(121, "best-time-to-buy-and-sell-stock", "Best Time to Buy and Sell Stock", "Easy", "array-string", "Running Minimum"),
  entry(122, "best-time-to-buy-and-sell-stock-ii", "Best Time to Buy and Sell Stock II", "Medium", "array-string", "Greedy Peaks"),
  entry(55, "jump-game", "Jump Game", "Medium", "array-string", "Greedy Reach"),
  entry(45, "jump-game-ii", "Jump Game II", "Medium", "array-string", "Greedy BFS Window"),
  entry(274, "h-index", "H-Index", "Medium", "array-string", "Counting Sort"),
  entry(380, "insert-delete-getrandom-o1", "Insert Delete GetRandom O(1)", "Medium", "array-string", "HashMap + Array Swap"),
  entry(238, "product-of-array-except-self", "Product of Array Except Self", "Medium", "array-string", "Prefix / Suffix"),
  entry(134, "gas-station", "Gas Station", "Medium", "array-string", "Greedy Reset"),
  entry(135, "candy", "Candy", "Hard", "array-string", "Two-Pass Greedy"),
  entry(42, "trapping-rain-water", "Trapping Rain Water", "Hard", "array-string", "Two Pointers"),
  entry(13, "roman-to-integer", "Roman to Integer", "Easy", "array-string", "Lookahead Mapping"),
  entry(12, "integer-to-roman", "Integer to Roman", "Medium", "array-string", "Greedy Value Table"),
  entry(58, "length-of-last-word", "Length of Last Word", "Easy", "array-string", "Reverse Scan"),
  entry(14, "longest-common-prefix", "Longest Common Prefix", "Easy", "array-string", "Vertical Scan"),
  entry(151, "reverse-words-in-a-string", "Reverse Words in a String", "Medium", "array-string", "Split & Reverse"),
  entry(6, "zigzag-conversion", "Zigzag Conversion", "Medium", "array-string", "Row Simulation"),
  entry(28, "find-the-index-of-the-first-occurrence-in-a-string", "Find the Index of the First Occurrence in a String", "Easy", "array-string", "String Matching"),
  entry(68, "text-justification", "Text Justification", "Hard", "array-string", "Greedy Packing"),

  // 02. Two Pointers (5)
  entry(125, "valid-palindrome", "Valid Palindrome", "Easy", "two-pointers", "Opposite Pointers"),
  entry(392, "is-subsequence", "Is Subsequence", "Easy", "two-pointers", "Parallel Pointers"),
  entry(167, "two-sum-ii-input-array-is-sorted", "Two Sum II - Input Array Is Sorted", "Medium", "two-pointers", "Opposite Pointers"),
  entry(11, "container-with-most-water", "Container With Most Water", "Medium", "two-pointers", "Shrink Shorter Wall"),
  entry(15, "3sum", "3Sum", "Medium", "two-pointers", "Sort + Two Pointers"),

  // 03. Sliding Window (4)
  entry(209, "minimum-size-subarray-sum", "Minimum Size Subarray Sum", "Medium", "sliding-window", "Variable Sliding Window"),
  entry(3, "longest-substring-without-repeating-characters", "Longest Substring Without Repeating Characters", "Medium", "sliding-window", "Window + HashSet"),
  entry(30, "substring-with-concatenation-of-all-words", "Substring with Concatenation of All Words", "Hard", "sliding-window", "Fixed Word Window"),
  entry(76, "minimum-window-substring", "Minimum Window Substring", "Hard", "sliding-window", "Window + Frequency Map"),

  // 04. Matrix (5)
  entry(36, "valid-sudoku", "Valid Sudoku", "Medium", "matrix", "HashSet Validation"),
  entry(54, "spiral-matrix", "Spiral Matrix", "Medium", "matrix", "Boundary Simulation"),
  entry(48, "rotate-image", "Rotate Image", "Medium", "matrix", "Transpose + Reverse"),
  entry(73, "set-matrix-zeroes", "Set Matrix Zeroes", "Medium", "matrix", "In-Place Markers"),
  entry(289, "game-of-life", "Game of Life", "Medium", "matrix", "Bit-State Encoding"),

  // 05. Hashmap (9)
  entry(383, "ransom-note", "Ransom Note", "Easy", "hashmap", "Frequency Count"),
  entry(205, "isomorphic-strings", "Isomorphic Strings", "Easy", "hashmap", "Bijection Map"),
  entry(290, "word-pattern", "Word Pattern", "Easy", "hashmap", "Bijection Map"),
  entry(242, "valid-anagram", "Valid Anagram", "Easy", "hashmap", "Frequency Count"),
  entry(49, "group-anagrams", "Group Anagrams", "Medium", "hashmap", "Canonical Key Map"),
  entry(1, "two-sum", "Two Sum", "Easy", "hashmap", "Complement Lookup"),
  entry(202, "happy-number", "Happy Number", "Easy", "hashmap", "Cycle Detection"),
  entry(219, "contains-duplicate-ii", "Contains Duplicate II", "Easy", "hashmap", "Last Seen Index"),
  entry(128, "longest-consecutive-sequence", "Longest Consecutive Sequence", "Medium", "hashmap", "HashSet Sequence Start"),

  // 06. Intervals (4)
  entry(228, "summary-ranges", "Summary Ranges", "Easy", "intervals", "Single Pass Range"),
  entry(56, "merge-intervals", "Merge Intervals", "Medium", "intervals", "Sort + Merge"),
  entry(57, "insert-interval", "Insert Interval", "Medium", "intervals", "Three-Phase Scan"),
  entry(452, "minimum-number-of-arrows-to-burst-balloons", "Minimum Number of Arrows to Burst Balloons", "Medium", "intervals", "Greedy Interval End"),

  // 07. Stack (5)
  entry(20, "valid-parentheses", "Valid Parentheses", "Easy", "stack", "Bracket Matching Stack"),
  entry(71, "simplify-path", "Simplify Path", "Medium", "stack", "Directory Stack"),
  entry(155, "min-stack", "Min Stack", "Medium", "stack", "Auxiliary Min Stack"),
  entry(150, "evaluate-reverse-polish-notation", "Evaluate Reverse Polish Notation", "Medium", "stack", "Operand Stack"),
  entry(224, "basic-calculator", "Basic Calculator", "Hard", "stack", "Sign & Context Stack"),

  // 08. Linked List (11)
  entry(141, "linked-list-cycle", "Linked List Cycle", "Easy", "linked-list", "Floyd's Fast & Slow"),
  entry(2, "add-two-numbers", "Add Two Numbers", "Medium", "linked-list", "Carry Simulation"),
  entry(21, "merge-two-sorted-lists", "Merge Two Sorted Lists", "Easy", "linked-list", "Dummy Head Merge"),
  entry(138, "copy-list-with-random-pointer", "Copy List with Random Pointer", "Medium", "linked-list", "Node Map / Interweave"),
  entry(92, "reverse-linked-list-ii", "Reverse Linked List II", "Medium", "linked-list", "In-Place Head Insertion"),
  entry(25, "reverse-nodes-in-k-group", "Reverse Nodes in k-Group", "Hard", "linked-list", "Group Reversal"),
  entry(19, "remove-nth-node-from-end-of-list", "Remove Nth Node From End of List", "Medium", "linked-list", "Gap Pointers"),
  entry(82, "remove-duplicates-from-sorted-list-ii", "Remove Duplicates from Sorted List II", "Medium", "linked-list", "Dummy Head Skip"),
  entry(61, "rotate-list", "Rotate List", "Medium", "linked-list", "Ring Cut"),
  entry(86, "partition-list", "Partition List", "Medium", "linked-list", "Two Dummy Lists"),
  entry(146, "lru-cache", "LRU Cache", "Medium", "linked-list", "HashMap + Doubly Linked List"),

  // 09. Binary Tree General (14)
  entry(104, "maximum-depth-of-binary-tree", "Maximum Depth of Binary Tree", "Easy", "binary-tree-general", "DFS Recursion"),
  entry(100, "same-tree", "Same Tree", "Easy", "binary-tree-general", "Synchronized DFS"),
  entry(226, "invert-binary-tree", "Invert Binary Tree", "Easy", "binary-tree-general", "Postorder / Preorder Swap"),
  entry(101, "symmetric-tree", "Symmetric Tree", "Easy", "binary-tree-general", "Mirror DFS"),
  entry(105, "construct-binary-tree-from-preorder-and-inorder-traversal", "Construct Binary Tree from Preorder and Inorder Traversal", "Medium", "binary-tree-general", "Divide & Conquer"),
  entry(106, "construct-binary-tree-from-inorder-and-postorder-traversal", "Construct Binary Tree from Inorder and Postorder Traversal", "Medium", "binary-tree-general", "Divide & Conquer"),
  entry(117, "populating-next-right-pointers-in-each-node-ii", "Populating Next Right Pointers in Each Node II", "Medium", "binary-tree-general", "Level Dummy Pointer"),
  entry(114, "flatten-binary-tree-to-linked-list", "Flatten Binary Tree to Linked List", "Medium", "binary-tree-general", "Morris / Reverse Preorder"),
  entry(112, "path-sum", "Path Sum", "Easy", "binary-tree-general", "Root-to-Leaf DFS"),
  entry(129, "sum-root-to-leaf-numbers", "Sum Root to Leaf Numbers", "Medium", "binary-tree-general", "Running Number DFS"),
  entry(124, "binary-tree-maximum-path-sum", "Binary Tree Maximum Path Sum", "Hard", "binary-tree-general", "Postorder Gain"),
  entry(173, "binary-search-tree-iterator", "Binary Search Tree Iterator", "Medium", "binary-tree-general", "Controlled Inorder Stack"),
  entry(222, "count-complete-tree-nodes", "Count Complete Tree Nodes", "Easy", "binary-tree-general", "Height Binary Split"),
  entry(236, "lowest-common-ancestor-of-a-binary-tree", "Lowest Common Ancestor of a Binary Tree", "Medium", "binary-tree-general", "Postorder LCA"),

  // 10. Binary Tree BFS (4)
  entry(199, "binary-tree-right-side-view", "Binary Tree Right Side View", "Medium", "binary-tree-bfs", "Level Order Last"),
  entry(637, "average-of-levels-in-binary-tree", "Average of Levels in Binary Tree", "Easy", "binary-tree-bfs", "Level Order Sum"),
  entry(102, "binary-tree-level-order-traversal", "Binary Tree Level Order Traversal", "Medium", "binary-tree-bfs", "BFS Queue"),
  entry(103, "binary-tree-zigzag-level-order-traversal", "Binary Tree Zigzag Level Order Traversal", "Medium", "binary-tree-bfs", "Alternating BFS"),

  // 11. Binary Search Tree (3)
  entry(530, "minimum-absolute-difference-in-bst", "Minimum Absolute Difference in BST", "Easy", "binary-search-tree", "Inorder Previous"),
  entry(230, "kth-smallest-element-in-a-bst", "Kth Smallest Element in a BST", "Medium", "binary-search-tree", "Inorder Counter"),
  entry(98, "validate-binary-search-tree", "Validate Binary Search Tree", "Medium", "binary-search-tree", "Min/Max Bounds DFS"),

  // 12. Graph General (6)
  entry(200, "number-of-islands", "Number of Islands", "Medium", "graph-general", "Grid DFS Flood Fill"),
  entry(130, "surrounded-regions", "Surrounded Regions", "Medium", "graph-general", "Border DFS"),
  entry(133, "clone-graph", "Clone Graph", "Medium", "graph-general", "DFS + Clone Map"),
  entry(399, "evaluate-division", "Evaluate Division", "Medium", "graph-general", "Weighted Graph DFS"),
  entry(207, "course-schedule", "Course Schedule", "Medium", "graph-general", "Topological Sort / Cycle"),
  entry(210, "course-schedule-ii", "Course Schedule II", "Medium", "graph-general", "Kahn's BFS"),

  // 13. Graph BFS (3)
  entry(909, "snakes-and-ladders", "Snakes and Ladders", "Medium", "graph-bfs", "Shortest Path BFS"),
  entry(433, "minimum-genetic-mutation", "Minimum Genetic Mutation", "Medium", "graph-bfs", "State-Space BFS"),
  entry(127, "word-ladder", "Word Ladder", "Hard", "graph-bfs", "Shortest Path BFS"),

  // 14. Trie (3)
  entry(208, "implement-trie-prefix-tree", "Implement Trie (Prefix Tree)", "Medium", "trie", "Prefix Tree"),
  entry(211, "design-add-and-search-words-data-structure", "Design Add and Search Words Data Structure", "Medium", "trie", "Trie + Wildcard DFS"),
  entry(212, "word-search-ii", "Word Search II", "Hard", "trie", "Trie + Backtracking"),

  // 15. Backtracking (7)
  entry(17, "letter-combinations-of-a-phone-number", "Letter Combinations of a Phone Number", "Medium", "backtracking", "Choice Tree DFS"),
  entry(77, "combinations", "Combinations", "Medium", "backtracking", "Start Index Pruning"),
  entry(46, "permutations", "Permutations", "Medium", "backtracking", "Used Array / Swap"),
  entry(39, "combination-sum", "Combination Sum", "Medium", "backtracking", "Reuse Choice DFS"),
  entry(52, "n-queens-ii", "N-Queens II", "Hard", "backtracking", "Diagonal Sets"),
  entry(22, "generate-parentheses", "Generate Parentheses", "Medium", "backtracking", "Open/Close Pruning"),
  entry(79, "word-search", "Word Search", "Medium", "backtracking", "Grid Backtracking"),

  // 16. Divide and Conquer (4)
  entry(108, "convert-sorted-array-to-binary-search-tree", "Convert Sorted Array to Binary Search Tree", "Easy", "divide-and-conquer", "Midpoint Split"),
  entry(148, "sort-list", "Sort List", "Medium", "divide-and-conquer", "Linked List Merge Sort"),
  entry(427, "construct-quad-tree", "Construct Quad Tree", "Medium", "divide-and-conquer", "2D Quadrant Split"),
  entry(23, "merge-k-sorted-lists", "Merge k Sorted Lists", "Hard", "divide-and-conquer", "Min Heap / Pair Merge"),

  // 17. Kadane's Algorithm (2)
  entry(53, "maximum-subarray", "Maximum Subarray", "Medium", "kadanes-algorithm", "Kadane's Algorithm"),
  entry(918, "maximum-sum-circular-subarray", "Maximum Sum Circular Subarray", "Medium", "kadanes-algorithm", "Max & Min Kadane"),

  // 18. Binary Search (7)
  entry(35, "search-insert-position", "Search Insert Position", "Easy", "binary-search", "Lower Bound"),
  entry(74, "search-a-2d-matrix", "Search a 2D Matrix", "Medium", "binary-search", "Flattened 1D Search"),
  entry(162, "find-peak-element", "Find Peak Element", "Medium", "binary-search", "Slope Binary Search"),
  entry(33, "search-in-rotated-sorted-array", "Search in Rotated Sorted Array", "Medium", "binary-search", "Sorted Half Check"),
  entry(34, "find-first-and-last-position-of-element-in-sorted-array", "Find First and Last Position of Element in Sorted Array", "Medium", "binary-search", "Two Bounds"),
  entry(153, "find-minimum-in-rotated-sorted-array", "Find Minimum in Rotated Sorted Array", "Medium", "binary-search", "Pivot Comparison"),
  entry(4, "median-of-two-sorted-arrays", "Median of Two Sorted Arrays", "Hard", "binary-search", "Partition Binary Search"),

  // 19. Heap (4)
  entry(215, "kth-largest-element-in-an-array", "Kth Largest Element in an Array", "Medium", "heap", "Min Heap / Quickselect"),
  entry(502, "ipo", "IPO", "Hard", "heap", "Sort + Max Heap"),
  entry(373, "find-k-pairs-with-smallest-sums", "Find K Pairs with Smallest Sums", "Medium", "heap", "K-Way Min Heap"),
  entry(295, "find-median-from-data-stream", "Find Median from Data Stream", "Hard", "heap", "Two Heaps"),

  // 20. Bit Manipulation (6)
  entry(67, "add-binary", "Add Binary", "Easy", "bit-manipulation", "Binary Carry"),
  entry(190, "reverse-bits", "Reverse Bits", "Easy", "bit-manipulation", "Bit Shift Loop"),
  entry(191, "number-of-1-bits", "Number of 1 Bits", "Easy", "bit-manipulation", "Brian Kernighan"),
  entry(136, "single-number", "Single Number", "Easy", "bit-manipulation", "XOR Cancellation"),
  entry(137, "single-number-ii", "Single Number II", "Medium", "bit-manipulation", "Bit Count Mod 3"),
  entry(201, "bitwise-and-of-numbers-range", "Bitwise AND of Numbers Range", "Medium", "bit-manipulation", "Common Prefix Shift"),

  // 21. Math (6)
  entry(9, "palindrome-number", "Palindrome Number", "Easy", "math", "Half Reversal"),
  entry(66, "plus-one", "Plus One", "Easy", "math", "Right-to-Left Carry"),
  entry(172, "factorial-trailing-zeroes", "Factorial Trailing Zeroes", "Medium", "math", "Factor of 5 Count"),
  entry(69, "sqrtx", "Sqrt(x)", "Easy", "math", "Binary Search"),
  entry(50, "powx-n", "Pow(x, n)", "Medium", "math", "Binary Exponentiation"),
  entry(149, "max-points-on-a-line", "Max Points on a Line", "Hard", "math", "GCD Slope Map"),

  // 22. 1D Dynamic Programming (5)
  entry(70, "climbing-stairs", "Climbing Stairs", "Easy", "1d-dp", "Fibonacci DP"),
  entry(198, "house-robber", "House Robber", "Medium", "1d-dp", "Take / Skip DP"),
  entry(139, "word-break", "Word Break", "Medium", "1d-dp", "Prefix DP + Set"),
  entry(322, "coin-change", "Coin Change", "Medium", "1d-dp", "Unbounded Knapsack"),
  entry(300, "longest-increasing-subsequence", "Longest Increasing Subsequence", "Medium", "1d-dp", "Patience Sorting / DP"),

  // 23. Multidimensional Dynamic Programming (9)
  entry(120, "triangle", "Triangle", "Medium", "multidimensional-dp", "Bottom-Up Triangle DP"),
  entry(64, "minimum-path-sum", "Minimum Path Sum", "Medium", "multidimensional-dp", "Grid DP"),
  entry(63, "unique-paths-ii", "Unique Paths II", "Medium", "multidimensional-dp", "Obstacle Grid DP"),
  entry(5, "longest-palindromic-substring", "Longest Palindromic Substring", "Medium", "multidimensional-dp", "Expand Around Center"),
  entry(97, "interleaving-string", "Interleaving String", "Medium", "multidimensional-dp", "2D String DP"),
  entry(72, "edit-distance", "Edit Distance", "Medium", "multidimensional-dp", "Levenshtein 2D DP"),
  entry(123, "best-time-to-buy-and-sell-stock-iii", "Best Time to Buy and Sell Stock III", "Hard", "multidimensional-dp", "State Machine DP"),
  entry(188, "best-time-to-buy-and-sell-stock-iv", "Best Time to Buy and Sell Stock IV", "Hard", "multidimensional-dp", "K-Transaction DP"),
  entry(221, "maximal-square", "Maximal Square", "Medium", "multidimensional-dp", "Min Neighbor DP"),
];
