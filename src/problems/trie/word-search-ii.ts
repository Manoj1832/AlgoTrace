import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    static class Node { Node[] c = new Node[26]; String word; }
    public List<String> findWords(char[][] board, String[] words) {
        Node root = new Node();
        for (String w : words) {
            Node cur = root;
            for (char ch : w.toCharArray()) {
                int i = ch - 'a';
                if (cur.c[i] == null) cur.c[i] = new Node();
                cur = cur.c[i];
            }
            cur.word = w;
        }
        List<String> res = new ArrayList<>();
        for (int r = 0; r < board.length; r++)
            for (int c = 0; c < board[0].length; c++)
                dfs(board, r, c, root, res);
        return res;
    }
    private void dfs(char[][] b, int r, int c, Node node, List<String> res) {
        if (r < 0 || c < 0 || r >= b.length || c >= b[0].length) return;
        char ch = b[r][c];
        if (ch == '#' || node.c[ch - 'a'] == null) return;
        node = node.c[ch - 'a'];
        if (node.word != null) { res.add(node.word); node.word = null; }
        b[r][c] = '#';
        dfs(b, r + 1, c, node, res); dfs(b, r - 1, c, node, res);
        dfs(b, r, c + 1, node, res); dfs(b, r, c - 1, node, res);
        b[r][c] = ch;
    }
}`;

const PYTHON = `class Solution:
    def findWords(self, board: list[list[str]], words: list[str]) -> list[str]:
        root: dict = {}
        for w in words:
            cur = root
            for ch in w:
                cur = cur.setdefault(ch, {})
            cur["$"] = w
        m, n, res = len(board), len(board[0]), []
        def dfs(r: int, c: int, node: dict) -> None:
            ch = board[r][c]
            if ch not in node: return
            nxt = node[ch]
            if "$" in nxt: res.append(nxt.pop("$"))
            board[r][c] = "#"
            for dr, dc in ((1,0),(-1,0),(0,1),(0,-1)):
                nr, nc = r + dr, c + dc
                if 0 <= nr < m and 0 <= nc < n and board[nr][nc] != "#":
                    dfs(nr, nc, nxt)
            board[r][c] = ch
        for r in range(m):
            for c in range(n):
                dfs(r, c, root)
        return res`;

interface WSNode {
  children: Record<string, WSNode>;
  word: string | null;
}

export const wordSearchIIProblem: ProblemDefinition = {
  id: 212,
  slug: "word-search-ii",
  title: "Word Search II",
  difficulty: "Hard",
  category: "trie",
  pattern: "Trie + Grid Backtracking",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/word-search-ii/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/word-search-ii/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0212.Word%20Search%20II" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/212/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/search-for-words-ii" },
  ],
  explanation: {
    problem: "Find all words from the dictionary that can be formed by sequentially adjacent cells on the 2D board without reusing a cell.",
    intuition: ["Insert all target words into a single Trie.", "Backtrack from each board cell, pruning immediately when no Trie edge matches.", "Clear node.word once found to prevent duplicate results."],
    whyItWorks: "Searching all words simultaneously via a Trie shares prefix work and prunes dead paths early.",
    commonMistake: ["Forgetting to restore board[r][c] when backtracking or forgetting to deduplicate found words."],
    edgeCases: ["Empty result when no word exists", "Same word reachable by two different paths"],
    followUps: [{ question: "Further speedup?", answer: "Prune empty leaf nodes from the Trie after matching a word." }],
    hints: ["Build a Trie of words, then run DFS backtracking on the board."],
  },
  inputFields: [
    { key: "board", label: "board (JSON 2D)", type: "string", placeholder: '[["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]]' },
    { key: "words", label: "words (JSON)", type: "string-array", placeholder: '["oath","pea","eat","rain"]' },
  ],
  validateInput: (input) => (Array.isArray(input.board) && Array.isArray(input.words) ? null : "Provide board and words."),
  examples: [
    {
      name: "Oath & Eat",
      inputLabel: '4×4 board, ["oath","pea","eat","rain"]',
      input: {
        board: [["o", "a", "a", "n"], ["e", "t", "a", "e"], ["i", "h", "k", "r"], ["i", "f", "l", "v"]],
        words: ["oath", "pea", "eat", "rain"],
      },
      expectedOutput: ["oath", "eat"],
    },
  ],
  approaches: [
    {
      id: "trie-dfs",
      name: "Trie + Backtracking",
      isOptimal: true,
      timeComplexity: "O(m·n · 4·3^(L-1))",
      spaceComplexity: "O(total chars)",
      intuition: ["Prune board DFS immediately using the Trie."],
      steps: ["Insert words into Trie.", "DFS from each cell matching Trie children.", "Mark cell '#' on path, restore on backtrack.", "Clear node.word after adding to res."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["cell", "char", "found"],
      simulate: (input) => {
        const board = (Array.isArray(input.board) ? input.board : [["o", "a", "a", "n"], ["e", "t", "a", "e"], ["i", "h", "k", "r"], ["i", "f", "l", "v"]]).map((r) => [...(r as string[])]);
        const words = (Array.isArray(input.words) ? input.words : ["oath", "pea", "eat", "rain"]).map(String);
        const root: WSNode = { children: {}, word: null };
        for (const w of words) {
          let cur = root;
          for (const ch of w) {
            if (!cur.children[ch]) cur.children[ch] = { children: {}, word: null };
            cur = cur.children[ch];
          }
          cur.word = w;
        }
        const m = board.length, n = board[0].length;
        const res: string[] = [];
        const sb = new StepBuilder();

        const dfs = (r: number, c: number, node: WSNode, path: string[]) => {
          if (r < 0 || c < 0 || r >= m || c >= n) return;
          const ch = board[r][c];
          if (ch === "#" || !node.children[ch]) return;
          const next = node.children[ch];
          const nextPath = [...path, `${r},${c}`];
          if (next.word) {
            res.push(next.word);
            const foundWord = next.word;
            next.word = null;
            sb.add({
              operation: `Found "${foundWord}"`,
              javaLines: [24],
              pythonLines: [14],
              variables: { r, c, foundWord, total: res.length },
              dataStructures: { grid: board.map((row) => [...row]), gridTitle: `Matched "${foundWord}"`, ans: [...res] },
              highlights: nextPath.map((k) => ({ target: "cell" as const, key: k, color: "green" as const })),
              explanation: `Matched word "${foundWord}" along highlighted Trie path.`,
              isIterationBoundary: true,
              dryRun: { cell: `(${r},${c})`, char: ch, found: foundWord },
            });
          }
          board[r][c] = "#";
          dfs(r + 1, c, next, nextPath);
          dfs(r - 1, c, next, nextPath);
          dfs(r, c + 1, next, nextPath);
          dfs(r, c - 1, next, nextPath);
          board[r][c] = ch;
        };

        sb.add({
          operation: "Built Trie",
          javaLines: [4, 5, 11],
          pythonLines: [3, 4, 8],
          variables: { words: words.length },
          dataStructures: { grid: board.map((row) => [...row]), gridTitle: "Board + Trie Search", ans: [] },
          explanation: `Inserted ${words.length} word(s) into Trie. Start DFS from each cell.`,
          dryRun: { cell: "-", char: "-", found: "-" },
        });

        for (let r = 0; r < m; r++) {
          for (let c = 0; c < n; c++) {
            dfs(r, c, root, []);
          }
        }

        sb.add({
          operation: "Return matches",
          javaLines: [18],
          pythonLines: [24],
          variables: { result: res },
          dataStructures: { grid: board.map((row) => [...row]), gridTitle: "Search Complete", ans: [...res] },
          explanation: `Found ${res.length} word(s): ${JSON.stringify(res)}.`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
