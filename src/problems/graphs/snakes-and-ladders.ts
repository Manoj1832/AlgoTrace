import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

const JAVA = `class Solution {
    public int snakesAndLadders(int[][] board) {
        int n = board.length, target = n * n;
        Queue<int[]> q = new ArrayDeque<>();
        boolean[] seen = new boolean[target + 1];
        q.offer(new int[] { 1, 0 });
        seen[1] = true;
        while (!q.isEmpty()) {
            int[] cur = q.poll();
            int sq = cur[0], moves = cur[1];
            if (sq == target) return moves;
            for (int roll = 1; roll <= 6 && sq + roll <= target; roll++) {
                int nxt = sq + roll;
                int[] rc = toRC(nxt, n);
                if (board[rc[0]][rc[1]] != -1) nxt = board[rc[0]][rc[1]];
                if (!seen[nxt]) { seen[nxt] = true; q.offer(new int[] { nxt, moves + 1 }); }
            }
        }
        return -1;
    }
    private int[] toRC(int sq, int n) {
        int r = (sq - 1) / n, c = (sq - 1) % n;
        if (r % 2 == 1) c = n - 1 - c;
        return new int[] { n - 1 - r, c };
    }
}`;

const PYTHON = `class Solution:
    def snakesAndLadders(self, board: list[list[int]]) -> int:
        n, target = len(board), len(board) ** 2
        def to_rc(sq: int):
            r, c = divmod(sq - 1, n)
            if r % 2 == 1: c = n - 1 - c
            return n - 1 - r, c
        q, seen = deque([(1, 0)]), {1}
        while q:
            sq, moves = q.popleft()
            if sq == target: return moves
            for roll in range(1, 7):
                nxt = sq + roll
                if nxt > target: break
                r, c = to_rc(nxt)
                if board[r][c] != -1: nxt = board[r][c]
                if nxt not in seen:
                    seen.add(nxt)
                    q.append((nxt, moves + 1))
        return -1`;

