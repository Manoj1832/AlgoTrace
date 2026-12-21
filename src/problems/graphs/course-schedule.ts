import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public boolean canFinish(int numCourses, int[][] prerequisites) {
        List<List<Integer>> g = new ArrayList<>();
        int[] indeg = new int[numCourses];
        for (int i = 0; i < numCourses; i++) g.add(new ArrayList<>());
        for (int[] p : prerequisites) { g.get(p[1]).add(p[0]); indeg[p[0]]++; }
        Queue<Integer> q = new ArrayDeque<>();
        for (int i = 0; i < numCourses; i++) if (indeg[i] == 0) q.offer(i);
        int taken = 0;
        while (!q.isEmpty()) {
            int u = q.poll(); taken++;
            for (int v : g.get(u)) if (--indeg[v] == 0) q.offer(v);
        }
        return taken == numCourses;
    }
}`;

const PYTHON = `class Solution:
    def canFinish(self, numCourses: int, prerequisites: list[list[int]]) -> bool:
        g = defaultdict(list)
        indeg = [0] * numCourses
        for a, b in prerequisites:
            g[b].append(a); indeg[a] += 1
        q = deque(i for i in range(numCourses) if indeg[i] == 0)
        taken = 0
        while q:
            u = q.popleft(); taken += 1
            for v in g[u]:
                indeg[v] -= 1
                if indeg[v] == 0: q.append(v)
        return taken == numCourses`;

export const courseScheduleProblem: ProblemDefinition = {
  id: 207,
  slug: "course-schedule",
  title: "Course Schedule",
  difficulty: "Medium",
  category: "graph-general",
  pattern: "Kahn's Topological Sort (BFS)",
  visualizer: "graph",
  leetcodeUrl: "https://leetcode.com/problems/course-schedule/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/course-schedule/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0200-0299/0207.Course%20Schedule" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/207/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/course-schedule" },
  ],
  explanation: {
    problem: "Return true if you can finish all numCourses given [course, prereq] dependency pairs (i.e. no cycle).",
    intuition: ["Model prerequisites as directed edges prereq → course and count indegrees.", "Push all courses with indegree 0 (no unmet prereqs) into a queue.", "Repeatedly take a course, decrement neighbors' indegrees, and check taken == numCourses."],
    whyItWorks: "A directed graph is acyclic iff Kahn's algorithm processes every vertex.",
    commonMistake: ["Reversing edge direction still detects cycles, but keep prereq → course so #210 emits the right order."],
    edgeCases: ["No prerequisites → true", "Cycle [0,1],[1,0] → false"],
    followUps: [{ question: "Return the actual order?", answer: "Record each popped node (Course Schedule II, #210)." }],
    hints: ["Count indegrees and peel nodes with indegree == 0 via BFS."],
  },
  inputFields: [
    { key: "numCourses", label: "numCourses", type: "number", placeholder: "4" },
    { key: "prerequisites", label: "prerequisites (JSON)", type: "string", placeholder: "[[1,0],[2,0],[3,1],[3,2]]" },
  ],
  validateInput: (input) => (Number(input.numCourses) > 0 && Array.isArray(input.prerequisites) ? null : "Provide numCourses and prerequisites."),
  examples: [
    { name: "DAG (true)", inputLabel: "n=4, [[1,0],[2,0],[3,1],[3,2]]", input: { numCourses: 4, prerequisites: [[1, 0], [2, 0], [3, 1], [3, 2]] }, expectedOutput: true },
    { name: "Cycle (false)", inputLabel: "n=2, [[1,0],[0,1]]", input: { numCourses: 2, prerequisites: [[1, 0], [0, 1]] }, expectedOutput: false },
  ],
  approaches: [
    {
      id: "kahn-bfs",
      name: "Kahn's BFS",
      isOptimal: true,
      timeComplexity: "O(V + E)",
      spaceComplexity: "O(V + E)",
      intuition: ["Peel zero-indegree nodes; cycles stay stuck."],
      steps: ["Build adjacency list and indegree[].", "Seed queue with indegree == 0.", "Pop, increment taken, decrement neighbor indegrees."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["take", "taken", "queue"],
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
        const sb = new StepBuilder();
        let taken = 0;

        sb.add({
          operation: "Seed ready queue",
          javaLines: [7, 8],
          pythonLines: [7],
          variables: { taken: 0, ready: q.length },
          dataStructures: { graph: { nodes, edges }, graphTitle: "Prerequisite DAG", queue: [...q], queueTitle: "Ready (indeg=0)" },
          explanation: `Initial zero-indegree courses: ${JSON.stringify(q)}.`,
          dryRun: { take: "-", taken: 0, queue: JSON.stringify(q) },
        });

        while (q.length > 0) {
          const u = q.shift()!;
          taken++;
          for (const v of g[u]) if (--indeg[v] === 0) q.push(v);
          sb.add({
            operation: `Take course ${u}`,
            javaLines: [11, 12],
            pythonLines: [10, 12, 13],
            variables: { course: u, taken, remaining: n - taken },
            dataStructures: { graph: { nodes, edges }, graphTitle: "Kahn's BFS", queue: [...q], queueTitle: "Ready (indeg=0)" },
            highlights: [{ target: "node", key: u, color: "green", label: "done" }],
            explanation: `Completed course ${u} (${taken}/${n}). Newly ready queue: ${JSON.stringify(q)}.`,
            isIterationBoundary: true,
            dryRun: { take: u, taken, queue: JSON.stringify(q) },
          });
        }

        const ok = taken === n;
        sb.add({
          operation: ok ? "All courses reachable" : "Cycle detected!",
          javaLines: [14],
          pythonLines: [14],
          variables: { taken, numCourses: n, result: ok },
          dataStructures: { graph: { nodes, edges }, graphTitle: ok ? "Acyclic (true)" : "Cycle (false)", queue: [] },
          explanation: ok ? `Took all ${n} courses — no cycle.` : `Stuck at ${taken}/${n} — cycle blocks remaining courses.`,
          output: ok,
          isOutputStep: true,
        });
        return sb.build();
      },
    },
  ],
};
