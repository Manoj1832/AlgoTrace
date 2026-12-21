import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public double[] calcEquation(List<List<String>> eqs, double[] vals, List<List<String>> queries) {
        Map<String, Map<String, Double>> g = new HashMap<>();
        for (int i = 0; i < eqs.size(); i++) {
            String a = eqs.get(i).get(0), b = eqs.get(i).get(1);
            g.computeIfAbsent(a, k -> new HashMap<>()).put(b, vals[i]);
            g.computeIfAbsent(b, k -> new HashMap<>()).put(a, 1.0 / vals[i]);
        }
        double[] res = new double[queries.size()];
        for (int i = 0; i < queries.size(); i++) {
            res[i] = dfs(g, queries.get(i).get(0), queries.get(i).get(1), new HashSet<>(), 1.0);
        }
        return res;
    }
    private double dfs(Map<String, Map<String, Double>> g, String u, String target, Set<String> seen, double prod) {
        if (!g.containsKey(u) || !g.containsKey(target)) return -1.0;
        if (u.equals(target)) return prod;
        seen.add(u);
        for (var e : g.get(u).entrySet()) {
            if (!seen.contains(e.getKey())) {
                double ans = dfs(g, e.getKey(), target, seen, prod * e.getValue());
                if (ans != -1.0) return ans;
            }
        }
        return -1.0;
    }
}`;

const PYTHON = `class Solution:
    def calcEquation(self, equations, values, queries):
        g = defaultdict(dict)
        for (a, b), v in zip(equations, values):
            g[a][b] = v; g[b][a] = 1.0 / v
        def dfs(u, t, seen, prod):
            if u not in g or t not in g: return -1.0
            if u == t: return prod
            seen.add(u)
            for nxt, w in g[u].items():
                if nxt not in seen:
                    res = dfs(nxt, t, seen, prod * w)
                    if res != -1.0: return res
            return -1.0
        return [dfs(a, b, set(), 1.0) for a, b in queries]`;

export const evaluateDivisionProblem: ProblemDefinition = {
  id: 399,
  slug: "evaluate-division",
  title: "Evaluate Division",
  difficulty: "Medium",
  category: "graph-general",
  pattern: "Weighted Ratio Graph DFS",
  visualizer: "graph",
  leetcodeUrl: "https://leetcode.com/problems/evaluate-division/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/evaluate-division/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0300-0399/0399.Evaluate%20Division" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/399/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/evaluate-division" },
  ],
  explanation: {
    problem: "Given variable ratios a / b = val, evaluate each query x / y (returning -1.0 if unknown or disconnected).",
    intuition: ["Build a directed weighted graph with edges a → b (weight val) and b → a (weight 1/val).", "For query (x, y), DFS/BFS multiplying edge weights along the path.", "Return -1.0 if either variable is missing or no path exists."],
    whyItWorks: "Multiplying ratios along a path telescopes: (a/b) × (b/c) = a/c.",
    commonMistake: ["Forgetting to add the reverse reciprocal edge b → a with weight 1 / val."],
    edgeCases: ["Unknown variable queried against itself (x/x) → -1.0"],
    followUps: [{ question: "Many repeated queries?", answer: "Use Weighted Union-Find for near O(1) amortized queries." }],
    hints: ["Multiply weights along a directed path from numerator to denominator."],
  },
  inputFields: [
    { key: "equations", label: "equations (JSON)", type: "string", placeholder: '[["a","b"],["b","c"]]' },
    { key: "values", label: "values", type: "number-array", placeholder: "2, 3" },
    { key: "queries", label: "queries (JSON)", type: "string", placeholder: '[["a","c"],["b","a"],["a","e"]]' },
  ],
  validateInput: (input) => (Array.isArray(input.equations) && Array.isArray(input.values) && Array.isArray(input.queries) ? null : "Provide equations, values, and queries."),
  examples: [
    {
      name: "a/b=2, b/c=3",
      inputLabel: "queries: a/c, b/a, a/e, a/a, x/x",
      input: { equations: [["a", "b"], ["b", "c"]], values: [2, 3], queries: [["a", "c"], ["b", "a"], ["a", "e"], ["a", "a"], ["x", "x"]] },
      expectedOutput: [6, 0.5, -1, 1, -1],
    },
  ],
  approaches: [
    {
      id: "weighted-dfs",
      name: "Weighted Graph DFS",
      isOptimal: true,
      timeComplexity: "O(Q · (V + E))",
      spaceComplexity: "O(V + E)",
      intuition: ["Model ratios as directed weighted edges and multiply along paths."],
      steps: ["Add a→b (v) and b→a (1/v).", "DFS from query numerator to denominator multiplying weights.", "Return -1 if unknown/disconnected."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["query", "result"],
      simulate: (input) => {
        const eqs = (Array.isArray(input.equations) ? input.equations : [["a", "b"], ["b", "c"]]) as string[][];
        const vals = (Array.isArray(input.values) ? input.values : [2, 3]).map(Number);
        const queries = (Array.isArray(input.queries) ? input.queries : [["a", "c"]]) as string[][];
        const g = new Map<string, Map<string, number>>();
        const edges: { from: string; to: string; weight: string; directed: boolean }[] = [];
        eqs.forEach(([a, b], i) => {
          if (!g.has(a)) g.set(a, new Map());
          if (!g.has(b)) g.set(b, new Map());
          g.get(a)!.set(b, vals[i]);
          g.get(b)!.set(a, 1 / vals[i]);
          edges.push({ from: a, to: b, weight: String(vals[i]), directed: true });
        });
        const nodes = Array.from(g.keys()).map((id) => ({ id, label: id }));
        const sb = new StepBuilder();

        const dfs = (u: string, target: string, seen: Set<string>, prod: number): number => {
          if (!g.has(u) || !g.has(target)) return -1;
          if (u === target) return prod;
          seen.add(u);
          for (const [nxt, w] of g.get(u)!.entries()) {
            if (!seen.has(nxt)) {
              const ans = dfs(nxt, target, seen, prod * w);
              if (ans !== -1) return ans;
            }
          }
          return -1;
        };

        const res: number[] = [];
        for (const [a, b] of queries) {
          const val = dfs(a, b, new Set(), 1);
          res.push(val);
          sb.add({
            operation: `${a} / ${b} = ${val}`,
            javaLines: [11, 20],
            pythonLines: [15],
            variables: { query: `${a}/${b}`, val },
            dataStructures: { graph: { nodes, edges }, graphTitle: "Ratio Graph", ans: [...res] },
            explanation: val === -1 ? `Cannot evaluate ${a} / ${b} → -1.` : `Path product for ${a} / ${b} = ${val}.`,
            isIterationBoundary: true,
            dryRun: { query: `${a}/${b}`, result: val },
          });
        }

        sb.add({
          operation: "Return results",
          javaLines: [13],
          pythonLines: [15],
          variables: { result: res },
          dataStructures: { graph: { nodes, edges }, graphTitle: "All Queries Done", ans: [...res] },
          explanation: `Evaluated ${res.length} query result(s).`,
          output: res,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
