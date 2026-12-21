import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Trie {
    static class Node { Node[] c = new Node[26]; boolean end; }
    private final Node root = new Node();
    public void insert(String word) {
        Node cur = root;
        for (char ch : word.toCharArray()) {
            int i = ch - 'a';
            if (cur.c[i] == null) cur.c[i] = new Node();
            cur = cur.c[i];
        }
        cur.end = true;
    }
    public boolean search(String word) {
        Node n = walk(word);
        return n != null && n.end;
    }
    public boolean startsWith(String prefix) {
        return walk(prefix) != null;
    }
    private Node walk(String s) {
        Node cur = root;
        for (char ch : s.toCharArray()) {
            if (cur.c[ch - 'a'] == null) return null;
            cur = cur.c[ch - 'a'];
        }
        return cur;
    }
}`;

const PYTHON = `class Trie:
    def __init__(self):
        self.root: dict = {}
    def insert(self, word: str) -> None:
        cur = self.root
        for ch in word:
            cur = cur.setdefault(ch, {})
        cur["#"] = True
    def _walk(self, s: str):
        cur = self.root
        for ch in s:
            if ch not in cur:
                return None
            cur = cur[ch]
        return cur
    def search(self, word: str) -> bool:
        n = self._walk(word)
        return n is not None and "#" in n
    def startsWith(self, prefix: str) -> bool:
        return self._walk(prefix) is not None`;

interface TrieNode {
  children: Record<string, TrieNode>;
  end: boolean;
}

export const implementTrieProblem: ProblemDefinition = {
  id: 208,
  slug: "implement-trie-prefix-tree",
  title: "Implement Trie (Prefix Tree)",
  difficulty: "Medium",
  category: "trie",
  pattern: "26-Way Prefix Tree",
  visualizer: "hashmap",
  leetcodeUrl: "https://leetcode.com/problems/implement-trie-prefix-tree/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/implement-trie-prefix-tree/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0208.Implement%20Trie%20%28Prefix%20Tree%29" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/208/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/implement-prefix-tree" },
  ],
  explanation: {
    problem: "Design a Trie supporting insert(word), search(word), and startsWith(prefix) in O(L) time per operation.",
    intuition: ["Each node represents a character prefix with up to 26 children.", "A boolean end marker separates full words from prefixes.", "Reuse one walk helper for both search and startsWith."],
    whyItWorks: "Shared prefixes share nodes, giving O(L) lookup independent of dictionary size.",
    commonMistake: ["Returning true in search() when only a prefix exists (forgetting to check end)."],
    edgeCases: ["Searching a prefix of an inserted word returns false; startsWith returns true"],
    followUps: [{ question: "When use HashMap vs Node[26]?", answer: "Use HashMap for Unicode or sparse alphabets; Node[26] is fastest for lowercase a-z." }],
    hints: ["Share a walk(s) helper between search and startsWith."],
  },
  inputFields: [{ key: "ops", label: "operations (JSON)", type: "string", placeholder: '["insert:apple","search:apple","search:app","startsWith:app"]' }],
  validateInput: (input) => (Array.isArray(input.ops) && input.ops.length > 0 ? null : "Provide operations array."),
  examples: [
    { name: "Apple/App", inputLabel: 'insert "apple", search "app", startsWith "app"', input: { ops: ["insert:apple", "search:apple", "search:app", "startsWith:app"] }, expectedOutput: [null, true, false, true] },
    { name: "Insert Prefix", inputLabel: 'insert "apple", search "app", insert "app", search "app"', input: { ops: ["insert:apple", "search:app", "insert:app", "search:app"] }, expectedOutput: [null, false, null, true] },
  ],
  approaches: [
    {
      id: "trie-nodes",
      name: "Prefix Tree Nodes",
      isOptimal: true,
      timeComplexity: "O(L) per op",
      spaceComplexity: "O(total chars)",
      intuition: ["Walk one character edge per step and check end marker on search."],
      steps: ["insert: create missing child nodes, set end=true.", "search: walk word and check n != null && n.end.", "startsWith: walk prefix and check n != null."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["op", "word", "result"],
      simulate: (input) => {
        const ops = (Array.isArray(input.ops) ? input.ops : ["insert:apple", "search:apple", "search:app", "startsWith:app"]).map(String);
        const root: TrieNode = { children: {}, end: false };
        const prefixes: Record<string, string> = {};
        const outputs: (boolean | null)[] = [];
        const sb = new StepBuilder();

        const walk = (s: string): TrieNode | null => {
          let cur: TrieNode = root;
          for (const ch of s) {
            if (!cur.children[ch]) return null;
            cur = cur.children[ch];
          }
          return cur;
        };

        for (let i = 0; i < ops.length; i++) {
          const [cmd, word = ""] = ops[i].split(":");
          if (cmd === "insert") {
            let cur = root;
            let pref = "";
            for (const ch of word) {
              pref += ch;
              if (!cur.children[ch]) cur.children[ch] = { children: {}, end: false };
              cur = cur.children[ch];
              if (!prefixes[pref]) prefixes[pref] = "prefix";
            }
            cur.end = true;
            prefixes[word] = "WORD";
            outputs.push(null);
            sb.add({
              operation: `insert("${word}")`,
              javaLines: [8, 9, 11],
              pythonLines: [5, 6, 7],
              variables: { op: cmd, word, wordsCount: Object.values(prefixes).filter((v) => v === "WORD").length },
              pointers: { i },
              dataStructures: { array: ops, arrayLabel: "operations", map: { ...prefixes }, mapTitle: "Trie prefixes", ans: outputs.map((o) => String(o)) },
              highlights: [{ target: "array", key: i, color: "blue", label: "ins" }],
              explanation: `Inserted "${word}" into Trie and marked end = true.`,
              isIterationBoundary: true,
              dryRun: { op: cmd, word, result: "null" },
            });
          } else {
            const node = walk(word);
            const res = cmd === "search" ? node !== null && node.end : node !== null;
            outputs.push(res);
            sb.add({
              operation: `${cmd}("${word}") → ${res}`,
              javaLines: cmd === "search" ? [14, 15] : [18],
              pythonLines: cmd === "search" ? [16, 17] : [19],
              variables: { op: cmd, word, matched: res },
              pointers: { i },
              dataStructures: { array: ops, arrayLabel: "operations", map: { ...prefixes }, mapTitle: "Trie prefixes", ans: outputs.map((o) => String(o)) },
              highlights: [{ target: "array", key: i, color: res ? "green" : "red", label: String(res) }],
              explanation: cmd === "search" ? `walk("${word}") ${node ? (node.end ? "ends at WORD" : "is only a prefix") : "missing"} → ${res}.` : `Prefix "${word}" ${res ? "exists" : "missing"} → ${res}.`,
              isIterationBoundary: true,
              dryRun: { op: cmd, word, result: String(res) },
            });
          }
        }

        sb.add({
          operation: "Done",
          javaLines: [18],
          pythonLines: [19],
          variables: { result: outputs },
          dataStructures: { array: ops, arrayLabel: "operations", map: { ...prefixes }, mapTitle: "Trie prefixes", ans: outputs.map((o) => String(o)) },
          explanation: `Completed ${ops.length} Trie operations: ${JSON.stringify(outputs)}.`,
          output: outputs,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