export const snakesAndLaddersProblem: ProblemDefinition = {
  id: 909,
  slug: "snakes-and-ladders",
  title: "Snakes and Ladders",
  difficulty: "Medium",
  category: "graph-bfs",
  pattern: "Boustrophedon Board BFS",
  visualizer: "matrix",
  leetcodeUrl: "https://leetcode.com/problems/snakes-and-ladders/",
  references: [
    { label: "LeetCode", url: "https://leetcode.com/problems/snakes-and-ladders/" },
    { label: "doocs/leetcode", url: "https://github.com/doocs/leetcode/tree/main/solution/0900-0999/0909.Snakes%20and%20Ladders" },
    { label: "walkccc/LeetCode", url: "https://walkccc.me/LeetCode/problems/909/" },
    { label: "NeetCode", url: "https://neetcode.io/problems/snakes-and-ladders" },
  ],
  explanation: {
    problem: "Return the minimum number of die rolls (1..6) to reach square n² on a Snakes and Ladders board numbered in alternating rows from bottom-left.",
    intuition: ["Map square number sq → (row, col) alternating column direction on odd rows from bottom.", "Run BFS from square 1 with 1..6 die transitions.", "Follow a snake or ladder at most once per roll."],
    whyItWorks: "Each die roll has equal cost 1, so BFS finds the minimum rolls to reach n².",
    commonMistake: ["Forgetting alternating row direction (Boustrophedon numbering) or chaining two jumps on the same turn."],
    edgeCases: ["Direct ladder to n² finishes in 1 move"],
    followUps: [{ question: "Why mark seen after taking a snake/ladder?", answer: "We care about the actual resting square after the move finishes." }],
    hints: ["Convert sq-1 via divmod(sq-1, n) and reverse c on odd rows."],
  },
  inputFields: [{ key: "board", label: "board (JSON n×n)", type: "string", placeholder: "[[-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1],[-1,-1,-1,-1,-1,-1],[-1,35,-1,-1,13,-1],[-1,-1,-1,-1,-1,-1],[-1,15,-1,-1,-1,-1]]" }],
  validateInput: (input) => (Array.isArray(input.board) && input.board.length > 0 ? null : "Provide a valid square board."),
  examples: [
    {
      name: "6×6 Board",
      inputLabel: "6×6 → 4 moves",
      input: {
        board: [
          [-1, -1, -1, -1, -1, -1],
          [-1, -1, -1, -1, -1, -1],
          [-1, -1, -1, -1, -1, -1],
          [-1, 35, -1, -1, 13, -1],
          [-1, -1, -1, -1, -1, -1],
          [-1, 15, -1, -1, -1, -1],
        ],
      },
      expectedOutput: 4,
    },
  ],
  approaches: [
    {
      id: "bfs",
      name: "BFS Shortest Rolls",
      isOptimal: true,
      timeComplexity: "O(n²)",
      spaceComplexity: "O(n²)",
      intuition: ["BFS over squares 1..n² following snakes/ladders once per roll."],
      steps: ["Enqueue (1, 0).", "Roll 1..6; map sq → (r, c).", "Jump if board[r][c] != -1.", "Return moves on square n²."],
      javaCode: JAVA,
      pythonCode: PYTHON,
      dryRunColumns: ["sq", "moves", "queue"],
      simulate: (input) => {
        const board = (Array.isArray(input.board) ? input.board : [[-1, -1], [-1, -1]]) as number[][];
        const n = board.length, target = n * n;
        const toRC = (sq: number): [number, number] => {
          const r = Math.floor((sq - 1) / n);
          let c = (sq - 1) % n;
          if (r % 2 === 1) c = n - 1 - c;
          return [n - 1 - r, c];
        };
        const q: [number, number][] = [[1, 0]];
        const seen = new Set<number>([1]);
        const sb = new StepBuilder();

        while (q.length > 0) {
          const [sq, moves] = q.shift()!;
          const [rr, cc] = toRC(sq);
          if (sq === target) {
            sb.add({
              operation: `Reached ${target} in ${moves} rolls`,
              javaLines: [11],
              pythonLines: [11],
              variables: { sq, moves, result: moves },
              dataStructures: { grid: board, gridTitle: `Goal square ${target}`, queue: q.map((x) => x[0]), queueTitle: "BFS Queue" },
              highlights: [{ target: "cell", key: `${rr},${cc}`, color: "green", label: String(sq) }],
              explanation: `Reached square ${target} in ${moves} minimum die roll(s).`,
              output: moves,
              isOutputStep: true,
              dryRun: { sq, moves, queue: JSON.stringify(q.map((x) => x[0])) },
            });
            return sb.build();
          }
          for (let roll = 1; roll <= 6 && sq + roll <= target; roll++) {
            let nxt = sq + roll;
            const [r, c] = toRC(nxt);
            if (board[r][c] !== -1) nxt = board[r][c];
            if (!seen.has(nxt)) {
              seen.add(nxt);
              q.push([nxt, moves + 1]);
            }
          }
          if (sb.build().length < 18) {
            sb.add({
              operation: `Square ${sq} (moves=${moves})`,
              javaLines: [10, 15, 16],
              pythonLines: [10, 16, 19],
              variables: { sq, moves, queueSize: q.length },
              dataStructures: { grid: board, gridTitle: `At sq=${sq}`, queue: q.slice(0, 6).map((x) => `${x[0]}(${x[1]})`), queueTitle: "BFS Queue" },
              highlights: [{ target: "cell", key: `${rr},${cc}`, color: "blue", label: String(sq) }],
              explanation: `Explored square ${sq} at ${moves} roll(s); queued next reachable squares.`,
              isIterationBoundary: true,
              dryRun: { sq, moves, queue: JSON.stringify(q.slice(0, 4).map((x) => x[0])) },
            });
          }
        }
        sb.add({ operation: "Unreachable → -1", javaLines: [19], pythonLines: [20], variables: { result: -1 }, dataStructures: { grid: board, queue: [] }, explanation: "Cannot reach end square.", output: -1, isOutputStep: true });
        return sb.build();
      },
    },
  ],
};
