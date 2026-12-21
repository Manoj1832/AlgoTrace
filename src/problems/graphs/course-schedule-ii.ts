import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int[] findOrder(int numCourses, int[][] prerequisites) {
        List<List<Integer>> g = new ArrayList<>();
        int[] indeg = new int[numCourses], order = new int[numCourses];
        for (int i = 0; i < numCourses; i++) g.add(new ArrayList<>());
        for (int[] p : prerequisites) { g.get(p[1]).add(p[0]); indeg[p[0]]++; }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.offer(i);
        int idx = 0;
        while (!q.isEmpty()) {
            int u = q.poll();
            order[idx++] = u;
            for (int v : g.get(u)) if (--indeg[v] == 0) q.offer(v);
        }
        return idx == numCourses ? order : new int[0];
    }
}`;

const PYTHON = `class Solution:
    def findOrder(self, numCourses: int, prerequisites: list[list[int]]) -> list[int]:
        g = defaultdict(list)
        indeg = [0] * numCourses
        for a, b in prerequisites:
            g[b].append(a); indeg[a] += 1
        q = deque(i for i in range(numCourses) if indeg[i] == 0)
        order: list[int] = []
        while q:
            u = q.popleft(); order.append(u)
            for v in g[u]:
                indeg[v] -= 1
                if indeg[v] == 0: q.append(v)
        return order if len(order) == numCourses else []`;

export const courseScheduleIIProblem: ProblemDefinition = {
  id: 210,
  slug: "course-schedule-ii",
  title: "Course Schedule II",
  difficulty: "Medium",
  category: "graph-general",
  pattern: "Topological Ordering (Kahn)",
  visualizer: "graph",
  leetcodeUrl: "https://leetcode.com/problems/course-schedule-ii/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/course-schedule-ii/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0210.Course%20Schedule%20II" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/210/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/course-schedule-ii" },
  ],
  explanation: {
    problem: "Return a valid ordering of courses to finish all numCourses, or an empty array if a cycle prevents completion.",
    intuition: ["Run Kahn's topological sort with edge direction prereq → course.", "Append every popped zero-indegree course to order.", "If len(order) < numCourses, a cycle exists → return []."],
    whyItWorks: "Every course is emitted only after all its prerequisites have already been placed in order.",
    commonMistake: ["Returning a partial order when a cycle blocks the remaining nodes."],
    edgeCases: ["Cycle → []", "No prereqs → [0, 1, ..., n-1]"],
    followUps: [{ question: "DFS option?", answer: "Postorder DFS reversing finish times with 3-color cycle detection." }],
    hints: ["Append each course popped in Kahn's BFS to order[]."],
  },
  inputFields: [
    { key: "numCourses", label: "numCourses", type: "number", placeholder: "4" },
    { key: "prerequisites", label: "prerequisites (JSON)", type: "string", placeholder: "[[1,0],[2,0],[3,1],[3,2]]" },
  ],
  validateInput: (input) => (Number(input.numCourses) > 0 && Array.isArray(input.prerequisites) ? null : "Provide numCourses and prerequisites."),
  examples: [
    { name: "Valid Order", inputLabel: "n=4, [[1,0],[2,0],[3,1],[3,2]]", input: { numCourses: 4, prerequisites: [[1, 0], [2, 0], [3, 1], [3, 2]] }, expectedOutput: [0, 1, 2, 3] },
    { name: "Cycle", inputLabel: "n=2, [[1,0],[0,1]]", input: { numCourses: 2, prerequisites: [[1, 0], [0, 1]] }, expectedOutput: [] },
  ],
  approaches: [
    {
      id: "kahn-order",
      name: "Kahn's Topological Sort",
      isOptimal: true,
      timeComplexity: "O(V + E)",
      spaceComplexity: "O(V + E)",
      intuition: ["Emit nodes in zero-indegree BFS order."],
      steps: ["Build graph and indegrees.", "Seed queue with indegree == 0.", "Pop into order and decrement neighbors.", "Return order if complete else []."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["pop", "order", "queue"],
      simulate: (input) => {
        const n = Number(input.numCourses ?? 4);
        const prereqs = (Array.isArray(input.prerequisites) ? input.prerequisites : []) as number[][];
        const nodes = Array.from({ length: n }, (_, i) => ({ id: i, label: String(i) }));
        const edges = prereqs.map(([a, b]) => ({ from: b, to: a, directed: true }));
        const g: number[][] = Array.from({ length: n }, () => []);
        const indeg = Array(n).fill(0);
        for (const [a, b] of prereqs) { g[b].push(a); indeg[a]++; }
        const q: number[] = [];
        for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i);
        const order: number[] = [];
        const sb = new StepBuilder();

        while (q.length > 0) {
          const u = q.shift()!;
          order.push(u);
          for (const v of g[u]) if (--indeg[v] === 0) q.push(v);
          sb.add({
            operation: `Emit course ${u}`,
            javaLines: [11, 12, 13],
            pythonLines: [10, 12, 13],
            variables: { course: u, count: order.length },
            dataStructures: { graph: { nodes, edges }, graphTitle: "Topological Order", queue: [...q], queueTitle: "Ready Queue", ans: [...order] },
            highlights: [{ target: "node", key: u, color: "green", label: `#${order.length}` }],
            explanation: `Added ${u} to order: [${order.join(", ")}].`,
            isIterationBoundary: true,
            dryRun: { pop: u, order: JSON.stringify(order), queue: JSON.stringify(q) },
          });
        }

        const result = order.length === n ? order : [];
        sb.add({
          operation: result.length ? "Return order" : "Cycle → []",
          javaLines: [15],
          pythonLines: [14],
          variables: { result },
          dataStructures: { graph: { nodes, edges }, graphTitle: result.length ? "Complete Order" : "Cycle Blocked", queue: [], ans: [...result] },
          explanation: result.length ? `Valid order: ${JSON.stringify(result)}.` : "Cycle prevented completing all courses — return [].",
          output: result,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
