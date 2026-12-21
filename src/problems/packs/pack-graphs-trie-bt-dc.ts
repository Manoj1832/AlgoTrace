import { buildProblem } from "@/engine/simulation/builders";
import type { ProblemDefinition } from "@/engine/types";

export const PACK_GRAPHS_TRIE_BT_DC: ProblemDefinition[] = [
  // Graph General (rest: 130, 133, 399, 207, 210) — #200 handcrafted
  buildProblem({
    id: 130, slug: "surrounded-regions", title: "Surrounded Regions", difficulty: "Medium",
    category: "graph-general", pattern: "Border DFS Escape Marking", visualizer: "matrix",
    time: "O(m × n)", space: "O(m × n)",
    summary: "Capture all 'O' regions completely surrounded by 'X' by flipping them to 'X' in-place.",
    intuition: ["Any 'O' connected to the border cannot be captured.", "Run DFS from border 'O's marking them '#'.", "Flip remaining 'O'→'X' and restore '#'→'O'."],
    whyItWorks: "Thinking inversely from the border avoids checking whether every interior region escapes.",
    mistake: "Trying to decide capture status mid-DFS on an interior cell.",
    edgeCases: ["1×1 board", "All 'O' board"],
    followUpQ: "Can we use BFS instead?", followUpA: "Yes, enqueue all border 'O's to avoid recursion depth limits.",
    javaCode: `class Solution {
    public void solve(char[][] board) {
        int m = board.length, n = board[0].length;
        for (int r = 0; r < m; r++) { dfs(board, r, 0); dfs(board, r, n - 1); }
        for (int c = 0; c < n; c++) { dfs(board, 0, c); dfs(board, m - 1, c); }
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (board[r][c] == 'O') board[r][c] = 'X';
                else if (board[r][c] == '#') board[r][c] = 'O';
            }
        }
    }
    private void dfs(char[][] b, int r, int c) {
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != 'O') return;
        b[r][c] = '#';
        dfs(b, r + 1, c); dfs(b, r - 1, c); dfs(b, r, c + 1); dfs(b, r, c - 1);
    }
}`,
    pythonCode: `class Solution:
    def solve(self, board: list[list[str]]) -> None:
        m, n = len(board), len(board[0])
        def dfs(r: int, c: int) -> None:
            if r < 0 or c < 0 or r >= m or c >= n or board[r][c] != "O":
                return
            board[r][c] = "#"
            dfs(r + 1, c); dfs(r - 1, c); dfs(r, c + 1); dfs(r, c - 1)
        for r in range(m):
            dfs(r, 0); dfs(r, n - 1)
        for c in range(n):
            dfs(0, c); dfs(m - 1, c)
        for r in range(m):
            for c in range(n):
                if board[r][c] == "O": board[r][c] = "X"
                elif board[r][c] == "#": board[r][c] = "O"`,
    sampleInput: { board: [["X", "X", "X", "X"], ["X", "O", "O", "X"], ["X", "X", "O", "X"], ["X", "O", "X", "X"]] },
    sampleLabel: "4×4 board", expectedOutput: [["X", "X", "X", "X"], ["X", "X", "X", "X"], ["X", "X", "X", "X"], ["X", "O", "X", "X"]],
  }),
  buildProblem({
    id: 133, slug: "clone-graph", title: "Clone Graph", difficulty: "Medium",
    category: "graph-general", pattern: "DFS + Clone HashMap", visualizer: "hashmap",
    time: "O(V + E)", space: "O(V)",
    summary: "Return a deep copy of a connected undirected graph.",
    intuition: ["Map every original node to its clone before recursing on neighbors.", "Return existing clone if already visited to break cycles."],
    whyItWorks: "Memoizing clones prevents infinite recursion on cycles and guarantees one copy per node.",
    mistake: "Recursing on neighbors before inserting the newly created clone into the map.",
    edgeCases: ["Null graph → null", "Single node with no neighbors"],
    followUpQ: "Can BFS clone it too?", followUpA: "Yes, use a queue with the same old→new clone map.",
    javaCode: `class Solution {
    private Map<Node, Node> map = new HashMap<>();
    public Node cloneGraph(Node node) {
        if (node == null) return null;
        if (map.containsKey(node)) return map.get(node);
        Node copy = new Node(node.val);
        map.put(node, copy);
        for (Node nei : node.neighbors) copy.neighbors.add(cloneGraph(nei));
        return copy;
    }
}`,
    pythonCode: `class Solution:
    def cloneGraph(self, node: Optional[Node]) -> Optional[Node]:
        if not node:
            return None
        clones: dict[Node, Node] = {}
        def dfs(n: Node) -> Node:
            if n in clones:
                return clones[n]
            copy = Node(n.val)
            clones[n] = copy
            for nei in n.neighbors:
                copy.neighbors.append(dfs(nei))
            return copy
        return dfs(node)`,
    sampleInput: { adj: [[2, 4], [1, 3], [2, 4], [1, 3]] }, sampleLabel: "4-node cycle", expectedOutput: [[2, 4], [1, 3], [2, 4], [1, 3]],
  }),
  buildProblem({
    id: 399, slug: "evaluate-division", title: "Evaluate Division", difficulty: "Medium",
    category: "graph-general", pattern: "Weighted Directed Graph DFS", visualizer: "hashmap",
    time: "O(Q × (V + E))", space: "O(V + E)",
    summary: "Given equation ratios a / b = v, evaluate division queries c / d (or return -1.0 if undefined).",
    intuition: ["Build weighted graph with edges a→b (weight v) and b→a (weight 1/v).", "For each query, DFS/BFS multiplying edge weights along the path."],
    whyItWorks: "Chaining ratios (a/b)*(b/c) telescopes to a/c.",
    mistake: "Forgetting to check if source or target variable even exists in the graph.",
    edgeCases: ["Query a/a where a is unknown → -1.0", "Disconnected components → -1.0"],
    followUpQ: "What faster data structure handles many queries?", followUpA: "Weighted Union-Find (DSU) gives near-O(1) amortized queries.",
    javaCode: `class Solution {
    public double[] calcEquation(List<List<String>> eq, double[] vals, List<List<String>> qs) {
        Map<String, Map<String, Double>> g = new HashMap<>();
        for (int i = 0; i < eq.size(); i++) {
            String a = eq.get(i).get(0), b = eq.get(i).get(1);
            g.computeIfAbsent(a, k -> new HashMap<>()).put(b, vals[i]);
            g.computeIfAbsent(b, k -> new HashMap<>()).put(a, 1.0 / vals[i]);
        }
        double[] res = new double[qs.size()];
        for (int i = 0; i < qs.size(); i++) {
            res[i] = dfs(g, qs.get(i).get(0), qs.get(i).get(1), new HashSet<>(), 1.0);
        }
        return res;
    }
    private double dfs(Map<String, Map<String, Double>> g, String cur, String dst, Set<String> vis, double prod) {
        if (!g.containsKey(cur) || !g.containsKey(dst)) return -1.0;
        if (cur.equals(dst)) return prod;
        vis.add(cur);
        for (var e : g.get(cur).entrySet()) {
            if (!vis.contains(e.getKey())) {
                double ans = dfs(g, e.getKey(), dst, vis, prod * e.getValue());
                if (ans != -1.0) return ans;
            }
        }
        return -1.0;
    }
}`,
    pythonCode: `from collections import defaultdict

class Solution:
    def calcEquation(self, equations: list[list[str]], values: list[float], queries: list[list[str]]) -> list[float]:
        g: dict[str, list[tuple[str, float]]] = defaultdict(list)
        for (a, b), v in zip(equations, values):
            g[a].append((b, v))
            g[b].append((a, 1.0 / v))
        def dfs(cur: str, dst: str, vis: set[str], prod: float) -> float:
            if cur not in g or dst not in g:
                return -1.0
            if cur == dst:
                return prod
            vis.add(cur)
            for nei, w in g[cur]:
                if nei not in vis:
                    ans = dfs(nei, dst, vis, prod * w)
                    if ans != -1.0:
                        return ans
            return -1.0
        return [dfs(a, b, set(), 1.0) for a, b in queries]`,
    sampleInput: { equations: [["a", "b"], ["b", "c"]], values: [2.0, 3.0] }, sampleLabel: "a/b=2, b/c=3, query a/c", expectedOutput: 6.0,
  }),
  buildProblem({
    id: 207, slug: "course-schedule", title: "Course Schedule", difficulty: "Medium",
    category: "graph-general", pattern: "Kahn's Topological Sort", visualizer: "array",
    time: "O(V + E)", space: "O(V + E)",
    summary: "Return true if you can finish all numCourses given prerequisite pairs [course, prereq].",
    intuition: ["Model prerequisites as directed edges prereq → course.", "Enqueue all nodes with indegree 0.", "Pop courses, decrement neighbor indegrees; valid iff all courses processed."],
    whyItWorks: "A directed graph has a topological ordering iff it contains no cycle.",
    mistake: "Adding edges in reverse direction still detects cycles, though Kahn's reads cleanest as prereq → course.",
    edgeCases: ["No prerequisites → true", "Self-loop [0, 0] → false"],
    followUpQ: "How to return an actual valid order?", followUpA: "Record popped nodes in a list and return it (LeetCode 210).",
    javaCode: `class Solution {
    public boolean canFinish(int n, int[][] prereq) {
        List<List<Integer>> g = new ArrayList<>();
        for (int i = 0; i < n; i++) g.add(new ArrayList<>());
        int[] ind = new int[n];
        for (int[] p : prereq) { g.get(p[1]).add(p[0]); ind[p[0]]++; }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++) if (ind[i] == 0) q.offer(i);
        int taken = 0;
        while (!q.isEmpty()) {
            int u = q.poll(); taken++;
            for (int v : g.get(u)) if (--ind[v] == 0) q.offer(v);
        }
        return taken == n;
    }
}`,
    pythonCode: `from collections import deque

class Solution:
    def canFinish(self, numCourses: int, prerequisites: list[list[int]]) -> bool:
        g: list[list[int]] = [[] for _ in range(numCourses)]
        ind = [0] * numCourses
        for a, b in prerequisites:
            g[b].append(a)
            ind[a] += 1
        q = deque(i for i in range(numCourses) if ind[i] == 0)
        taken = 0
        while q:
            u = q.popleft()
            taken += 1
            for v in g[u]:
                ind[v] -= 1
                if ind[v] == 0:
                    q.append(v)
        return taken == numCourses`,
    sampleInput: { numCourses: 2, prerequisites: [[1, 0]] }, sampleLabel: "n=2, [[1,0]]", expectedOutput: true,
  }),
  buildProblem({
    id: 210, slug: "course-schedule-ii", title: "Course Schedule II", difficulty: "Medium",
    category: "graph-general", pattern: "Kahn's BFS Ordering", visualizer: "array",
    time: "O(V + E)", space: "O(V + E)",
    summary: "Return a valid ordering of courses to finish all courses, or an empty array if a cycle prevents it.",
    intuition: ["Use Kahn's algorithm with indegree array and queue.", "Append each popped node to order[].", "Return order if its length equals numCourses."],
    whyItWorks: "Every course is emitted only after all its prerequisites have been emitted.",
    mistake: "Returning a partial order when a cycle leaves some courses unprocessed.",
    edgeCases: ["Cycle → []", "Zero prerequisites → [0, 1, ..., n-1]"],
    followUpQ: "Can DFS solve this?", followUpA: "Yes, use 3-color cycle detection and reverse postorder.",
    javaCode: `class Solution {
    public int[] findOrder(int n, int[][] prereq) {
        List<List<Integer>> g = new ArrayList<>();
        for (int i = 0; i < n; i++) g.add(new ArrayList<>());
        int[] ind = new int[n];
        for (int[] p : prereq) { g.get(p[1]).add(p[0]); ind[p[0]]++; }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < n; i++) if (ind[i] == 0) q.offer(i);
        int[] order = new int[n];
        int idx = 0;
        while (!q.isEmpty()) {
            int u = q.poll(); order[idx++] = u;
            for (int v : g.get(u)) if (--ind[v] == 0) q.offer(v);
        }
        return idx == n ? order : new int[0];
    }
}`,
    pythonCode: `from collections import deque

class Solution:
    def findOrder(self, numCourses: int, prerequisites: list[list[int]]) -> list[int]:
        g: list[list[int]] = [[] for _ in range(numCourses)]
        ind = [0] * numCourses
        for a, b in prerequisites:
            g[b].append(a)
            ind[a] += 1
        q = deque(i for i in range(numCourses) if ind[i] == 0)
        order: list[int] = []
        while q:
            u = q.popleft()
            order.append(u)
            for v in g[u]:
                ind[v] -= 1
                if ind[v] == 0:
                    q.append(v)
        return order if len(order) == numCourses else []`,
    sampleInput: { numCourses: 4, prerequisites: [[1, 0], [2, 0], [3, 1], [3, 2]] }, sampleLabel: "n=4, diamond DAG", expectedOutput: [0, 1, 2, 3],
  }),

  // Graph BFS (3: 909, 433, 127)
  buildProblem({
    id: 909, slug: "snakes-and-ladders", title: "Snakes and Ladders", difficulty: "Medium",
    category: "graph-bfs", pattern: "Shortest Path BFS", visualizer: "matrix",
    time: "O(n²)", space: "O(n²)",
    summary: "Find the fewest die rolls (1..6) needed to reach square n² on a Boustrophedon board with snakes and ladders.",
    intuition: ["Model squares 1..n² as unweighted graph nodes.", "BFS finds the minimum rolls automatically.", "Map square s to (r, c) handling alternating row directions."],
    whyItWorks: "Unweighted shortest path is guaranteed optimal by BFS.",
    mistake: "Getting even/odd row reversal wrong when converting square number to (r, c).",
    edgeCases: ["Snake/ladder destination chains only once per turn"],
    followUpQ: "Why mark squares visited on enqueue?", followUpA: "Prevents duplicate queue entries and guarantees O(n²) work.",
    javaCode: `class Solution {
    public int snakesAndLadders(int[][] board) {
        int n = board.length, target = n * n;
        boolean[] vis = new boolean[target + 1];
        Queue<int[]> q = new ArrayDeque<>();
        q.offer(new int[]{1, 0});
        vis[1] = true;
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int s = cur[0], moves = cur[1];
            if (s == target) return moves;
            for (int d = 1; d <= 6 && s + d <= target; d++) {
                int nxt = s + d;
                int row = n - 1 - (nxt - 1) / n;
                int col = ((nxt - 1) / n) % 2 == 0 ? (nxt - 1) % n : n - 1 - (nxt - 1) % n;
                if (board[row][col] != -1) nxt = board[row][col];
                if (!vis[nxt]) { vis[nxt] = true; q.offer(new int[]{nxt, moves + 1}); }
            }
        }
        return -1;
    }
}`,
    pythonCode: `from collections import deque

class Solution:
    def snakesAndLadders(self, board: list[list[int]]) -> int:
        n = len(board)
        target = n * n
        def pos(s: int) -> tuple[int, int]:
            q, r = divmod(s - 1, n)
            row = n - 1 - q
            col = r if q % 2 == 0 else n - 1 - r
            return row, col
        vis = {1}
        q = deque([(1, 0)])
        while q:
            s, moves = q.popleft()
            if s == target:
                return moves
            for d in range(1, 7):
                nxt = s + d
                if nxt > target:
                    break
                r, c = pos(nxt)
                if board[r][c] != -1:
                    nxt = board[r][c]
                if nxt not in vis:
                    vis.add(nxt)
                    q.append((nxt, moves + 1))
        return -1`,
    sampleInput: { board: [[-1, -1, -1], [-1, 9, -1], [-1, -1, -1]] }, sampleLabel: "3×3 board", expectedOutput: 1,
  }),
  buildProblem({
    id: 433, slug: "minimum-genetic-mutation", title: "Minimum Genetic Mutation", difficulty: "Medium",
    category: "graph-bfs", pattern: "State-Space BFS", visualizer: "array",
    time: "O(B × L × 4)", space: "O(B)",
    summary: "Find minimum single-character mutations from startGene to endGene using only valid genes in bank.",
    intuition: ["BFS from startGene with distance 0.", "At each step, try mutating each of 8 positions to A/C/G/T.", "Enqueue unvisited mutations present in bankSet."],
    whyItWorks: "Every edge costs 1 mutation, so BFS hits endGene in the minimum number of steps.",
    mistake: "Forgetting to check if endGene is in bank.",
    edgeCases: ["endGene missing from bank → -1"],
    followUpQ: "How does this compare to Word Ladder?", followUpA: "Same BFS template with alphabet {A,C,G,T} instead of a–z.",
    javaCode: `class Solution {
    public int minMutation(String start, String end, String[] bank) {
        Set<String> set = new HashSet<>(Arrays.asList(bank));
        if (!set.contains(end)) return -1;
        char[] chars = {'A', 'C', 'G', 'T'};
        Queue<String> q = new ArrayDeque<>();
        q.offer(start);
        int steps = 0;
        while (!q.isEmpty()) {
            for (int sz = q.size(); sz > 0; sz--) {
                String cur = q.poll();
                if (cur.equals(end)) return steps;
                char[] arr = cur.toCharArray();
                for (int i = 0; i < arr.length; i++) {
                    char orig = arr[i];
                    for (char c : chars) {
                        arr[i] = c;
                        String nxt = new String(arr);
                        if (set.remove(nxt)) q.offer(nxt);
                    }
                    arr[i] = orig;
                }
            }
            steps++;
        }
        return -1;
    }
}`,
    pythonCode: `from collections import deque

class Solution:
    def minMutation(self, startGene: str, endGene: str, bank: list[str]) -> int:
        valid = set(bank)
        if endGene not in valid:
            return -1
        q = deque([(startGene, 0)])
        while q:
            cur, steps = q.popleft()
            if cur == endGene:
                return steps
            for i in range(len(cur)):
                for ch in "ACGT":
                    nxt = cur[:i] + ch + cur[i + 1 :]
                    if nxt in valid:
                        valid.remove(nxt)
                        q.append((nxt, steps + 1))
        return -1`,
    sampleInput: { start: "AACCGGTT", end: "AACCGGTA", bank: ["AACCGGTA"] }, sampleLabel: "1 mutation", expectedOutput: 1,
  }),
  buildProblem({
    id: 127, slug: "word-ladder", title: "Word Ladder", difficulty: "Hard",
    category: "graph-bfs", pattern: "Shortest Path BFS", visualizer: "array",
    time: "O(N × L × 26)", space: "O(N × L)",
    summary: "Find the length of the shortest transformation sequence from beginWord to endWord changing 1 letter per step.",
    intuition: ["Convert wordList into a HashSet for O(1) lookup.", "Run BFS replacing each position with 'a'..'z'.", "Remove visited words from the set upon enqueueing."],
    whyItWorks: "BFS guarantees the first time endWord is reached is the shortest possible sequence.",
    mistake: "Returning step count off by 1 (question counts words in sequence, starting at 1).",
    edgeCases: ["endWord not in wordList → 0"],
    followUpQ: "How to speed up large dictionaries?", followUpA: "Use bidirectional BFS expanding from both beginWord and endWord.",
    javaCode: `class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        Set<String> dict = new HashSet<>(wordList);
        if (!dict.contains(endWord)) return 0;
        Queue<String> q = new ArrayDeque<>();
        q.offer(beginWord);
        int len = 1;
        while (!q.isEmpty()) {
            for (int sz = q.size(); sz > 0; sz--) {
                String cur = q.poll();
                if (cur.equals(endWord)) return len;
                char[] arr = cur.toCharArray();
                for (int i = 0; i < arr.length; i++) {
                    char orig = arr[i];
                    for (char c = 'a'; c <= 'z'; c++) {
                        arr[i] = c;
                        String nxt = new String(arr);
                        if (dict.remove(nxt)) q.offer(nxt);
                    }
                    arr[i] = orig;
                }
            }
            len++;
        }
        return 0;
    }
}`,
    pythonCode: `from collections import deque

class Solution:
    def ladderLength(self, beginWord: str, endWord: str, wordList: list[str]) -> int:
        words = set(wordList)
        if endWord not in words:
            return 0
        q = deque([(beginWord, 1)])
        while q:
            cur, length = q.popleft()
            if cur == endWord:
                return length
            for i in range(len(cur)):
                for ch in "abcdefghijklmnopqrstuvwxyz":
                    nxt = cur[:i] + ch + cur[i + 1 :]
                    if nxt in words:
                        words.remove(nxt)
                        q.append((nxt, length + 1))
        return 0`,
    sampleInput: { beginWord: "hit", endWord: "cog", wordList: ["hot", "dot", "dog", "lot", "log", "cog"] }, sampleLabel: 'hit → cog', expectedOutput: 5,
  }),

  // Trie (3: 208, 211, 212)
  buildProblem({
    id: 208, slug: "implement-trie-prefix-tree", title: "Implement Trie (Prefix Tree)", difficulty: "Medium",
    category: "trie", pattern: "Prefix Tree", visualizer: "hashmap",
    time: "O(L) per op", space: "O(total chars)",
    summary: "Implement a Trie with insert, search, and startsWith operations in O(word length) time.",
    intuition: ["Each node holds children[26] and an isEnd boolean.", "insert creates missing child nodes and marks isEnd = true.", "search checks isEnd; startsWith only checks path existence."],
    whyItWorks: "Shared prefixes collapse into shared paths for O(L) lookup independent of dictionary size.",
    mistake: "Returning true in search() without checking node.isEnd.",
    edgeCases: ["Prefix of inserted word is not a full word"],
    followUpQ: "When is a HashSet better than a Trie?", followUpA: "When you only need exact word lookup and never prefix queries.",
    javaCode: `class Trie {
    static class Node { Node[] ch = new Node[26]; boolean end; }
    private final Node root = new Node();
    public void insert(String word) {
        Node cur = root;
        for (char c : word.toCharArray()) {
            int i = c - 'a';
            if (cur.ch[i] == null) cur.ch[i] = new Node();
            cur = cur.ch[i];
        }
        cur.end = true;
    }
    public boolean search(String word) {
        Node n = walk(word);
        return n != null && n.end;
    }
    public boolean startsWith(String prefix) { return walk(prefix) != null; }
    private Node walk(String s) {
        Node cur = root;
        for (char c : s.toCharArray()) {
            cur = cur.ch[c - 'a'];
            if (cur == null) return null;
        }
        return cur;
    }
}`,
    pythonCode: `class TrieNode:
    def __init__(self) -> None:
        self.ch: dict[str, TrieNode] = {}
        self.end = False

class Trie:
    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        cur = self.root
        for c in word:
            cur = cur.ch.setdefault(c, TrieNode())
        cur.end = True

    def _walk(self, s: str) -> TrieNode | None:
        cur = self.root
        for c in s:
            if c not in cur.ch:
                return None
            cur = cur.ch[c]
        return cur

    def search(self, word: str) -> bool:
        n = self._walk(word)
        return n is not None and n.end

    def startsWith(self, prefix: str) -> bool:
        return self._walk(prefix) is not None`,
    sampleInput: { words: ["apple", "app"] }, sampleLabel: 'insert "apple", search "app"', expectedOutput: false,
  }),
  buildProblem({
    id: 211, slug: "design-add-and-search-words-data-structure", title: "Design Add and Search Words Data Structure",
    difficulty: "Medium", category: "trie", pattern: "Trie + Wildcard DFS", visualizer: "hashmap",
    time: "O(L) / O(26^d)", space: "O(total chars)",
    summary: "Support addWord and search where '.' in search matches any single lowercase letter.",
    intuition: ["Store words in a standard Trie.", "For literal chars walk directly; for '.' branch into all non-null children with DFS."],
    whyItWorks: "Wildcard DFS explores only branches that actually exist in the dictionary.",
    mistake: "Not returning true immediately when any wildcard child matches.",
    edgeCases: ["All dots '...' matching length-3 words"],
    followUpQ: "What is worst-case search complexity?", followUpA: "O(26^d * L) when query has d wildcard dots.",
    javaCode: `class WordDictionary {
    static class Node { Node[] ch = new Node[26]; boolean end; }
    private final Node root = new Node();
    public void addWord(String word) {
        Node cur = root;
        for (char c : word.toCharArray()) {
            int i = c - 'a';
            if (cur.ch[i] == null) cur.ch[i] = new Node();
            cur = cur.ch[i];
        }
        cur.end = true;
    }
    public boolean search(String word) { return dfs(word, 0, root); }
    private boolean dfs(String w, int i, Node node) {
        if (node == null) return false;
        if (i == w.length()) return node.end;
        char c = w.charAt(i);
        if (c == '.') {
            for (Node child : node.ch) if (dfs(w, i + 1, child)) return true;
            return false;
        }
        return dfs(w, i + 1, node.ch[c - 'a']);
    }
}`,
    pythonCode: `class WordDictionary:
    def __init__(self) -> None:
        self.root: dict = {}

    def addWord(self, word: str) -> None:
        cur = self.root
        for c in word:
            cur = cur.setdefault(c, {})
        cur["$"] = True

    def search(self, word: str) -> bool:
        def dfs(i: int, node: dict) -> bool:
            if i == len(word):
                return "$" in node
            c = word[i]
            if c == ".":
                return any(dfs(i + 1, child) for k, child in node.items() if k != "$")
            return c in node and dfs(i + 1, node[c])
        return dfs(0, self.root)`,
    sampleInput: { words: ["bad", "dad", "mad"], query: ".ad" }, sampleLabel: 'query=".ad"', expectedOutput: true,
  }),
  buildProblem({
    id: 212, slug: "word-search-ii", title: "Word Search II", difficulty: "Hard",
    category: "trie", pattern: "Trie + Grid Backtracking", visualizer: "matrix",
    time: "O(m × n × 4^L)", space: "O(total word chars)",
    summary: "Return all dictionary words that can be formed by sequentially adjacent cells in a character board.",
    intuition: ["Insert all target words into a Trie.", "Run DFS from every cell guided by Trie nodes.", "Prune immediately when no Trie child matches; clear word once found to avoid duplicates."],
    whyItWorks: "Checking all words simultaneously via a Trie shares prefix traversal and prunes dead branches immediately.",
    mistake: "Running separate Word Search I DFS for every single word times out.",
    edgeCases: ["Duplicate found paths", "Word is prefix of another word"],
    followUpQ: "How to prune even faster?", followUpA: "Delete leaf Trie nodes after matching their word.",
    javaCode: `class Solution {
    static class Node { Node[] ch = new Node[26]; String word; }
    public List<String> findWords(char[][] board, String[] words) {
        Node root = new Node();
        for (String w : words) {
            Node cur = root;
            for (char c : w.toCharArray()) {
                int i = c - 'a';
                if (cur.ch[i] == null) cur.ch[i] = new Node();
                cur = cur.ch[i];
            }
            cur.word = w;
        }
        List<String> res = new ArrayList<>();
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++) dfs(board, r, c, root, res);
        return res;
    }
    private void dfs(char[][] b, int r, int c, Node node, List<String> res) {
        char ch = b[r][c];
        if (ch == '#' || node.ch[ch - 'a'] == null) return;
        node = node.ch[ch - 'a'];
        if (node.word != null) { res.add(node.word); node.word = null; }
        b[r][c] = '#';
        if (r > 0) dfs(b, r - 1, c, node, res);
        if (c > 0) dfs(b, r, c - 1, node, res);
        if (r + 1 < b.length) dfs(b, r + 1, c, node, res);
        if (c + 1 < b[0].length) dfs(b, r, c + 1, node, res);
        b[r][c] = ch;
    }
}`,
    pythonCode: `class Solution:
    def findWords(self, board: list[list[str]], words: list[str]) -> list[str]:
        trie: dict = {}
        for w in words:
            cur = trie
            for c in w:
                cur = cur.setdefault(c, {})
            cur["$"] = w
        m, n = len(board), len(board[0])
        res: list[str] = []
        def dfs(r: int, c: int, node: dict) -> None:
            ch = board[r][c]
            if ch not in node:
                return
            nxt = node[ch]
            if "$" in nxt:
                res.append(nxt.pop("$"))
            board[r][c] = "#"
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < m and 0 <= nc < n and board[nr][nc] != "#":
                    dfs(nr, nc, nxt)
            board[r][c] = ch
        for r in range(m):
            for c in range(n):
                dfs(r, c, trie)
        return res`,
    sampleInput: { board: [["o", "a", "a", "n"], ["e", "t", "a", "e"]], words: ["oath", "eat"] }, sampleLabel: '2×4 board, ["oath","eat"]', expectedOutput: ["eat"],
  }),

  // Backtracking (rest: 17, 77, 46, 39, 52, 79) — #22 handcrafted
  buildProblem({
    id: 17, slug: "letter-combinations-of-a-phone-number", title: "Letter Combinations of a Phone Number",
    difficulty: "Medium", category: "backtracking", pattern: "Choice Tree DFS", visualizer: "backtracking",
    time: "O(4^n × n)", space: "O(n)",
    summary: "Return all possible letter combinations that the digit string (2–9) can represent on a phone keypad.",
    intuition: ["Map each digit to its letters.", "At depth i, loop over letters for digits[i], append, recurse, and undo."],
    whyItWorks: "DFS explores the exact Cartesian product of digit letter sets.",
    mistake: "Forgetting to return empty list when digits is empty.",
    edgeCases: ["Empty string → []", "Single digit '2' → ['a','b','c']"],
    followUpQ: "Could this be done iteratively?", followUpA: "Yes, BFS/queue expanding each partial string by the next digit's letters.",
    javaCode: `class Solution {
    private static final String[] MAP = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
    public List<String> letterCombinations(String digits) {
        List<String> res = new ArrayList<>();
        if (digits.isEmpty()) return res;
        bt(digits, 0, new StringBuilder(), res);
        return res;
    }
    private void bt(String d, int i, StringBuilder cur, List<String> res) {
        if (i == d.length()) { res.add(cur.toString()); return; }
        for (char c : MAP[d.charAt(i) - '0'].toCharArray()) {
            cur.append(c);
            bt(d, i + 1, cur, res);
            cur.deleteCharAt(cur.length() - 1);
        }
    }
}`,
    pythonCode: `class Solution:
    def letterCombinations(self, digits: str) -> list[str]:
        if not digits:
            return []
        mp = {"2":"abc","3":"def","4":"ghi","5":"jkl","6":"mno","7":"pqrs","8":"tuv","9":"wxyz"}
        res: list[str] = []
        def bt(i: int, cur: str) -> None:
            if i == len(digits):
                res.append(cur)
                return
            for c in mp[digits[i]]:
                bt(i + 1, cur + c)
        bt(0, "")
        return res`,
    sampleInput: { digits: "23" }, sampleLabel: 'digits = "23"', expectedOutput: ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"],
  }),
  buildProblem({
    id: 77, slug: "combinations", title: "Combinations", difficulty: "Medium",
    category: "backtracking", pattern: "Start-Index Pruning", visualizer: "backtracking",
    time: "O(C(n, k) × k)", space: "O(k)",
    summary: "Return all possible combinations of k numbers chosen from the range [1, n].",
    intuition: ["Choose next number from [start .. n - need + 1].", "Recurse with start = i + 1 to avoid duplicate sets."],
    whyItWorks: "Upper-bound pruning skips branches without enough remaining numbers to reach k.",
    mistake: "Starting inner loop at 1 produces permutations instead of combinations.",
    edgeCases: ["k == n → [[1..n]]", "k == 1 → [[1],[2],...,[n]]"],
    followUpQ: "How much does the upper-bound prune help?", followUpA: "Eliminates all dead subtrees that cannot possibly collect k elements.",
    javaCode: `class Solution {
    public List<List<Integer>> combine(int n, int k) {
        List<List<Integer>> res = new ArrayList<>();
        bt(1, n, k, new ArrayList<>(), res);
        return res;
    }
    private void bt(int start, int n, int k, List<Integer> cur, List<List<Integer>> res) {
        if (cur.size() == k) { res.add(new ArrayList<>(cur)); return; }
        int need = k - cur.size();
        for (int i = start; i <= n - need + 1; i++) {
            cur.add(i);
            bt(i + 1, n, k, cur, res);
            cur.remove(cur.size() - 1);
        }
    }
}`,
    pythonCode: `class Solution:
    def combine(self, n: int, k: int) -> list[list[int]]:
        res: list[list[int]] = []
        def bt(start: int, cur: list[int]) -> None:
            if len(cur) == k:
                res.append(cur[:])
                return
            need = k - len(cur)
            for i in range(start, n - need + 2):
                cur.append(i)
                bt(i + 1, cur)
                cur.pop()
        bt(1, [])
        return res`,
    sampleInput: { n: 4, k: 2 }, sampleLabel: "n=4, k=2", expectedOutput: [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]],
  }),
  buildProblem({
    id: 46, slug: "permutations", title: "Permutations", difficulty: "Medium",
    category: "backtracking", pattern: "Used-Array Backtracking", visualizer: "backtracking",
    time: "O(n × n!)", space: "O(n)",
    summary: "Return all possible permutations of an array of distinct integers.",
    intuition: ["Track which indices are currently used.", "Pick any unused element, recurse, then mark unused on return."],
    whyItWorks: "Explores every ordering exactly once with clean undo semantics.",
    mistake: "Adding the mutable list reference instead of copying it (new ArrayList<>(cur)).",
    edgeCases: ["Single element → [[x]]"],
    followUpQ: "How to handle duplicate numbers?", followUpA: "Sort first and skip duplicates when !used[i - 1] (LeetCode 47).",
    javaCode: `class Solution {
    public List<List<Integer>> permute(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        bt(nums, new boolean[nums.length], new ArrayList<>(), res);
        return res;
    }
    private void bt(int[] nums, boolean[] used, List<Integer> cur, List<List<Integer>> res) {
        if (cur.size() == nums.length) { res.add(new ArrayList<>(cur)); return; }
        for (int i = 0; i < nums.length; i++) {
            if (used[i]) continue;
            used[i] = true; cur.add(nums[i]);
            bt(nums, used, cur, res);
            cur.remove(cur.size() - 1); used[i] = false;
        }
    }
}`,
    pythonCode: `class Solution:
    def permute(self, nums: list[int]) -> list[list[int]]:
        res: list[list[int]] = []
        used = [False] * len(nums)
        def bt(cur: list[int]) -> None:
            if len(cur) == len(nums):
                res.append(cur[:])
                return
            for i, x in enumerate(nums):
                if used[i]:
                    continue
                used[i] = True
                cur.append(x)
                bt(cur)
                cur.pop()
                used[i] = False
        bt([])
        return res`,
    sampleInput: { nums: [1, 2, 3] }, sampleLabel: "[1,2,3]", expectedOutput: [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]],
  }),
  buildProblem({
    id: 39, slug: "combination-sum", title: "Combination Sum", difficulty: "Medium",
    category: "backtracking", pattern: "Reuse-Allowed Backtracking", visualizer: "backtracking",
    time: "O(N^(T/M))", space: "O(T/M)",
    summary: "Return all unique combinations of candidates summing to target where each number may be reused unlimited times.",
    intuition: ["Sort candidates so you can break when candidate > remaining.", "Recurse with the same index i (allowing reuse) and start = i (avoiding duplicates)."],
    whyItWorks: "Non-decreasing index order ensures every multiset combination appears once.",
    mistake: "Passing i + 1 prevents reusing the same element.",
    edgeCases: ["No combination exists → []"],
    followUpQ: "What if each candidate can only be used once?", followUpA: "Recurse with i + 1 and skip duplicate values at the same depth (LeetCode 40).",
    javaCode: `class Solution {
    public List<List<Integer>> combinationSum(int[] candidates, int target) {
        Arrays.sort(candidates);
        List<List<Integer>> res = new ArrayList<>();
        bt(candidates, 0, target, new ArrayList<>(), res);
        return res;
    }
    private void bt(int[] c, int start, int rem, List<Integer> cur, List<List<Integer>> res) {
        if (rem == 0) { res.add(new ArrayList<>(cur)); return; }
        for (int i = start; i < c.length && c[i] <= rem; i++) {
            cur.add(c[i]);
            bt(c, i, rem - c[i], cur, res);
            cur.remove(cur.size() - 1);
        }
    }
}`,
    pythonCode: `class Solution:
    def combinationSum(self, candidates: list[int], target: int) -> list[list[int]]:
        candidates.sort()
        res: list[list[int]] = []
        def bt(start: int, rem: int, cur: list[int]) -> None:
            if rem == 0:
                res.append(cur[:])
                return
            for i in range(start, len(candidates)):
                if candidates[i] > rem:
                    break
                cur.append(candidates[i])
                bt(i, rem - candidates[i], cur)
                cur.pop()
        bt(0, target, [])
        return res`,
    sampleInput: { candidates: [2, 3, 6, 7], target: 7 }, sampleLabel: "[2,3,6,7], target=7", expectedOutput: [[2, 2, 3], [7]],
  }),
  buildProblem({
    id: 52, slug: "n-queens-ii", title: "N-Queens II", difficulty: "Hard",
    category: "backtracking", pattern: "Diagonal-Set Backtracking", visualizer: "matrix",
    time: "O(n!)", space: "O(n)",
    summary: "Return the total number of distinct solutions to the n-queens puzzle on an n × n board.",
    intuition: ["Place one queen per row.", "Track occupied columns, main diagonals (r - c), and anti-diagonals (r + c) in sets."],
    whyItWorks: "Checking three O(1) sets detects every attack line immediately without scanning the board.",
    mistake: "Forgetting to remove column/diagonals when backtracking.",
    edgeCases: ["n = 1 → 1", "n = 2 or 3 → 0"],
    followUpQ: "How to make conflict checks even faster?", followUpA: "Replace the three sets with integer bitmasks.",
    javaCode: `class Solution {
    private int count = 0;
    public int totalNQueens(int n) {
        bt(0, n, 0, 0, 0);
        return count;
    }
    private void bt(int r, int n, int cols, int d1, int d2) {
        if (r == n) { count++; return; }
        for (int c = 0; c < n; c++) {
            int cb = 1 << c, b1 = 1 << (r - c + n), b2 = 1 << (r + c);
            if (((cols | d1 | d2) & (cb | b1 | b2)) != 0) continue;
            bt(r + 1, n, cols | cb, d1 | b1, d2 | b2);
        }
    }
}`,
    pythonCode: `class Solution:
    def totalNQueens(self, n: int) -> int:
        cols: set[int] = set()
        d1: set[int] = set()
        d2: set[int] = set()
        def bt(r: int) -> int:
            if r == n:
                return 1
            total = 0
            for c in range(n):
                if c in cols or (r - c) in d1 or (r + c) in d2:
                    continue
                cols.add(c); d1.add(r - c); d2.add(r + c)
                total += bt(r + 1)
                cols.remove(c); d1.remove(r - c); d2.remove(r + c)
            return total
        return bt(0)`,
    sampleInput: { n: 4 }, sampleLabel: "n = 4", expectedOutput: 2,
  }),
  buildProblem({
    id: 79, slug: "word-search", title: "Word Search", difficulty: "Medium",
    category: "backtracking", pattern: "Grid DFS Backtracking", visualizer: "matrix",
    time: "O(m × n × 3^L)", space: "O(L)",
    summary: "Return true if word exists in an m × n character grid by moving horizontally or vertically without reusing cells.",
    intuition: ["Start DFS from any cell matching word[0].", "Temporarily mark visited cell '#', explore 4 neighbors, then restore original char."],
    whyItWorks: "In-place marking avoids allocating a separate visited matrix.",
    mistake: "Forgetting to restore board[r][c] when a branch fails.",
    edgeCases: ["Single-cell board matching single-char word"],
    followUpQ: "How to optimize multiple word searches?", followUpA: "Build a Trie over all words (LeetCode 212).",
    javaCode: `class Solution {
    public boolean exist(char[][] board, String word) {
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++)
                if (dfs(board, word, r, c, 0)) return true;
        return false;
    }
    private boolean dfs(char[][] b, String w, int r, int c, int i) {
        if (i == w.length()) return true;
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != w.charAt(i)) return false;
        char tmp = b[r][c];
        b[r][c] = '#';
        boolean ok = dfs(b, w, r + 1, c, i + 1) || dfs(b, w, r - 1, c, i + 1)
                  || dfs(b, w, r, c + 1, i + 1) || dfs(b, w, r, c - 1, i + 1);
        b[r][c] = tmp;
        return ok;
    }
}`,
    pythonCode: `class Solution:
    def exist(self, board: list[list[str]], word: str) -> bool:
        m, n = len(board), len(board[0])
        def dfs(r: int, c: int, i: int) -> bool:
            if i == len(word):
                return True
            if r < 0 or c < 0 or r >= m or c >= n or board[r][c] != word[i]:
                return False
            tmp = board[r][c]
            board[r][c] = "#"
            ok = (dfs(r + 1, c, i + 1) or dfs(r - 1, c, i + 1) or
                  dfs(r, c + 1, i + 1) or dfs(r, c - 1, i + 1))
            board[r][c] = tmp
            return ok
        return any(dfs(r, c, 0) for r in range(m) for c in range(n))`,
    sampleInput: { board: [["A", "B", "C", "E"], ["S", "F", "C", "S"], ["A", "D", "E", "E"]], word: "ABCCED" }, sampleLabel: 'word = "ABCCED"', expectedOutput: true,
  }),

  // Divide and Conquer (4: 108, 148, 427, 23)
  buildProblem({
    id: 108, slug: "convert-sorted-array-to-binary-search-tree", title: "Convert Sorted Array to Binary Search Tree",
    difficulty: "Easy", category: "divide-and-conquer", pattern: "Midpoint BST Split", visualizer: "tree",
    time: "O(n)", space: "O(log n)",
    summary: "Convert a strictly ascending integer array into a height-balanced Binary Search Tree.",
    intuition: ["Pick the middle element as root so left and right halves differ in size by at most 1.", "Recursively build left and right subtrees."],
    whyItWorks: "Always splitting at the midpoint guarantees O(log n) height balance.",
    mistake: "Not returning null when l > r.",
    edgeCases: ["Single element", "Even vs odd length"],
    followUpQ: "How to convert a sorted linked list to a balanced BST?", followUpA: "Use slow/fast pointers to find middle or simulate inorder traversal in O(n) (LeetCode 109).",
    javaCode: `class Solution {
    public TreeNode sortedArrayToBST(int[] nums) {
        return build(nums, 0, nums.length - 1);
    }
    private TreeNode build(int[] nums, int l, int r) {
        if (l > r) return null;
        int mid = l + (r - l) / 2;
        TreeNode root = new TreeNode(nums[mid]);
        root.left = build(nums, l, mid - 1);
        root.right = build(nums, mid + 1, r);
        return root;
    }
}`,
    pythonCode: `class Solution:
    def sortedArrayToBST(self, nums: list[int]) -> Optional[TreeNode]:
        def build(l: int, r: int) -> Optional[TreeNode]:
            if l > r:
                return None
            mid = (l + r) // 2
            return TreeNode(nums[mid], build(l, mid - 1), build(mid + 1, r))
        return build(0, len(nums) - 1)`,
    sampleInput: { nums: [-10, -3, 0, 5, 9] }, sampleLabel: "[-10,-3,0,5,9]", expectedOutput: [0, -10, 5, null, -3, null, 9],
  }),
  buildProblem({
    id: 148, slug: "sort-list", title: "Sort List", difficulty: "Medium",
    category: "divide-and-conquer", pattern: "Linked List Merge Sort", visualizer: "linked-list",
    time: "O(n log n)", space: "O(log n)",
    summary: "Sort a singly linked list in O(n log n) time using merge sort.",
    intuition: ["Split the list in half using slow/fast pointers (fast starts at head.next).", "Recursively sort both halves.", "Merge the two sorted halves."],
    whyItWorks: "Merge sort fits linked lists naturally because splitting and merging require no random access.",
    mistake: "Starting fast at head instead of head.next causes infinite recursion on 2-node lists.",
    edgeCases: ["Empty or single-node list"],
    followUpQ: "How to achieve true O(1) extra space?", followUpA: "Use bottom-up iterative merge sort with chunk sizes 1, 2, 4, 8, ...",
    javaCode: `class Solution {
    public ListNode sortList(ListNode head) {
        if (head == null || head.next == null) return head;
        ListNode slow = head, fast = head.next;
        while (fast != null && fast.next != null) { slow = slow.next; fast = fast.next.next; }
        ListNode right = sortList(slow.next);
        slow.next = null;
        ListNode left = sortList(head);
        return merge(left, right);
    }
    private ListNode merge(ListNode a, ListNode b) {
        ListNode dummy = new ListNode(0), t = dummy;
        while (a != null && b != null) {
            if (a.val <= b.val) { t.next = a; a = a.next; }
            else { t.next = b; b = b.next; }
            t = t.next;
        }
        t.next = (a != null) ? a : b;
        return dummy.next;
    }
}`,
    pythonCode: `class Solution:
    def sortList(self, head: Optional[ListNode]) -> Optional[ListNode]:
        if not head or not head.next:
            return head
        slow, fast = head, head.next
        while fast and fast.next:
            slow, fast = slow.next, fast.next.next
        mid = slow.next
        slow.next = None
        left, right = self.sortList(head), self.sortList(mid)
        dummy = tail = ListNode(0)
        while left and right:
            if left.val <= right.val:
                tail.next, left = left, left.next
            else:
                tail.next, right = right, right.next
            tail = tail.next
        tail.next = left or right
        return dummy.next`,
    sampleInput: { head: [4, 2, 1, 3] }, sampleLabel: "[4,2,1,3]", expectedOutput: [1, 2, 3, 4],
  }),
  buildProblem({
    id: 427, slug: "construct-quad-tree", title: "Construct Quad Tree", difficulty: "Medium",
    category: "divide-and-conquer", pattern: "2D Quadrant Recursion", visualizer: "matrix",
    time: "O(n² log n)", space: "O(log n)",
    summary: "Compress an n × n binary grid into a Quad Tree where uniform regions become leaf nodes.",
    intuition: ["Check if all cells in current square match.", "If uniform, return a leaf Node.", "Otherwise split into 4 equal quadrants and recurse."],
    whyItWorks: "Recursive quadrant subdivision directly mirrors the Quad Tree definition.",
    mistake: "Incorrect midpoint offsets when splitting sub-squares.",
    edgeCases: ["1×1 grid → single leaf node", "All 1s or all 0s grid"],
    followUpQ: "Can we reduce time to O(n²)?", followUpA: "Yes, build bottom-up checking whether all 4 child quadrants are leaves with identical values.",
    javaCode: `class Solution {
    public Node construct(int[][] grid) {
        return build(grid, 0, 0, grid.length);
    }
    private Node build(int[][] g, int r, int c, int sz) {
        boolean same = true;
        int val = g[r][c];
        for (int i = r; i < r + sz && same; i++)
            for (int j = c; j < c + sz; j++)
                if (g[i][j] != val) { same = false; break; }
        if (same) return new Node(val == 1, true);
        int h = sz / 2;
        return new Node(true, false,
            build(g, r, c, h), build(g, r, c + h, h),
            build(g, r + h, c, h), build(g, r + h, c + h, h));
    }
}`,
    pythonCode: `class Solution:
    def construct(self, grid: list[list[int]]) -> Node:
        def build(r: int, c: int, sz: int) -> Node:
            val = grid[r][c]
            if all(grid[i][j] == val for i in range(r, r + sz) for j in range(c, c + sz)):
                return Node(val == 1, True, None, None, None, None)
            h = sz // 2
            return Node(True, False,
                        build(r, c, h), build(r, c + h, h),
                        build(r + h, c, h), build(r + h, c + h, h))
        return build(0, 0, len(grid))`,
    sampleInput: { grid: [[0, 1], [1, 0]] }, sampleLabel: "2×2 checkerboard", expectedOutput: [[0, 1], [1, 0], [1, 1], [1, 1], [1, 0]],
  }),
  buildProblem({
    id: 23, slug: "merge-k-sorted-lists", title: "Merge k Sorted Lists", difficulty: "Hard",
    category: "divide-and-conquer", pattern: "Min-Heap K-Way Merge", visualizer: "linked-list",
    time: "O(N log k)", space: "O(k)",
    summary: "Merge k sorted linked lists into one sorted linked list.",
    intuition: ["Push the head of every non-empty list into a min-heap.", "Pop smallest node, attach to result, and push its next node."],
    whyItWorks: "Heap always gives the globally smallest available frontier node in O(log k).",
    mistake: "Forgetting to skip null heads inside lists[].",
    edgeCases: ["Empty lists array → null", "Array containing null entries"],
    followUpQ: "What is the O(1) extra space alternative?", followUpA: "Iterative pairwise divide-and-conquer merging.",
    javaCode: `class Solution {
    public ListNode mergeKLists(ListNode[] lists) {
        PriorityQueue<ListNode> pq = new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));
        for (ListNode node : lists) if (node != null) pq.offer(node);
        ListNode dummy = new ListNode(0), tail = dummy;
        while (!pq.isEmpty()) {
            ListNode cur = pq.poll();
            tail.next = cur;
            tail = cur;
            if (cur.next != null) pq.offer(cur.next);
        }
        return dummy.next;
    }
}`,
    pythonCode: `import heapq

class Solution:
    def mergeKLists(self, lists: list[Optional[ListNode]]) -> Optional[ListNode]:
        heap: list[tuple[int, int, ListNode]] = []
        for i, node in enumerate(lists):
            if node:
                heapq.heappush(heap, (node.val, i, node))
        dummy = tail = ListNode(0)
        while heap:
            _, i, cur = heapq.heappop(heap)
            tail.next = cur
            tail = cur
            if cur.next:
                heapq.heappush(heap, (cur.next.val, i, cur.next))
        return dummy.next`,
    sampleInput: { lists: [[1, 4, 5], [1, 3, 4], [2, 6]] }, sampleLabel: "3 sorted lists", expectedOutput: [1, 1, 2, 3, 4, 4, 5, 6],
  }),
];
