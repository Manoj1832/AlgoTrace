import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class WordDictionary {
    static class Node { Node[] c = new Node[26]; boolean end; }
    private final Node root = new Node();
    public void addWord(String word) {
        Node cur = root;
        for (char ch : word.toCharArray()) {
            int i = ch - 'a';
            if (cur.c[i] == null) cur.c[i] = new Node();
            cur = cur.c[i];
        }
        cur.end = true;
    }
    public boolean search(String word) { return dfs(root, word, 0); }
    private boolean dfs(Node node, String w, int idx) {
        if (node == null) return false;
        if (idx == w.length()) return node.end;
        char ch = w.charAt(idx);
        if (ch == '.') {
            for (Node child : node.c) if (dfs(child, w, idx + 1)) return true;
            return false;
        }
        return dfs(node.c[ch - 'a'], w, idx + 1);
    }
}`;

const PYTHON = `class WordDictionary:
    def __init__(self):
        self.root: dict = {}
    def addWord(self, word: str) -> None:
        cur = self.root
        for ch in word:
            cur = cur.setdefault(ch, {})
        cur["#"] = True
    def search(self, word: str) -> bool:
        def dfs(node: dict, idx: int) -> bool:
            if idx == len(word):
                return "#" in node
            ch = word[idx]
            if ch == ".":
                return any(dfs(child, idx + 1) for k, child in node.items() if k != "#")
            return ch in node and dfs(node[ch], idx + 1)
        return dfs(self.root, 0)`;

interface WNode {
  children: Record<string, WNode>;
  end: boolean;
}

export const wordDictionaryProblem: ProblemDefinition = {
  id: 211,
  slug: "design-add-and-search-words-data-structure",
  title: "Design Add and Search Words Data Structure",
  difficulty: "Medium",
  category: "trie",
  pattern: "Trie + Wildcard DFS",
  visualizer: "hashmap",
  leetcodeUrl: "https://leetcode.com/problems/design-add-and-search-words-data-structure/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/design-add-and-search-words-data-structure/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0211.Design%20Add%20and%20Search%20Words%20Data%20Structure" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/211/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/design-word-search-data-structure" },
  ],
  explanation: {
    problem: "Design a dictionary supporting addWord(word) and search(word) where '.' matches any single letter.",
    intuition: ["Store inserted words in a Trie.", "For normal characters, follow the single matching child edge.", "For '.', branch DFS across every non-null child edge until one succeeds."],
    whyItWorks: "Wildcard DFS cleanly explores only existing Trie branches.",
    commonMistake: ["Returning true at '.' without checking remaining characters or end marker."],
    edgeCases: ["Multiple wildcards like '..d'", "Length mismatch returns false"],
    followUps: [{ question: "Worst-case search time?", answer: "O(26^d · L) where d is the number of '.' wildcards." }],
    hints: ["Branch DFS over all children when ch == '.'."],
  },
  inputFields: [{ key: "ops", label: "operations (JSON)", type: "string", placeholder: '["add:bad","add:dad","search:pad","search:.ad","search:b.."]' }],
  validateInput: (input) => (Array.isArray(input.ops) && input.ops.length > 0 ? null : "Provide operations array."),
  examples: [
    { name: "Wildcards", inputLabel: 'add bad/dad; search pad,.ad,b..', input: { ops: ["add:bad", "add:dad", "search:pad", "search:.ad", "search:b.."] }, expectedOutput: [null, null, false, true, true] },
  ],
  approaches: [
    {
      id: "trie-wildcard",
      name: "Trie + Wildcard DFS",
      isOptimal: true,
      timeComplexity: "O(L) add, O(26^d · L) search",
      spaceComplexity: "O(total chars)",
      intuition: ["Branch across all children when encountering '.'."],
      steps: ["addWord inserts characters and sets end = true.", "search runs DFS on Trie nodes, branching on '.'."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["op", "word", "result"],
      simulate: (input) => {
        const ops = (Array.isArray(input.ops) ? input.ops : ["add:bad", "add:dad", "search:pad", "search:.ad", "search:b.."]).map(String);
        const root: WNode = { children: {}, end: false };
        const dictView: Record<string, string> = {};
        const outputs: (boolean | null)[] = [];
        const sb = new StepBuilder();

        const dfs = (node: WNode | undefined, w: string, idx: number): boolean => {
          if (!node) return false;
          if (idx === w.length) return node.end;
          const ch = w[idx];
          if (ch === ".") {
            return Object.values(node.children).some((child) => dfs(child, w, idx + 1));
          }
          return dfs(node.children[ch], w, idx + 1);
        };

        for (let i = 0; i < ops.length; i++) {
          const [cmd, word = ""] = ops[i].split(":");
          if (cmd === "add" || cmd === "addWord") {
            let cur = root;
            for (const ch of word) {
              if (!cur.children[ch]) cur.children[ch] = { children: {}, end: false };
              cur = cur.children[ch];
            }
            cur.end = true;
            dictView[word] = "stored";
            outputs.push(null);
            sb.add({
              operation: `add("${word}")`,
              javaLines: [8, 9, 11],
              pythonLines: [5, 6, 7],
              variables: { op: cmd, word },
              pointers: { i },
              dataStructures: { array: ops, arrayLabel: "operations", map: { ...dictView }, mapTitle: "Trie words", ans: outputs.map((o) => String(o)) },
              highlights: [{ target: "array", key: i, color: "blue", label: "add" }],
              explanation: `Added "${word}" to Trie.`,
              isIterationBoundary: true,
              dryRun: { op: cmd, word, result: "null" },
            });
          } else {
            const found = dfs(root, word, 0);
            outputs.push(found);
            sb.add({
              operation: `search("${word}") → ${found}`,
              javaLines: word.includes(".") ? [18, 19] : [22],
              pythonLines: word.includes(".") ? [14, 15] : [16],
              variables: { op: cmd, word, found },
              pointers: { i },
              dataStructures: { array: ops, arrayLabel: "operations", map: { ...dictView }, mapTitle: "Trie words", ans: outputs.map((o) => String(o)) },
              highlights: [{ target: "array", key: i, color: found ? "green" : "red", label: String(found) }],
              explanation: word.includes(".") ? `Wildcard DFS for "${word}" ${found ? "matched a stored word" : "found no match"}.` : `Exact search for "${word}" returned ${found}.`,
              isIterationBoundary: true,
              dryRun: { op: cmd, word, result: String(found) },
            });
          }
        }

        sb.add({
          operation: "Done",
          javaLines: [22],
          pythonLines: [17],
          variables: { result: outputs },
          dataStructures: { array: ops, arrayLabel: "operations", map: { ...dictView }, mapTitle: "Trie words", ans: outputs.map((o) => String(o)) },
          explanation: `Completed ${ops.length} dictionary ops: ${JSON.stringify(outputs)}.`,
          output: outputs,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
