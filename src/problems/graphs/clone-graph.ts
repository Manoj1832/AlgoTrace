import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    private Map<Node, Node> clones = new HashMap<>();
    public Node cloneGraph(Node node) {
        if (node == null) return null;
        if (clones.containsKey(node)) return clones.get(node);
        Node copy = new Node(node.val);
        clones.put(node, copy);
        for (Node nei : node.neighbors) copy.neighbors.add(cloneGraph(nei));
        return copy;
    }
}`;

const PYTHON = `class Solution:
    def cloneGraph(self, node: Optional[Node]) -> Optional[Node]:
        if not node: return None
        clones: dict[Node, Node] = {}
        def dfs(n):
            if n in clones: return clones[n]
            copy = Node(n.val)
            clones[n] = copy
            for nei in n.neighbors: copy.neighbors.append(dfs(nei))
            return copy
        return dfs(node)`;

export const cloneGraphProblem: ProblemDefinition = {
  id: 133,
  slug: "clone-graph",
  title: "Clone Graph",
  difficulty: "Medium",
  category: "graph-general",
  pattern: "DFS + Old→New Identity Map",
  visualizer: "graph",
  leetcodeUrl: "https://leetcode.com/problems/clone-graph/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/clone-graph/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0100-0199/0133.Clone%20Graph" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/133/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/clone-graph" },
  ],
  explanation: {
    problem: "Return a deep copy of a connected undirected graph given a reference node.",
    intuition: ["Store original → clone in a HashMap.", "Register the clone in the map BEFORE recursing into neighbors to break cycles.", "Whenever an already-cloned node is encountered, return its saved clone immediately."],
    whyItWorks: "Caching the clone before exploring neighbors guarantees each node and edge is cloned exactly once.",
    commonMistake: ["Inserting into clones map after recursing causes infinite recursion on cycles."],
    edgeCases: ["Empty graph (null) → null"],
    followUps: [{ question: "Iterative alternative?", answer: "Use BFS queue with the same old→new map." }],
    hints: ["Put original→copy in the map before cloning its neighbors."],
  },
  inputFields: [{ key: "adj", label: "adjacency list (JSON)", type: "string", placeholder: "[[2,4],[1,3],[2,4],[1,3]]" }],
  validateInput: (input) => (Array.isArray(input.adj) ? null : "Provide an adjacency list."),
  examples: [
    { name: "4-Node Square", inputLabel: "[[2,4],[1,3],[2,4],[1,3]]", input: { adj: [[2, 4], [1, 3], [2, 4], [1, 3]] }, expectedOutput: [[2, 4], [1, 3], [2, 4], [1, 3]] },
  ],
  approaches: [
    {
      id: "dfs-clone",
      name: "DFS + Clone Map",
      isOptimal: true,
      timeComplexity: "O(V + E)",
      spaceComplexity: "O(V)",
      intuition: ["Cache each cloned node before recursing on its neighbors."],
      steps: ["Return cached clone if seen.", "Create copy and store in clones map.", "Clone and attach each neighbor."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["node", "neighbors", "cloned"],
      simulate: (input) => {
        const adj = (Array.isArray(input.adj) ? input.adj : [[2, 4], [1, 3], [2, 4], [1, 3]]) as number[][];
        const nodes = adj.map((_, i) => ({ id: i + 1, label: String(i + 1) }));
        const edges: { from: number; to: number; directed: boolean }[] = [];
        const seenE = new Set<string>();
        adj.forEach((neis, i) => {
          const u = i + 1;
          neis.forEach((v) => {
            const k = u < v ? `${u}-${v}` : `${v}-${u}`;
            if (!seenE.has(k)) { seenE.add(k); edges.push({ from: u, to: v, directed: false }); }
          });
        });

        const cloned = new Map<number, number[]>();
        const sb = new StepBuilder();
        const mapView: Record<string, string> = {};

        const dfs = (u: number) => {
          if (cloned.has(u)) return;
          cloned.set(u, []);
          mapView[String(u)] = `clone(${u})`;
          sb.add({
            operation: `Clone node ${u}`,
            javaLines: [6, 7],
            pythonLines: [7, 8],
            variables: { node: u, clonedCount: cloned.size },
            dataStructures: { graph: { nodes, edges }, graphTitle: "Graph Clone", map: { ...mapView }, mapTitle: "old → new" },
            highlights: [{ target: "node", key: u, color: "blue", label: `c${u}` }],
            explanation: `Created clone(${u}) and cached it before exploring neighbors.`,
            isIterationBoundary: true,
            dryRun: { node: u, neighbors: JSON.stringify(adj[u - 1] ?? []), cloned: cloned.size },
          });
          for (const v of adj[u - 1] ?? []) {
            dfs(v);
            cloned.get(u)!.push(v);
          }
        };

        if (adj.length > 0) dfs(1);
        const result = adj.map((_, i) => cloned.get(i + 1) ?? []);
        sb.add({
          operation: "Return deep clone",
          javaLines: [9],
          pythonLines: [11],
          variables: { result },
          dataStructures: { graph: { nodes, edges }, graphTitle: "Clone Complete", map: { ...mapView }, mapTitle: "old → new" },
          explanation: `Deep-copied all ${cloned.size} node(s) and their edges.`,
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
