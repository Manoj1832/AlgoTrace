import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int ladderLength(String beginWord, String endWord, List<String> wordList) {
        Set<String> words = new HashSet<>(wordList);
        if (!words.contains(endWord)) return 0;
        Queue<String> q = new ArrayDeque<>();
        q.offer(beginWord);
        int level = 1;
        while (!q.isEmpty()) {
            int size = q.size();
            for (int k = 0; k < size; k++) {
                String cur = q.poll();
                if (cur.equals(endWord)) return level;
                char[] arr = cur.toCharArray();
                for (int i = 0; i < arr.length; i++) {
                    char old = arr[i];
                    for (char c = 'a'; c <= 'z'; c++) {
                        arr[i] = c;
                        String nxt = new String(arr);
                        if (words.remove(nxt)) q.offer(nxt);
                    }
                    arr[i] = old;
                }
            }
            level++;
        }
        return 0;
    }
}`;

const PYTHON = `class Solution:
    def ladderLength(self, beginWord: str, endWord: str, wordList: list[str]) -> int:
        words = set(wordList)
        if endWord not in words: return 0
        q = deque([(beginWord, 1)])
        while q:
            cur, level = q.popleft()
            if cur == endWord: return level
            for i in range(len(cur)):
                for c in "abcdefghijklmnopqrstuvwxyz":
                    nxt = cur[:i] + c + cur[i + 1:]
                    if nxt in words:
                        words.remove(nxt)
                        q.append((nxt, level + 1))
        return 0`;

export const wordLadderProblem: ProblemDefinition = {
  id: 127,
  slug: "word-ladder",
  title: "Word Ladder",
  difficulty: "Hard",
  category: "graph-bfs",
  pattern: "Shortest Word-Graph BFS",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/word-ladder/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/word-ladder/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0127.Word%20Ladder" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/127/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/word-ladder" },
  ],
  explanation: {
    problem: "Return the length of the shortest transformation sequence from beginWord to endWord changing one letter per step using only words in wordList.",
    intuition: ["Remove words from the set upon enqueueing to mark visited.", "Explore all 1-letter substitutions level by level with BFS.", "Return level immediately when endWord is reached (count starts at 1)."],
    whyItWorks: "BFS guarantees the first path reaching endWord uses the minimum number of transformations.",
    commonMistake: ["Starting level at 0 instead of 1 — problem asks for sequence length (number of words), not edge count."],
    edgeCases: ["endWord not in wordList → 0"],
    followUps: [{ question: "Optimize large dictionaries?", answer: "Use bidirectional BFS or wildcard buckets ('h*t' → ['hit','hot'])." }],
    hints: ["BFS starting at level = 1, removing visited words from the set."],
  },
  inputFields: [
    { key: "beginWord", label: "beginWord", type: "string", placeholder: "hit" },
    { key: "endWord", label: "endWord", type: "string", placeholder: "cog" },
    { key: "wordList", label: "wordList (JSON)", type: "string", placeholder: '["hot","dot","dog","lot","log","cog"]' },
  ],
  validateInput: (input) => (typeof input.beginWord === "string" && typeof input.endWord === "string" && Array.isArray(input.wordList) ? null : "Provide beginWord, endWord, and wordList."),
  examples: [
    { name: "Length 5", inputLabel: "hit → cog", input: { beginWord: "hit", endWord: "cog", wordList: ["hot", "dot", "dog", "lot", "log", "cog"] }, expectedOutput: 5 },
    { name: "Missing End", inputLabel: "hit → cog (no cog)", input: { beginWord: "hit", endWord: "cog", wordList: ["hot", "dot", "dog"] }, expectedOutput: 0 },
  ],
  approaches: [
    {
      id: "bfs",
      name: "BFS Word Graph",
      isOptimal: true,
      timeComplexity: "O(N · L · 26)",
      spaceComplexity: "O(N · L)",
      intuition: ["BFS guarantees shortest transformation chain."],
      steps: ["Check endWord in wordList.", "Enqueue (beginWord, 1).", "Explore 1-char neighbors removing from set.", "Return level on hit."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["word", "level", "queue"],
      simulate: (input) => {
        const begin = typeof input.beginWord === "string" ? input.beginWord : "hit";
        const end = typeof input.endWord === "string" ? input.endWord : "cog";
        const wordList = (Array.isArray(input.wordList) ? input.wordList : []).map(String);
        const words = new Set(wordList);
        const sb = new StepBuilder();

        if (!words.has(end)) {
          sb.add({ operation: "endWord missing → 0", javaLines: [4], pythonLines: [4], variables: { result: 0 }, dataStructures: { array: wordList, arrayLabel: "wordList", queue: [] }, explanation: `"${end}" not in wordList — return 0.`, output: 0, isOutputStep: true });
          return sb.build();
        }
        const q: [string, number][] = [[begin, 1]];
        while (q.length > 0) {
          const [cur, level] = q.shift()!;
          if (cur === end) {
            sb.add({
              operation: `Reached "${end}" (len=${level})`,
              javaLines: [12],
              pythonLines: [8],
              variables: { cur, level, result: level },
              dataStructures: { array: wordList, arrayLabel: "wordList", queue: q.map((x) => x[0]), queueTitle: "BFS Queue" },
              explanation: `Shortest ladder to "${end}" has length ${level}.`,
              output: level,
              isOutputStep: true,
              dryRun: { word: cur, level, queue: JSON.stringify(q.map((x) => x[0])) },
            });
            return sb.build();
          }
          for (let i = 0; i < cur.length; i++) {
            for (let cc = 97; cc <= 122; cc++) {
              const ch = String.fromCharCode(cc);
              if (ch === cur[i]) continue;
              const nxt = cur.slice(0, i) + ch + cur.slice(i + 1);
              if (words.delete(nxt)) q.push([nxt, level + 1]);
            }
          }
          sb.add({
            operation: `Expand "${cur}" (len=${level})`,
            javaLines: [11, 19],
            pythonLines: [7, 13, 14],
            variables: { cur, level, queueSize: q.length },
            dataStructures: { array: wordList, arrayLabel: "wordList", queue: q.map((x) => `${x[0]}(${x[1]})`), queueTitle: "BFS Queue" },
            explanation: `Expanded "${cur}" at length ${level}; queued ${q.length} word(s).`,
            isIterationBoundary: true,
            dryRun: { word: cur, level, queue: JSON.stringify(q.map((x) => x[0])) },
          });
        }
        sb.add({ operation: "Unreachable → 0", javaLines: [26], pythonLines: [15], variables: { result: 0 }, dataStructures: { array: wordList, arrayLabel: "wordList", queue: [] }, explanation: `No path to "${end}" — return 0.`, output: 0, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
