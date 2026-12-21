import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int minMutation(String startGene, String endGene, String[] bank) {
        Set<String> valid = new HashSet<>(Arrays.asList(bank));
        if (!valid.contains(endGene)) return -1;
        Queue<String> q = new ArrayDeque<>();
        Set<String> seen = new HashSet<>();
        q.offer(startGene); seen.add(startGene);
        int steps = 0;
        char[] genes = {'A', 'C', 'G', 'T'};
        while (!q.isEmpty()) {
            int size = q.size();
            for (int k = 0; k < size; k++) {
                String cur = q.poll();
                if (cur.equals(endGene)) return steps;
                char[] arr = cur.toCharArray();
                for (int i = 0; i < 8; i++) {
                    char old = arr[i];
                    for (char g : genes) {
                        arr[i] = g;
                        String nxt = new String(arr);
                        if (valid.contains(nxt) && seen.add(nxt)) q.offer(nxt);
                    }
                    arr[i] = old;
                }
            }
            steps++;
        }
        return -1;
    }
}`;

const PYTHON = `class Solution:
    def minMutation(self, startGene: str, endGene: str, bank: list[str]) -> int:
        valid = set(bank)
        if endGene not in valid: return -1
        q, seen = deque([(startGene, 0)]), {startGene}
        while q:
            cur, steps = q.popleft()
            if cur == endGene: return steps
            for i in range(8):
                for g in "ACGT":
                    nxt = cur[:i] + g + cur[i + 1:]
                    if nxt in valid and nxt not in seen:
                        seen.add(nxt)
                        q.append((nxt, steps + 1))
        return -1`;

export const minGeneticMutationProblem: ProblemDefinition = {
  id: 433,
  slug: "minimum-genetic-mutation",
  title: "Minimum Genetic Mutation",
  difficulty: "Medium",
  category: "graph-bfs",
  pattern: "Shortest Path BFS",
  visualizer: "array",
  leetcodeUrl: "https://leetcode.com/problems/minimum-genetic-mutation/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/minimum-genetic-mutation/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0400-0499/0433.Minimum%20Genetic%20Mutation" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/433/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/minimum-genetic-mutation" },
  ],
  explanation: {
    problem: "Find the minimum number of single-character mutations from startGene to endGene using only valid genes in bank.",
    intuition: ["Model each gene string as a graph node; edges connect strings differing by 1 letter.", "Run BFS from startGene to guarantee the shortest mutation path.", "Mark visited genes immediately when enqueueing to avoid cycles."],
    whyItWorks: "Unweighted BFS explores mutations layer by layer so the first time endGene is popped is optimal.",
    commonMistake: ["Forgetting to check if endGene exists in bank."],
    edgeCases: ["endGene missing from bank → -1", "Unreachable endGene → -1"],
    followUps: [{ question: "Faster when bank is huge?", answer: "Use bidirectional BFS from startGene and endGene." }],
    hints: ["BFS level-by-level changing one character to A/C/G/T at a time."],
  },
  inputFields: [
    { key: "startGene", label: "startGene", type: "string", placeholder: "AACCGGTT" },
    { key: "endGene", label: "endGene", type: "string", placeholder: "AAACGGTA" },
    { key: "bank", label: "bank (JSON)", type: "string", placeholder: '["AACCGGTA","AACCGCTA","AAACGGTA"]' },
  ],
  validateInput: (input) => (typeof input.startGene === "string" && typeof input.endGene === "string" && Array.isArray(input.bank) ? null : "Provide startGene, endGene, and bank."),
  examples: [
    { name: "2 Mutations", inputLabel: "AACCGGTT → AAACGGTA", input: { startGene: "AACCGGTT", endGene: "AAACGGTA", bank: ["AACCGGTA", "AACCGCTA", "AAACGGTA"] }, expectedOutput: 2 },
    { name: "Unreachable", inputLabel: "AACCGGTT → AACCGGTA (empty bank)", input: { startGene: "AACCGGTT", endGene: "AACCGGTA", bank: [] }, expectedOutput: -1 },
  ],
  approaches: [
    {
      id: "bfs",
      name: "BFS Shortest Path",
      isOptimal: true,
      timeComplexity: "O(B · L)",
      spaceComplexity: "O(B)",
      intuition: ["Explore valid 1-char mutations layer by layer."],
      steps: ["Reject if endGene not in bank.", "Push startGene to queue and seen.", "Expand 1-char neighbors in bank until endGene is popped."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["gene", "steps", "queue"],
      simulate: (input) => {
        const start = typeof input.startGene === "string" ? input.startGene : "AACCGGTT";
        const end = typeof input.endGene === "string" ? input.endGene : "AAACGGTA";
        const bank = (Array.isArray(input.bank) ? input.bank : []).map(String);
        const valid = new Set(bank);
        const sb = new StepBuilder();

        if (!valid.has(end)) {
          sb.add({ operation: "endGene not in bank → -1", javaLines: [4], pythonLines: [4], variables: { result: -1 }, dataStructures: { array: bank, arrayLabel: "bank", queue: [] }, explanation: `"${end}" is not in bank — return -1.`, output: -1, isOutputStep: true });
          return sb.build();
        }
        const q: [string, number][] = [[start, 0]];
        const seen = new Set<string>([start]);
        while (q.length > 0) {
          const [cur, steps] = q.shift()!;
          if (cur === end) {
            sb.add({
              operation: `Reached ${end} in ${steps}`,
              javaLines: [14],
              pythonLines: [8],
              variables: { cur, steps, result: steps },
              dataStructures: { array: bank, arrayLabel: "bank", queue: q.map((x) => x[0]), queueTitle: "BFS Queue" },
              explanation: `Found shortest mutation path to "${end}" in ${steps} step(s).`,
              output: steps,
              isOutputStep: true,
              dryRun: { gene: cur, steps, queue: JSON.stringify(q.map((x) => x[0])) },
            });
            return sb.build();
          }
          for (let i = 0; i < cur.length; i++) {
            for (const g of ["A", "C", "G", "T"]) {
              if (g === cur[i]) continue;
              const nxt = cur.slice(0, i) + g + cur.slice(i + 1);
              if (valid.has(nxt) && !seen.has(nxt)) {
                seen.add(nxt);
                q.push([nxt, steps + 1]);
              }
            }
          }
          sb.add({
            operation: `Expand ${cur} (d=${steps})`,
            javaLines: [13, 21],
            pythonLines: [7, 13, 14],
            variables: { cur, steps, queueSize: q.length },
            dataStructures: { array: bank, arrayLabel: "bank", queue: q.map((x) => `${x[0]}(${x[1]})`), queueTitle: "BFS Queue" },
            explanation: `Expanded "${cur}" at depth ${steps}; queued ${q.length} valid neighbor(s).`,
            isIterationBoundary: true,
            dryRun: { gene: cur, steps, queue: JSON.stringify(q.map((x) => x[0])) },
          });
        }

        sb.add({ operation: "Unreachable → -1", javaLines: [28], pythonLines: [15], variables: { result: -1 }, dataStructures: { array: bank, arrayLabel: "bank", queue: [] }, explanation: `Cannot reach "${end}" — return -1.`, output: -1, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
