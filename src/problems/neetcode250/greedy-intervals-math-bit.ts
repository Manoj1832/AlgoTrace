import type { ProblemDefinition } from "@/engine/types";
import { StepBuilder, arrOfNum, makeNCProblem, numVal, strVal } from "./helpers";

function parseJson<T>(val: unknown, fallback: T): T {
  if (typeof val === "string") {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return (val as T) ?? fallback;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a), y = Math.abs(b);
  while (y !== 0) { const t = x % y; x = y; y = t; }
  return x;
}

export const NC_GREEDY_INTERVALS_MATH_BIT: ProblemDefinition[] = [
  // ── Greedy (+8) ──
  makeNCProblem({
    id: 860,
    slug: "lemonade-change",
    title: "Lemonade Change",
    difficulty: "Easy",
    category: "greedy",
    pattern: "Greedy Change Making",
    visualizer: "array",
    approachId: "greedy-bills",
    approachName: "Prefer $10 + $5 Over Three $5s",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Each lemonade costs $5. Customers pay with $5, $10, or $20 bills in order. Return true if you can always give exact change.",
    intuition: ["Track only counts of $5 and $10 bills ($20 is never given as change).", "For $10, give one $5.", "For $20, greedily give $10 + $5 first because $5 bills are more flexible."],
    whyItWorks: "$5 bills can satisfy both $10 and $20 change, so conserving them dominates using three $5s.",
    commonMistake: ["Giving three $5s for $20 when a $10 bill is available."],
    edgeCases: ["First customer pays $10 → false"],
    followUp: ["Why not track $20 count?", "A $20 bill can never be returned as change for a $5 lemonade."],
    hint: "On $20, spend ten+five before spending three fives.",
    javaCode: `class Solution {
    public boolean lemonadeChange(int[] bills) {
        int five = 0, ten = 0;
        for (int b : bills) {
            if (b == 5) five++;
            else if (b == 10) { five--; ten++; }
            else if (ten > 0) { ten--; five--; }
            else five -= 3;
            if (five < 0) return false;
        }
        return true;
    }
}`,
    pythonCode: `class Solution:
    def lemonadeChange(self, bills: list[int]) -> bool:
        five = ten = 0
        for b in bills:
            if b == 5: five += 1
            elif b == 10: five -= 1; ten += 1
            elif ten > 0: ten -= 1; five -= 1
            else: five -= 3
            if five < 0: return False
        return True`,
    inputFields: [{ key: "bills", label: "bills", type: "number-array", placeholder: "[5,5,5,10,20]" }],
    examples: [
      { name: "Success", inputLabel: "[5,5,5,10,20]", input: { bills: [5, 5, 5, 10, 20] }, expectedOutput: true },
      { name: "Out of $5s", inputLabel: "[5,5,10,10,20]", input: { bills: [5, 5, 10, 10, 20] }, expectedOutput: false },
    ],
    dryRunColumns: ["bill", "$5", "$10"],
    simulate: (input) => {
      const bills = arrOfNum(input.bills, [5, 5, 5, 10, 20]);
      let five = 0, ten = 0;
      const sb = new StepBuilder();
      for (let i = 0; i < bills.length; i++) {
        const b = bills[i];
        if (b === 5) five++;
        else if (b === 10) { five--; ten++; }
        else if (ten > 0) { ten--; five--; }
        else five -= 3;
        const fail = five < 0;
        sb.add({ operation: `Bill $${b}`, javaLines: [5, 6, 7, 8, 9], pythonLines: [5, 6, 7, 8, 9], variables: { i, bill: b, five, ten }, pointers: { i }, dataStructures: { array: bills, arrayLabel: "bills", map: { "$5": five, "$10": ten }, mapTitle: "drawer" }, highlights: [{ target: "array", key: i, color: fail ? "red" : "green" }], explanation: fail ? `Cannot make change for $${b} → false.` : `Now hold ${five}×$5 and ${ten}×$10.`, isIterationBoundary: true, dryRun: { bill: b, "$5": five, "$10": ten }, ...(fail ? { output: false, isOutputStep: true } : {}) });
        if (fail) return sb.build();
      }
      sb.add({ operation: "Return true", javaLines: [11], pythonLines: [10], variables: { result: true }, dataStructures: { array: bills, map: { "$5": five, "$10": ten } }, explanation: "Served all customers with exact change.", output: true, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 978,
    slug: "longest-turbulent-subarray",
    title: "Longest Turbulent Subarray",
    difficulty: "Medium",
    category: "greedy",
    pattern: "Alternating Slope Scan",
    visualizer: "array",
    approachId: "turbulent-scan",
    approachName: "Single-Pass Up/Down Tracking",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Return the length of the longest subarray whose comparisons strictly alternate (<, >, <, ... or >, <, >, ...).",
    intuition: ["Track current alternating run lengths ending in up (>) or down (<).", "If arr[i] > arr[i-1]: up = down + 1, down = 1.", "If equal, reset both up and down to 1."],
    whyItWorks: "Every alternating run extends the opposite slope from the previous index.",
    commonMistake: ["Forgetting to reset both counters on equal adjacent values."],
    edgeCases: ["Single element [5] → 1", "All equal [9,9,9] → 1"],
    followUp: ["Can sliding window solve it?", "Yes, track previous comparison sign and restart window on repeat or '='."],
    hint: "Update up = down + 1 on rise, down = up + 1 on fall, reset to 1 on equal.",
    javaCode: `class Solution {
    public int maxTurbulenceSize(int[] arr) {
        int up = 1, down = 1, best = 1;
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] > arr[i - 1]) { up = down + 1; down = 1; }
            else if (arr[i] < arr[i - 1]) { down = up + 1; up = 1; }
            else { up = 1; down = 1; }
            best = Math.max(best, Math.max(up, down));
        }
        return best;
    }
}`,
    pythonCode: `class Solution:
    def maxTurbulenceSize(self, arr: list[int]) -> int:
        up = down = best = 1
        for i in range(1, len(arr)):
            if arr[i] > arr[i - 1]: up, down = down + 1, 1
            elif arr[i] < arr[i - 1]: down, up = up + 1, 1
            else: up = down = 1
            best = max(best, up, down)
        return best`,
    inputFields: [{ key: "arr", label: "arr", type: "number-array", placeholder: "[9,4,2,10,7,8,8,1,9]" }],
    examples: [
      { name: "Example 1", inputLabel: "[9,4,2,10,7,8,8,1,9]", input: { arr: [9, 4, 2, 10, 7, 8, 8, 1, 9] }, expectedOutput: 5 },
      { name: "Strictly Increasing", inputLabel: "[4,8,12,16]", input: { arr: [4, 8, 12, 16] }, expectedOutput: 2 },
    ],
    dryRunColumns: ["i", "cmp", "up", "down", "best"],
    simulate: (input) => {
      const arr = arrOfNum(input.arr, [9, 4, 2, 10, 7, 8, 8, 1, 9]);
      let up = 1, down = 1, best = 1;
      const sb = new StepBuilder();
      for (let i = 1; i < arr.length; i++) {
        let cmp = "=";
        if (arr[i] > arr[i - 1]) { up = down + 1; down = 1; cmp = ">"; }
        else if (arr[i] < arr[i - 1]) { down = up + 1; up = 1; cmp = "<"; }
        else { up = 1; down = 1; }
        best = Math.max(best, up, down);
        sb.add({ operation: `${arr[i - 1]} ${cmp} ${arr[i]}`, javaLines: [5, 6, 7, 8], pythonLines: [5, 6, 7, 8], variables: { i, up, down, best }, pointers: { i }, dataStructures: { array: arr, arrayLabel: "arr", ans: best }, highlights: [{ target: "array", key: i, color: cmp === "=" ? "red" : "blue" }], explanation: `up=${up}, down=${down}, best=${best}.`, isIterationBoundary: true, dryRun: { i, cmp, up, down, best } });
      }
      sb.add({ operation: `Return ${best}`, javaLines: [10], pythonLines: [9], variables: { result: best }, dataStructures: { array: arr }, explanation: `Longest turbulent subarray length is ${best}.`, output: best, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1871,
    slug: "jump-game-vii",
    title: "Jump Game VII",
    difficulty: "Medium",
    category: "greedy",
    pattern: "BFS Frontier / Sliding Window",
    visualizer: "sliding-window",
    approachId: "jump-vii-bfs",
    approachName: "Linear Monotonic BFS",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    problem: "Start at index 0 of binary string s. You can jump from i to j on '0' when minJump <= j - i <= maxJump. Return whether n-1 is reachable.",
    intuition: ["Use BFS from 0, but never scan the same index twice!", "Track farthest index already pushed to the queue.", "Only inspect [max(i + minJump, farthest + 1), min(i + maxJump, n - 1)]."],
    whyItWorks: "Each index enters the queue at most once, keeping BFS strictly linear O(n).",
    commonMistake: ["Re-scanning overlapping jump windows causes O(n²) TLE."],
    edgeCases: ["Last char is '1' → false"],
    followUp: ["Alternative to BFS?", "Sliding-window count of reachable indices inside [i - maxJump, i - minJump]."],
    hint: "Track farthest scanned index so each index is enqueued at most once.",
    javaCode: `class Solution {
    public boolean canReach(String s, int minJump, int maxJump) {
        int n = s.length(), farthest = 0;
        Deque<Integer> q = new ArrayDeque<>();
        q.offer(0);
        while (!q.isEmpty()) {
            int i = q.poll();
            int start = Math.max(i + minJump, farthest + 1);
            int end = Math.min(i + maxJump, n - 1);
            for (int j = start; j <= end; j++) {
                if (s.charAt(j) == '0') {
                    if (j == n - 1) return true;
                    q.offer(j);
                }
            }
            farthest = Math.max(farthest, end);
        }
        return false;
    }
}`,
    pythonCode: `class Solution:
    def canReach(self, s: str, minJump: int, maxJump: int) -> bool:
        n, farthest = len(s), 0
        q = deque([0])
        while q:
            i = q.popleft()
            start, end = max(i + minJump, farthest + 1), min(i + maxJump, n - 1)
            for j in range(start, end + 1):
                if s[j] == "0":
                    if j == n - 1: return True
                    q.append(j)
            farthest = max(farthest, end)
        return False`,
    inputFields: [
      { key: "s", label: "s", type: "string", placeholder: "011010" },
      { key: "minJump", label: "minJump", type: "number", placeholder: "2" },
      { key: "maxJump", label: "maxJump", type: "number", placeholder: "3" },
    ],
    examples: [
      { name: "Reachable", inputLabel: '"011010", 2..3', input: { s: "011010", minJump: 2, maxJump: 3 }, expectedOutput: true },
      { name: "Blocked", inputLabel: '"01101110", 2..3', input: { s: "01101110", minJump: 2, maxJump: 3 }, expectedOutput: false },
    ],
    dryRunColumns: ["from", "window", "pushed"],
    simulate: (input) => {
      const s = strVal(input.s, "011010");
      const minJ = numVal(input.minJump, 2), maxJ = numVal(input.maxJump, 3);
      const n = s.length;
      const q = [0];
      let farthest = 0;
      const sb = new StepBuilder();
      while (q.length > 0) {
        const i = q.shift()!;
        const start = Math.max(i + minJ, farthest + 1);
        const end = Math.min(i + maxJ, n - 1);
        const pushed: number[] = [];
        for (let j = start; j <= end; j++) {
          if (s[j] === "0") {
            pushed.push(j);
            q.push(j);
            if (j === n - 1) {
              sb.add({ operation: `Jump ${i} → ${j} (end!)`, javaLines: [12], pythonLines: [10], variables: { i, j }, pointers: { i, j }, dataStructures: { array: s.split(""), windowRange: [start, end], queue: [...q] }, highlights: [{ target: "array", key: j, color: "green" }], explanation: `Reached last index ${n - 1} from ${i}!`, output: true, isOutputStep: true, dryRun: { from: i, window: `${start}..${end}`, pushed: String(j) } });
              return sb.build();
            }
          }
        }
        farthest = Math.max(farthest, end);
        sb.add({ operation: `Scan from ${i}`, javaLines: [8, 9, 16], pythonLines: [7, 12], variables: { i, farthest }, pointers: { i }, dataStructures: { array: s.split(""), windowRange: [Math.min(start, n - 1), Math.max(0, end)], queue: [...q] }, explanation: `Scanned [${start}..${end}], enqueued [${pushed.join(",")}].`, isIterationBoundary: true, dryRun: { from: i, window: `${start}..${end}`, pushed: JSON.stringify(pushed) } });
      }
      sb.add({ operation: "Return false", javaLines: [18], pythonLines: [13], variables: { result: false }, dataStructures: { array: s.split("") }, explanation: "Queue exhausted without reaching the end.", output: false, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 846,
    slug: "hand-of-straights",
    title: "Hand of Straights",
    difficulty: "Medium",
    category: "greedy",
    pattern: "Greedy Group Building",
    visualizer: "hashmap",
    approachId: "hand-straights-greedy",
    approachName: "Frequency Map + Smallest Card Start",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    problem: "Return true if hand can be rearranged into groups of groupSize consecutive cards.",
    intuition: ["If len(hand) % groupSize != 0, return false.", "Count frequencies and sort unique card values ascending.", "Always start a group from the smallest remaining card x and consume x..x+groupSize-1."],
    whyItWorks: "The smallest unused card cannot be in the middle of any straight, so it must begin one.",
    commonMistake: ["Not checking remaining count before decrementing consecutive cards."],
    edgeCases: ["groupSize = 1 → always true"],
    followUp: ["Can you run in O(n)?", "Walk down to the start of each consecutive run instead of sorting."],
    hint: "Iterate sorted keys; for count[x] > 0, subtract count[x] from x..x+groupSize-1.",
    javaCode: `class Solution {
    public boolean isNStraightHand(int[] hand, int groupSize) {
        if (hand.length % groupSize != 0) return false;
        TreeMap<Integer, Integer> cnt = new TreeMap<>();
        for (int c : hand) cnt.merge(c, 1, Integer::sum);
        for (int start : new ArrayList<>(cnt.keySet())) {
            int need = cnt.get(start);
            if (need == 0) continue;
            for (int c = start; c < start + groupSize; c++) {
                if (cnt.getOrDefault(c, 0) < need) return false;
                cnt.put(c, cnt.get(c) - need);
            }
        }
        return true;
    }
}`,
    pythonCode: `class Solution:
    def isNStraightHand(self, hand: list[int], groupSize: int) -> bool:
        if len(hand) % groupSize: return False
        cnt = Counter(hand)
        for start in sorted(cnt):
            need = cnt[start]
            if need == 0: continue
            for c in range(start, start + groupSize):
                if cnt[c] < need: return False
                cnt[c] -= need
        return True`,
    inputFields: [
      { key: "hand", label: "hand", type: "number-array", placeholder: "[1,2,3,6,2,3,4,7,8]" },
      { key: "groupSize", label: "groupSize", type: "number", placeholder: "3" },
    ],
    examples: [
      { name: "Valid Groups", inputLabel: "[1,2,3,6,2,3,4,7,8], k=3", input: { hand: [1, 2, 3, 6, 2, 3, 4, 7, 8], groupSize: 3 }, expectedOutput: true },
      { name: "Invalid Size", inputLabel: "[1,2,3,4,5], k=4", input: { hand: [1, 2, 3, 4, 5], groupSize: 4 }, expectedOutput: false },
    ],
    dryRunColumns: ["start", "need", "ok"],
    simulate: (input) => {
      const hand = arrOfNum(input.hand, [1, 2, 3, 6, 2, 3, 4, 7, 8]);
      const k = numVal(input.groupSize, 3);
      const sb = new StepBuilder();
      if (hand.length % k !== 0) {
        sb.add({ operation: "Length not divisible", javaLines: [3], pythonLines: [3], variables: { len: hand.length, k }, dataStructures: { array: hand }, explanation: `${hand.length} % ${k} ≠ 0 → false.`, output: false, isOutputStep: true });
        return sb.build();
      }
      const cnt = new Map<number, number>();
      for (const c of hand) cnt.set(c, (cnt.get(c) ?? 0) + 1);
      const keys = [...cnt.keys()].sort((a, b) => a - b);
      for (const start of keys) {
        const need = cnt.get(start) ?? 0;
        if (need === 0) continue;
        for (let c = start; c < start + k; c++) {
          if ((cnt.get(c) ?? 0) < need) {
            sb.add({ operation: `Missing card ${c}`, javaLines: [10], pythonLines: [9], variables: { start, missing: c }, dataStructures: { array: hand, map: Object.fromEntries(cnt) }, explanation: `Need ${need} of card ${c}, insufficient → false.`, output: false, isOutputStep: true });
            return sb.build();
          }
          cnt.set(c, (cnt.get(c) ?? 0) - need);
        }
        sb.add({ operation: `Form ${need}× [${start}..${start + k - 1}]`, javaLines: [9, 11], pythonLines: [8, 10], variables: { start, need }, dataStructures: { array: hand, map: Object.fromEntries(cnt), mapTitle: "remaining counts" }, explanation: `Formed ${need} straight(s) starting at ${start}.`, isIterationBoundary: true, dryRun: { start, need, ok: "true" } });
      }
      sb.add({ operation: "Return true", javaLines: [14], pythonLines: [11], variables: { result: true }, dataStructures: { array: hand, map: Object.fromEntries(cnt) }, explanation: "All cards grouped into valid straights.", output: true, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 649,
    slug: "dota2-senate",
    title: "Dota2 Senate",
    difficulty: "Medium",
    category: "greedy",
    pattern: "Two-Queue Round Simulation",
    visualizer: "queue",
    approachId: "dota2-queues",
    approachName: "Greedy Earliest-Opponent Ban",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    problem: "Senators from Radiant (R) and Dire (D) take turns banning another senator. Return which party wins with optimal play.",
    intuition: ["Store indices of R senators in queue rQ and D senators in queue dQ.", "Compare fronts: the smaller index acts first and bans the opponent.", "Re-enqueue the winner at index + n for the next round."],
    whyItWorks: "Always banning the opponent who would act earliest minimizes how many bans the enemy team gets.",
    commonMistake: ["Re-enqueueing at the same index breaks round-order fairness."],
    edgeCases: ["'RD' → 'Radiant'", "'RDD' → 'Dire'"],
    followUp: ["Does banning someone later ever help?", "No, delaying an enemy's ban never beats removing the soonest active enemy."],
    hint: "Pop r, d; smaller index re-enters its queue with +n.",
    javaCode: `class Solution {
    public String predictPartyVictory(String senate) {
        int n = senate.length();
        Deque<Integer> rQ = new ArrayDeque<>(), dQ = new ArrayDeque<>();
        for (int i = 0; i < n; i++)
            if (senate.charAt(i) == 'R') rQ.offer(i);
            else dQ.offer(i);
        while (!rQ.isEmpty() && !dQ.isEmpty()) {
            int r = rQ.poll(), d = dQ.poll();
            if (r < d) rQ.offer(r + n);
            else dQ.offer(d + n);
        }
        return rQ.isEmpty() ? "Dire" : "Radiant";
    }
}`,
    pythonCode: `class Solution:
    def predictPartyVictory(self, senate: str) -> str:
        n = len(senate)
        rQ = deque(i for i, c in enumerate(senate) if c == "R")
        dQ = deque(i for i, c in enumerate(senate) if c == "D")
        while rQ and dQ:
            r, d = rQ.popleft(), dQ.popleft()
            if r < d: rQ.append(r + n)
            else: dQ.append(d + n)
        return "Radiant" if rQ else "Dire"`,
    inputFields: [{ key: "senate", label: "senate", type: "string", placeholder: "RDD" }],
    examples: [
      { name: "Radiant Wins", inputLabel: '"RD"', input: { senate: "RD" }, expectedOutput: "Radiant" },
      { name: "Dire Wins", inputLabel: '"RDD"', input: { senate: "RDD" }, expectedOutput: "Dire" },
    ],
    dryRunColumns: ["R", "D", "ban"],
    simulate: (input) => {
      const s = strVal(input.senate, "RDD");
      const n = s.length;
      const rQ: number[] = [], dQ: number[] = [];
      for (let i = 0; i < n; i++) { if (s[i] === "R") rQ.push(i); else dQ.push(i); }
      const sb = new StepBuilder();
      while (rQ.length > 0 && dQ.length > 0) {
        const r = rQ.shift()!, d = dQ.shift()!;
        if (r < d) rQ.push(r + n); else dQ.push(d + n);
        sb.add({ operation: r < d ? `R@${r} bans D@${d}` : `D@${d} bans R@${r}`, javaLines: [9, 10, 11], pythonLines: [7, 8, 9], variables: { r, d }, dataStructures: { queue: [...rQ.map((x) => `R${x}`), ...dQ.map((x) => `D${x}`)], queueTitle: "active turn order" }, explanation: r < d ? `R(${r}) acts first, re-queues at ${r + n}.` : `D(${d}) acts first, re-queues at ${d + n}.`, isIterationBoundary: true, dryRun: { R: r, D: d, ban: r < d ? "D" : "R" } });
      }
      const ans = rQ.length > 0 ? "Radiant" : "Dire";
      sb.add({ operation: `Return "${ans}"`, javaLines: [13], pythonLines: [10], variables: { result: ans }, dataStructures: { queue: [] }, explanation: `${ans} eliminates the opposing party.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1899,
    slug: "merge-triplets-to-form-target-triplet",
    title: "Merge Triplets to Form Target Triplet",
    difficulty: "Medium",
    category: "greedy",
    pattern: "Greedy Filter & Max",
    visualizer: "array",
    approachId: "merge-triplets",
    approachName: "Skip Oversized & Match Coordinates",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "You may merge triplets by taking elementwise max. Return true if you can form target = [x, y, z].",
    intuition: ["Any triplet with a coordinate > target can NEVER be used.", "Among the valid triplets, track which target coordinates appear exactly.", "Return true iff all 3 coordinates (0, 1, 2) are matched."],
    whyItWorks: "Taking elementwise max is monotone — ignoring oversized triplets guarantees safe merging.",
    commonMistake: ["Including a triplet where two coords match target but the third exceeds it."],
    edgeCases: ["Target already exists in triplets → true"],
    followUp: ["Can we track just 3 booleans?", "Yes: ok0, ok1, ok2 avoid allocating any HashSet."],
    hint: "Skip triplet if t[k] > target[k]; otherwise mark matched coords.",
    javaCode: `class Solution {
    public boolean mergeTriplets(int[][] triplets, int[] target) {
        boolean a = false, b = false, c = false;
        for (int[] t : triplets) {
            if (t[0] > target[0] || t[1] > target[1] || t[2] > target[2]) continue;
            if (t[0] == target[0]) a = true;
            if (t[1] == target[1]) b = true;
            if (t[2] == target[2]) c = true;
        }
        return a && b && c;
    }
}`,
    pythonCode: `class Solution:
    def mergeTriplets(self, triplets: list[list[int]], target: list[int]) -> bool:
        a = b = c = False
        for x, y, z in triplets:
            if x > target[0] or y > target[1] or z > target[2]: continue
            a = a or x == target[0]
            b = b or y == target[1]
            c = c or z == target[2]
        return a and b and c`,
    inputFields: [
      { key: "triplets", label: "triplets JSON", type: "string", placeholder: "[[2,5,3],[1,8,4],[1,7,5]]" },
      { key: "target", label: "target", type: "number-array", placeholder: "[2,7,5]" },
    ],
    examples: [
      { name: "Example 1", inputLabel: "target=[2,7,5]", input: { triplets: [[2, 5, 3], [1, 8, 4], [1, 7, 5]], target: [2, 7, 5] }, expectedOutput: true },
      { name: "Impossible", inputLabel: "target=[3,4,5]", input: { triplets: [[3, 4, 5], [4, 5, 6]], target: [3, 2, 5] }, expectedOutput: false },
    ],
    dryRunColumns: ["triplet", "used", "matched"],
    simulate: (input) => {
      const triplets = parseJson<[number, number, number][]>(input.triplets, [[2, 5, 3], [1, 8, 4], [1, 7, 5]]);
      const target = arrOfNum(input.target, [2, 7, 5]);
      let a = false, b = false, c = false;
      const sb = new StepBuilder();
      for (const t of triplets) {
        const skip = t[0] > target[0] || t[1] > target[1] || t[2] > target[2];
        if (!skip) { if (t[0] === target[0]) a = true; if (t[1] === target[1]) b = true; if (t[2] === target[2]) c = true; }
        sb.add({ operation: skip ? `Skip [${t}]` : `Use [${t}]`, javaLines: [5, 6, 7, 8], pythonLines: [5, 6, 7, 8], variables: { a, b, c }, dataStructures: { array: target, arrayLabel: "target", map: { "x": a ? "✓" : "·", "y": b ? "✓" : "·", "z": c ? "✓" : "·" }, mapTitle: "matched" }, explanation: skip ? `[${t}] exceeds target in some slot.` : `Merged [${t}] → (${a},${b},${c}).`, isIterationBoundary: true, dryRun: { triplet: `[${t}]`, used: String(!skip), matched: `${+a}${+b}${+c}` } });
      }
      const ans = a && b && c;
      sb.add({ operation: `Return ${ans}`, javaLines: [10], pythonLines: [9], variables: { result: ans }, dataStructures: { array: target }, explanation: ans ? "All 3 target coordinates matched!" : "At least one target coordinate unreachable.", output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 763,
    slug: "partition-labels",
    title: "Partition Labels",
    difficulty: "Medium",
    category: "greedy",
    pattern: "Greedy Interval Closure",
    visualizer: "array",
    approachId: "partition-last-idx",
    approachName: "Last-Occurrence Greedy Cut",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Split s into as many parts as possible so each letter appears in at most one part. Return the part lengths.",
    intuition: ["Record last index of every character.", "Walk left to right, extending current partition end = max(end, last[s[i]]).", "When i == end, cut the partition and record its length."],
    whyItWorks: "Cutting at the earliest index where no seen character reappears guarantees maximum part count.",
    commonMistake: ["Recording end index instead of (end - start + 1) length."],
    edgeCases: ["All distinct chars 'abc' → [1,1,1]"],
    followUp: ["How does this connect to Merge Intervals?", "Each letter spans [first, last]; partition cuts are merged non-overlapping interval lengths."],
    hint: "Extend end = max(end, last[ch]); push length when i == end.",
    javaCode: `class Solution {
    public List<Integer> partitionLabels(String s) {
        int[] last = new int[26];
        for (int i = 0; i < s.length(); i++) last[s.charAt(i) - 'a'] = i;
        List<Integer> res = new ArrayList<>();
        int start = 0, end = 0;
        for (int i = 0; i < s.length(); i++) {
            end = Math.max(end, last[s.charAt(i) - 'a']);
            if (i == end) { res.add(end - start + 1); start = i + 1; }
        }
        return res;
    }
}`,
    pythonCode: `class Solution:
    def partitionLabels(self, s: str) -> list[int]:
        last = {c: i for i, c in enumerate(s)}
        res, start, end = [], 0, 0
        for i, c in enumerate(s):
            end = max(end, last[c])
            if i == end:
                res.append(end - start + 1)
                start = i + 1
        return res`,
    inputFields: [{ key: "s", label: "s", type: "string", placeholder: "ababcbacadefegdehijhklij" }],
    examples: [
      { name: "Example 1", inputLabel: '"ababcbacadefegdehijhklij"', input: { s: "ababcbacadefegdehijhklij" }, expectedOutput: [9, 7, 8] },
      { name: "Single Part", inputLabel: '"eccbbbbdec"', input: { s: "eccbbbbdec" }, expectedOutput: [10] },
    ],
    dryRunColumns: ["cut", "len", "ans"],
    simulate: (input) => {
      const s = strVal(input.s, "ababcbacadefegdehijhklij");
      const last: Record<string, number> = {};
      for (let i = 0; i < s.length; i++) last[s[i]] = i;
      const res: number[] = [];
      let start = 0, end = 0;
      const sb = new StepBuilder();
      for (let i = 0; i < s.length; i++) {
        end = Math.max(end, last[s[i]]);
        if (i === end) {
          res.push(end - start + 1);
          sb.add({ operation: `Cut "${s.slice(start, end + 1)}"`, javaLines: [8, 9], pythonLines: [6, 7, 8, 9], variables: { start, end, len: end - start + 1 }, pointers: { start, end }, dataStructures: { array: s.split(""), windowRange: [start, end], ans: [...res] }, highlights: [{ target: "array", key: end, color: "green" }], explanation: `All chars in [${start}..${end}] finish here. Length = ${end - start + 1}.`, isIterationBoundary: true, dryRun: { cut: `${start}..${end}`, len: end - start + 1, ans: JSON.stringify(res) } });
          start = i + 1;
        }
      }
      sb.add({ operation: "Return lengths", javaLines: [11], pythonLines: [10], variables: { result: res }, dataStructures: { array: s.split(""), ans: res }, explanation: `Partition lengths: [${res.join(", ")}].`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 678,
    slug: "valid-parenthesis-string",
    title: "Valid Parenthesis String",
    difficulty: "Medium",
    category: "greedy",
    pattern: "Greedy Open-Count Range",
    visualizer: "array",
    approachId: "valid-paren-range",
    approachName: "Track [low, high] Open Balance",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Given '(', ')', and '*' (which can be '(', ')', or empty), return true if the string can be valid.",
    intuition: ["Maintain the possible range [low, high] of unmatched '(' counts.", "On '*', low decreases (treat as ')') and high increases (treat as '(').", "Clamp low >= 0; fail immediately if high < 0. End requires low == 0."],
    whyItWorks: "Every intermediate prefix keeps all reachable open counts inside the contiguous interval [low, high].",
    commonMistake: ["Not clamping low to 0 when '*' acts as empty string."],
    edgeCases: ["'(*))' → true", "')(' → false"],
    followUp: ["Why not recursion/DP?", "Range tracking eliminates the O(n²) state table."],
    hint: "If high < 0 return false; clamp low = max(0, low); finally check low == 0.",
    javaCode: `class Solution {
    public boolean checkValidString(String s) {
        int low = 0, high = 0;
        for (char c : s.toCharArray()) {
            low += c == '(' ? 1 : -1;
            high += c == ')' ? -1 : 1;
            if (high < 0) return false;
            low = Math.max(low, 0);
        }
        return low == 0;
    }
}`,
    pythonCode: `class Solution:
    def checkValidString(self, s: str) -> bool:
        low = high = 0
        for c in s:
            low += 1 if c == "(" else -1
            high += -1 if c == ")" else 1
            if high < 0: return False
            low = max(low, 0)
        return low == 0`,
    inputFields: [{ key: "s", label: "s", type: "string", placeholder: "(*))" }],
    examples: [
      { name: "Example 1", inputLabel: '"(*)"', input: { s: "(*)" }, expectedOutput: true },
      { name: "Example 2", inputLabel: '"(*))"', input: { s: "(*))" }, expectedOutput: true },
      { name: "Too Many )", inputLabel: '")("', input: { s: ")(" }, expectedOutput: false },
    ],
    dryRunColumns: ["ch", "low", "high"],
    simulate: (input) => {
      const s = strVal(input.s, "(*))");
      let low = 0, high = 0;
      const sb = new StepBuilder();
      for (let i = 0; i < s.length; i++) {
        const c = s[i];
        low += c === "(" ? 1 : -1;
        high += c === ")" ? -1 : 1;
        const fail = high < 0;
        low = Math.max(0, low);
        sb.add({ operation: `'${c}' → [${low}, ${high}]`, javaLines: [5, 6, 7, 8], pythonLines: [5, 6, 7, 8], variables: { i, c, low, high }, pointers: { i }, dataStructures: { array: s.split(""), arrayLabel: "s" }, highlights: [{ target: "array", key: i, color: fail ? "red" : "blue" }], explanation: fail ? `high < 0: unmatched ')' → false.` : `Open count range is [${low}, ${high}].`, isIterationBoundary: true, dryRun: { ch: c, low, high }, ...(fail ? { output: false, isOutputStep: true } : {}) });
        if (fail) return sb.build();
      }
      const ans = low === 0;
      sb.add({ operation: `Return ${ans}`, javaLines: [10], pythonLines: [9], variables: { result: ans, low }, dataStructures: { array: s.split("") }, explanation: `Final low=${low} → ${ans}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  // ── Intervals (+5) ──
  makeNCProblem({
    id: 252,
    slug: "meeting-rooms",
    title: "Meeting Rooms",
    difficulty: "Easy",
    category: "intervals",
    pattern: "Sort & Check Overlap",
    visualizer: "array",
    approachId: "sort-overlap",
    approachName: "Sort by Start Time",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(1)",
    problem: "Given meeting time intervals [start, end], return true if one person can attend all meetings without overlap.",
    intuition: ["Sort intervals by start time.", "Check each adjacent pair: if next.start < prev.end, they overlap → false.", "Back-to-back meetings (next.start == prev.end) are allowed."],
    whyItWorks: "After sorting by start, any overlap must exist between at least one consecutive pair.",
    commonMistake: ["Using <= instead of strict < rejects valid touching intervals like [1,2],[2,3]."],
    edgeCases: ["Empty list → true", "Single meeting → true"],
    followUp: ["What if you need minimum rooms?", "See Meeting Rooms II (#253)."],
    hint: "Sort by start; return false if intervals[i][0] < intervals[i-1][1].",
    javaCode: `class Solution {
    public boolean canAttendMeetings(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
        for (int i = 1; i < intervals.length; i++) {
            if (intervals[i][0] < intervals[i - 1][1]) return false;
        }
        return true;
    }
}`,
    pythonCode: `class Solution:
    def canAttendMeetings(self, intervals: list[list[int]]) -> bool:
        intervals.sort(key=lambda x: x[0])
        for i in range(1, len(intervals)):
            if intervals[i][0] < intervals[i - 1][1]: return False
        return True`,
    inputFields: [{ key: "intervals", label: "intervals JSON", type: "string", placeholder: "[[0,30],[5,10],[15,20]]" }],
    examples: [
      { name: "Overlap", inputLabel: "[[0,30],[5,10],[15,20]]", input: { intervals: [[0, 30], [5, 10], [15, 20]] }, expectedOutput: false },
      { name: "No Overlap", inputLabel: "[[7,10],[2,4]]", input: { intervals: [[7, 10], [2, 4]] }, expectedOutput: true },
    ],
    dryRunColumns: ["pair", "overlap"],
    simulate: (input) => {
      const ivs = parseJson<[number, number][]>(input.intervals, [[0, 30], [5, 10], [15, 20]]).map((x) => [...x] as [number, number]).sort((a, b) => a[0] - b[0]);
      const bars = ivs.map(([start, end], i) => ({ id: `m${i}`, start, end, label: `[${start},${end}]`, status: "default" as const }));
      const sb = new StepBuilder();
      for (let i = 1; i < ivs.length; i++) {
        const hit = ivs[i][0] < ivs[i - 1][1];
        sb.add({ operation: `Check [${ivs[i - 1]}] vs [${ivs[i]}]`, javaLines: [5], pythonLines: [5], variables: { prevEnd: ivs[i - 1][1], curStart: ivs[i][0], overlap: hit }, dataStructures: { timeline: { title: "Sorted Meetings", bars: bars.map((b, idx) => ({ ...b, status: idx === i ? (hit ? "skipped" : "merged") : idx === i - 1 ? "active" : "default" })), formula: `${ivs[i][0]} < ${ivs[i - 1][1]} → ${hit}` } }, explanation: hit ? `Overlap detected! ${ivs[i][0]} < ${ivs[i - 1][1]}.` : `Safe transition: ${ivs[i][0]} ≥ ${ivs[i - 1][1]}.`, isIterationBoundary: true, dryRun: { pair: `${i - 1}/${i}`, overlap: String(hit) }, ...(hit ? { output: false, isOutputStep: true } : {}) });
        if (hit) return sb.build();
      }
      sb.add({ operation: "Return true", javaLines: [7], pythonLines: [6], variables: { result: true }, dataStructures: { timeline: { title: "No Conflicts", bars: bars.map((b) => ({ ...b, status: "merged" })) } }, explanation: "All meetings can be attended without overlap.", output: true, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 435,
    slug: "non-overlapping-intervals",
    title: "Non-overlapping Intervals",
    difficulty: "Medium",
    category: "intervals",
    pattern: "Greedy Earliest End",
    visualizer: "array",
    approachId: "greedy-end-drop",
    approachName: "Sort by End Time & Keep Earliest",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(1)",
    problem: "Return the minimum number of intervals to remove so the rest do not overlap.",
    intuition: ["Sort intervals by end time.", "Keep the first interval; for each next interval, if start >= prevEnd keep it and update prevEnd.", "Otherwise it overlaps — drop it and increment removals."],
    whyItWorks: "Always keeping the interval that finishes earliest leaves maximum room for all future intervals.",
    commonMistake: ["Sorting by start time without dropping the later-ending interval."],
    edgeCases: ["Touching endpoints [1,2],[2,3] do NOT overlap"],
    followUp: ["Equivalent formulation?", "n − maximum number of non-overlapping intervals."],
    hint: "Sort by end; count overlaps where start < prevEnd.",
    javaCode: `class Solution {
    public int eraseOverlapIntervals(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[1], b[1]));
        int prevEnd = intervals[0][1], removed = 0;
        for (int i = 1; i < intervals.length; i++) {
            if (intervals[i][0] < prevEnd) removed++;
            else prevEnd = intervals[i][1];
        }
        return removed;
    }
}`,
    pythonCode: `class Solution:
    def eraseOverlapIntervals(self, intervals: list[list[int]]) -> int:
        intervals.sort(key=lambda x: x[1])
        prev_end, removed = intervals[0][1], 0
        for s, e in intervals[1:]:
            if s < prev_end: removed += 1
            else: prev_end = e
        return removed`,
    inputFields: [{ key: "intervals", label: "intervals JSON", type: "string", placeholder: "[[1,2],[2,3],[3,4],[1,3]]" }],
    examples: [
      { name: "Example 1", inputLabel: "[[1,2],[2,3],[3,4],[1,3]]", input: { intervals: [[1, 2], [2, 3], [3, 4], [1, 3]] }, expectedOutput: 1 },
      { name: "Duplicates", inputLabel: "[[1,2],[1,2],[1,2]]", input: { intervals: [[1, 2], [1, 2], [1, 2]] }, expectedOutput: 2 },
    ],
    dryRunColumns: ["iv", "action", "removed"],
    simulate: (input) => {
      const ivs = parseJson<[number, number][]>(input.intervals, [[1, 2], [2, 3], [3, 4], [1, 3]]).map((x) => [...x] as [number, number]).sort((a, b) => a[1] - b[1]);
      let prevEnd = ivs[0][1], removed = 0;
      const kept: [number, number][] = [ivs[0]];
      const bars: { id: string; start: number; end: number; label: string; status: "default" | "merged" | "skipped" }[] = ivs.map(([start, end], i) => ({ id: `iv${i}`, start, end, label: `[${start},${end}]`, status: i === 0 ? "merged" : "default" }));
      const sb = new StepBuilder();
      for (let i = 1; i < ivs.length; i++) {
        const drop = ivs[i][0] < prevEnd;
        if (drop) { removed++; bars[i].status = "skipped"; }
        else { prevEnd = ivs[i][1]; kept.push(ivs[i]); bars[i].status = "merged"; }
        sb.add({ operation: drop ? `Drop [${ivs[i]}]` : `Keep [${ivs[i]}]`, javaLines: [6, 7], pythonLines: [6, 7], variables: { prevEnd, removed }, dataStructures: { timeline: { title: "Sorted by End Time", bars: bars.map((b) => ({ ...b })), merged: kept.map(([s, e], k) => ({ id: `k${k}`, start: s, end: e, status: "merged" as const })), formula: `removed = ${removed}` } }, explanation: drop ? `Start ${ivs[i][0]} < prevEnd ${prevEnd} → remove.` : `Keep [${ivs[i]}], prevEnd=${prevEnd}.`, isIterationBoundary: true, dryRun: { iv: `[${ivs[i]}]`, action: drop ? "drop" : "keep", removed } });
      }
      sb.add({ operation: `Return ${removed}`, javaLines: [9], pythonLines: [8], variables: { result: removed }, dataStructures: { timeline: { title: "Kept Schedule", bars: bars.map((b) => ({ ...b })) } }, explanation: `Minimum removals needed: ${removed}.`, output: removed, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 253,
    slug: "meeting-rooms-ii",
    title: "Meeting Rooms II",
    difficulty: "Medium",
    category: "intervals",
    pattern: "Min-Heap / Sweep Line",
    visualizer: "heap",
    approachId: "rooms-ii-heap",
    approachName: "End-Time Min Heap",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    problem: "Return the minimum number of conference rooms required to host all meetings.",
    intuition: ["Sort meetings by start time.", "Keep a min-heap of end times of ongoing meetings.", "If earliest ending room frees up (heap[0] <= start), reuse it; otherwise allocate a new room."],
    whyItWorks: "Reusing the earliest freed room minimizes peak simultaneous room count.",
    commonMistake: ["Using strict < instead of <= fails to reuse rooms for back-to-back meetings."],
    edgeCases: ["Touching meetings [1,5],[5,10] → 1 room"],
    followUp: ["Alternative to heap?", "Sort starts[] and ends[] separately and sweep two pointers."],
    hint: "If minHeap.peek() <= start, poll() before offering end.",
    javaCode: `class Solution {
    public int minMeetingRooms(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int[] iv : intervals) {
            if (!pq.isEmpty() && pq.peek() <= iv[0]) pq.poll();
            pq.offer(iv[1]);
        }
        return pq.size();
    }
}`,
    pythonCode: `class Solution:
    def minMeetingRooms(self, intervals: list[list[int]]) -> int:
        intervals.sort(key=lambda x: x[0])
        pq: list[int] = []
        for s, e in intervals:
            if pq and pq[0] <= s: heapq.heappop(pq)
            heapq.heappush(pq, e)
        return len(pq)`,
    inputFields: [{ key: "intervals", label: "intervals JSON", type: "string", placeholder: "[[0,30],[5,10],[15,20]]" }],
    examples: [
      { name: "Example 1", inputLabel: "[[0,30],[5,10],[15,20]]", input: { intervals: [[0, 30], [5, 10], [15, 20]] }, expectedOutput: 2 },
      { name: "1 Room", inputLabel: "[[7,10],[2,4]]", input: { intervals: [[7, 10], [2, 4]] }, expectedOutput: 1 },
    ],
    dryRunColumns: ["meeting", "rooms", "heap"],
    simulate: (input) => {
      const ivs = parseJson<[number, number][]>(input.intervals, [[0, 30], [5, 10], [15, 20]]).map((x) => [...x] as [number, number]).sort((a, b) => a[0] - b[0]);
      const pq: number[] = [];
      const sb = new StepBuilder();
      for (const [s, e] of ivs) {
        pq.sort((a, b) => a - b);
        const reused = pq.length > 0 && pq[0] <= s;
        if (reused) pq.shift();
        pq.push(e);
        pq.sort((a, b) => a - b);
        sb.add({ operation: reused ? `Reuse room for [${s},${e}]` : `New room for [${s},${e}]`, javaLines: [6, 7], pythonLines: [6, 7], variables: { start: s, end: e, rooms: pq.length }, dataStructures: { heap: [...pq], heapTitle: "end-time min-heap", timeline: { title: "Meetings", bars: ivs.map(([a, b], i) => ({ id: `m${i}`, start: a, end: b, label: `[${a},${b}]`, status: a === s && b === e ? "active" as const : "default" as const })) } }, explanation: reused ? `Reused room freeing at ≤ ${s}. Active rooms: ${pq.length}.` : `No free room; opened room #${pq.length}.`, isIterationBoundary: true, dryRun: { meeting: `[${s},${e}]`, rooms: pq.length, heap: JSON.stringify(pq) } });
      }
      sb.add({ operation: `Return ${pq.length}`, javaLines: [9], pythonLines: [8], variables: { result: pq.length }, dataStructures: { heap: [...pq] }, explanation: `Minimum rooms required: ${pq.length}.`, output: pq.length, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1851,
    slug: "minimum-interval-to-include-each-query",
    title: "Minimum Interval to Include Each Query",
    difficulty: "Hard",
    category: "intervals",
    pattern: "Offline Sort + Min-Heap",
    visualizer: "heap",
    approachId: "min-iv-query-heap",
    approachName: "Sorted Queries + Length Min-Heap",
    timeComplexity: "O((n + q) log n)",
    spaceComplexity: "O(n + q)",
    problem: "For each query q, return the size (r - l + 1) of the smallest interval covering q, or -1.",
    intuition: ["Sort intervals by left endpoint and queries ascending (keeping original index).", "Push all intervals with l <= q into a min-heap ordered by size.", "Pop expired intervals whose r < q; heap top is the smallest valid interval!"],
    whyItWorks: "Processing queries left-to-right ensures every interval enters and leaves the heap at most once.",
    commonMistake: ["Forgetting to map answers back to original unsorted query order."],
    edgeCases: ["Query outside all intervals → -1"],
    followUp: ["Alternative data structure?", "Union-Find jumping over filled sorted query slots."],
    hint: "Push [len, end] for l <= q; pop while end < q; peek length.",
    javaCode: `class Solution {
    public int[] minInterval(int[][] intervals, int[] queries) {
        Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
        int[][] qs = new int[queries.length][2];
        for (int i = 0; i < queries.length; i++) qs[i] = new int[]{queries[i], i};
        Arrays.sort(qs, (a, b) -> a[0] - b[0]);
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[0] - b[0]);
        int[] ans = new int[queries.length];
        int i = 0;
        for (int[] qr : qs) {
            while (i < intervals.length && intervals[i][0] <= qr[0]) {
                pq.offer(new int[]{intervals[i][1] - intervals[i][0] + 1, intervals[i][1]});
                i++;
            }
            while (!pq.isEmpty() && pq.peek()[1] < qr[0]) pq.poll();
            ans[qr[1]] = pq.isEmpty() ? -1 : pq.peek()[0];
        }
        return ans;
    }
}`,
    pythonCode: `class Solution:
    def minInterval(self, intervals: list[list[int]], queries: list[int]) -> list[int]:
        intervals.sort()
        pq: list[tuple[int, int]] = []
        ans: dict[int, int] = {}
        i = 0
        for q in sorted(queries):
            while i < len(intervals) and intervals[i][0] <= q:
                l, r = intervals[i]
                heapq.heappush(pq, (r - l + 1, r))
                i += 1
            while pq and pq[0][1] < q: heapq.heappop(pq)
            ans[q] = pq[0][0] if pq else -1
        return [ans[q] for q in queries]`,
    inputFields: [
      { key: "intervals", label: "intervals JSON", type: "string", placeholder: "[[1,4],[2,4],[3,6],[4,4]]" },
      { key: "queries", label: "queries", type: "number-array", placeholder: "[2,3,4,5]" },
    ],
    examples: [{ name: "Example 1", inputLabel: "4 intervals, [2,3,4,5]", input: { intervals: [[1, 4], [2, 4], [3, 6], [4, 4]], queries: [2, 3, 4, 5] }, expectedOutput: [3, 3, 1, 4] }],
    dryRunColumns: ["q", "best", "heapTop"],
    simulate: (input) => {
      const ivs = parseJson<[number, number][]>(input.intervals, [[1, 4], [2, 4], [3, 6], [4, 4]]).map((x) => [...x] as [number, number]).sort((a, b) => a[0] - b[0]);
      const queries = arrOfNum(input.queries, [2, 3, 4, 5]);
      const qs = queries.map((q, idx) => [q, idx]).sort((a, b) => a[0] - b[0]);
      const pq: [number, number][] = [];
      const ans = new Array(queries.length).fill(-1);
      let i = 0;
      const sb = new StepBuilder();
      for (const [q, idx] of qs) {
        while (i < ivs.length && ivs[i][0] <= q) { pq.push([ivs[i][1] - ivs[i][0] + 1, ivs[i][1]]); i++; }
        pq.sort((a, b) => a[0] - b[0]);
        while (pq.length > 0 && pq[0][1] < q) { pq.shift(); pq.sort((a, b) => a[0] - b[0]); }
        ans[idx] = pq.length > 0 ? pq[0][0] : -1;
        sb.add({ operation: `q=${q} → ${ans[idx]}`, javaLines: [15, 16], pythonLines: [12, 13], variables: { q, answer: ans[idx] }, dataStructures: { heap: pq.map(([len, r]) => `len=${len},r=${r}`), ans: [...ans] }, explanation: `Smallest covering interval for query ${q} has size ${ans[idx]}.`, isIterationBoundary: true, dryRun: { q, best: ans[idx], heapTop: pq.length > 0 ? pq[0][0] : -1 } });
      }
      sb.add({ operation: "Return answers", javaLines: [18], pythonLines: [14], variables: { result: ans }, dataStructures: { ans }, explanation: `Query results: [${ans.join(", ")}].`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 2402,
    slug: "meeting-rooms-iii",
    title: "Meeting Rooms III",
    difficulty: "Hard",
    category: "intervals",
    pattern: "Dual Min-Heaps Simulation",
    visualizer: "heap",
    approachId: "rooms-iii-heaps",
    approachName: "Free + Busy Room Heaps",
    timeComplexity: "O(m log n)",
    spaceComplexity: "O(n)",
    problem: "Assign meetings to n rooms (lowest index free room wins; delay if all busy keeping duration). Return the room hosting the most meetings.",
    intuition: ["Sort meetings by start time.", "Keep two min-heaps: free (by room id) and busy (by [endTime, roomId]).", "Move all finished rooms back to free; if none free, pop earliest busy room and shift end time."],
    whyItWorks: "Dual heaps always select the lowest-numbered free room or earliest-finishing delayed room in O(log n).",
    commonMistake: ["Using 32-bit int for delayed end times (use long in Java)."],
    edgeCases: ["Tie in meeting count → return smallest room index"],
    followUp: ["Why not a single heap?", "Free rooms tie-break by room number while busy rooms order by end time."],
    hint: "Pop busy rooms with end <= start into free heap before assigning.",
    javaCode: `class Solution {
    public int mostBooked(int n, int[][] meetings) {
        Arrays.sort(meetings, (a, b) -> a[0] - b[0]);
        PriorityQueue<Integer> free = new PriorityQueue<>();
        for (int i = 0; i < n; i++) free.offer(i);
        PriorityQueue<long[]> busy = new PriorityQueue<>((a, b) -> a[0] != b[0] ? Long.compare(a[0], b[0]) : Long.compare(a[1], b[1]));
        int[] count = new int[n];
        for (int[] m : meetings) {
            while (!busy.isEmpty() && busy.peek()[0] <= m[0]) free.offer((int) busy.poll()[1]);
            if (!free.isEmpty()) {
                int r = free.poll(); count[r]++; busy.offer(new long[]{m[1], r});
            } else {
                long[] ear = busy.poll(); count[(int) ear[1]]++;
                busy.offer(new long[]{ear[0] + (m[1] - m[0]), ear[1]});
            }
        }
        int best = 0;
        for (int i = 1; i < n; i++) if (count[i] > count[best]) best = i;
        return best;
    }
}`,
    pythonCode: `class Solution:
    def mostBooked(self, n: int, meetings: list[list[int]]) -> int:
        meetings.sort()
        free = list(range(n))
        busy: list[tuple[int, int]] = []
        count = [0] * n
        for s, e in meetings:
            while busy and busy[0][0] <= s:
                heapq.heappush(free, heapq.heappop(busy)[1])
            if free:
                r = heapq.heappop(free)
                heapq.heappush(busy, (e, r))
            else:
                end, r = heapq.heappop(busy)
                heapq.heappush(busy, (end + e - s, r))
            count[r] += 1
        return count.index(max(count))`,
    inputFields: [
      { key: "n", label: "n", type: "number", placeholder: "2" },
      { key: "meetings", label: "meetings JSON", type: "string", placeholder: "[[0,10],[1,5],[2,7],[3,4]]" },
    ],
    examples: [{ name: "Example 1", inputLabel: "n=2, 4 meetings", input: { n: 2, meetings: [[0, 10], [1, 5], [2, 7], [3, 4]] }, expectedOutput: 0 }],
    dryRunColumns: ["meeting", "room", "end"],
    simulate: (input) => {
      const n = numVal(input.n, 2);
      const meetings = parseJson<[number, number][]>(input.meetings, [[0, 10], [1, 5], [2, 7], [3, 4]]).map((x) => [...x] as [number, number]).sort((a, b) => a[0] - b[0]);
      const free = Array.from({ length: n }, (_, i) => i);
      const busy: [number, number][] = [];
      const count = new Array(n).fill(0);
      const sb = new StepBuilder();
      for (const [s, e] of meetings) {
        busy.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        while (busy.length > 0 && busy[0][0] <= s) { free.push(busy.shift()![1]); }
        free.sort((a, b) => a - b);
        let r: number, end: number;
        if (free.length > 0) { r = free.shift()!; end = e; }
        else { const ear = busy.shift()!; r = ear[1]; end = ear[0] + (e - s); }
        busy.push([end, r]);
        count[r]++;
        sb.add({ operation: `[${s},${e}] → room ${r}`, javaLines: [11, 13, 14], pythonLines: [11, 12, 14, 15], variables: { room: r, end }, dataStructures: { array: [...count], arrayLabel: "bookings", heap: busy.map(([t, rm]) => `r${rm}@${t}`), heapTitle: "busy rooms" }, explanation: `Assigned [${s},${e}] to room ${r}, ending at ${end}.`, isIterationBoundary: true, dryRun: { meeting: `[${s},${e}]`, room: r, end } });
      }
      const best = count.indexOf(Math.max(...count));
      sb.add({ operation: `Return room ${best}`, javaLines: [19], pythonLines: [17], variables: { result: best, count }, dataStructures: { array: count }, explanation: `Room ${best} hosted the most meetings (${count[best]}).`, output: best, isOutputStep: true });
      return sb.build();
    },
  }),

  // ── Math & Geometry (+6) ──
  makeNCProblem({
    id: 168,
    slug: "excel-sheet-column-title",
    title: "Excel Sheet Column Title",
    difficulty: "Easy",
    category: "math",
    pattern: "Bijective Base-26",
    visualizer: "array",
    approachId: "base-26-bijective",
    approachName: "Decrement-Then-Mod Base 26",
    timeComplexity: "O(log26 n)",
    spaceComplexity: "O(1)",
    problem: "Convert a positive column number (1→A, 26→Z, 27→AA) into its Excel column title string.",
    intuition: ["Excel columns have NO zero digit (1..26 instead of 0..25).", "Subtract 1 before taking % 26 and / 26.", "Prepend char('A' + rem) until n == 0."],
    whyItWorks: "Decrementing shifts [1..26] down to standard [0..25] modular arithmetic at every digit place.",
    commonMistake: ["Forgetting n-- causes 26 to map to 'A' followed by remainder errors."],
    edgeCases: ["26 → 'Z'", "28 → 'AB'", "701 → 'ZY'"],
    followUp: ["Inverse operation?", "Excel Sheet Column Number (#171) multiplies by 26 and adds (ch - 'A' + 1)."],
    hint: "While n > 0: n--; prepend ('A' + n % 26); n /= 26.",
    javaCode: `class Solution {
    public String convertToTitle(int n) {
        StringBuilder sb = new StringBuilder();
        while (n > 0) {
            n--;
            sb.append((char) ('A' + n % 26));
            n /= 26;
        }
        return sb.reverse().toString();
    }
}`,
    pythonCode: `class Solution:
    def convertToTitle(self, n: int) -> str:
        chars = []
        while n > 0:
            n -= 1
            chars.append(chr(ord("A") + n % 26))
            n //= 26
        return "".join(reversed(chars))`,
    inputFields: [{ key: "n", label: "columnNumber", type: "number", placeholder: "701" }],
    examples: [
      { name: "n = 1", inputLabel: "1", input: { n: 1 }, expectedOutput: "A" },
      { name: "n = 28", inputLabel: "28", input: { n: 28 }, expectedOutput: "AB" },
      { name: "n = 701", inputLabel: "701", input: { n: 701 }, expectedOutput: "ZY" },
    ],
    dryRunColumns: ["n", "rem", "char"],
    simulate: (input) => {
      let n = numVal(input.n, 701);
      const chars: string[] = [];
      const sb = new StepBuilder();
      while (n > 0) {
        n--;
        const rem = n % 26;
        const ch = String.fromCharCode(65 + rem);
        chars.unshift(ch);
        n = Math.floor(n / 26);
        sb.add({ operation: `Emit '${ch}'`, javaLines: [5, 6, 7], pythonLines: [5, 6, 7], variables: { rem, ch, nextN: n }, dataStructures: { ans: chars.join("") }, explanation: `Digit '${ch}' (rem ${rem}), remaining n = ${n}.`, isIterationBoundary: true, dryRun: { n, rem, char: ch } });
      }
      const ans = chars.join("");
      sb.add({ operation: `Return "${ans}"`, javaLines: [9], pythonLines: [8], variables: { result: ans }, dataStructures: { ans }, explanation: `Column title is "${ans}".`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1071,
    slug: "greatest-common-divisor-of-strings",
    title: "Greatest Common Divisor of Strings",
    difficulty: "Easy",
    category: "math",
    pattern: "Euclidean GCD + Concatenation Test",
    visualizer: "array",
    approachId: "str-gcd",
    approachName: "Concatenation Equality + GCD Length",
    timeComplexity: "O(m + n)",
    spaceComplexity: "O(m + n)",
    problem: "Return the largest string x that repeats to form both str1 and str2, or '' if none exists.",
    intuition: ["A common divisor string exists iff str1 + str2 == str2 + str1.", "If it exists, its length is simply gcd(len(str1), len(str2)).", "Return str1.substring(0, g)."],
    whyItWorks: "Commutative concatenation implies both strings are multiples of a common primitive period.",
    commonMistake: ["Returning prefix of length gcd without verifying str1 + str2 == str2 + str1."],
    edgeCases: ["'LEET' & 'CODE' → ''"],
    followUp: ["How to compute gcd without recursion?", "Iterative Euclidean loop while b != 0."],
    hint: "If str1+str2 != str2+str1 return ''; else return str1[0..gcd(m,n)].",
    javaCode: `class Solution {
    public String gcdOfStrings(String str1, String str2) {
        if (!(str1 + str2).equals(str2 + str1)) return "";
        int g = gcd(str1.length(), str2.length());
        return str1.substring(0, g);
    }
    private int gcd(int a, int b) {
        return b == 0 ? a : gcd(b, a % b);
    }
}`,
    pythonCode: `class Solution:
    def gcdOfStrings(self, str1: str, str2: str) -> str:
        if str1 + str2 != str2 + str1: return ""
        return str1[:math.gcd(len(str1), len(str2))]`,
    inputFields: [
      { key: "str1", label: "str1", type: "string", placeholder: "ABCABC" },
      { key: "str2", label: "str2", type: "string", placeholder: "ABC" },
    ],
    examples: [
      { name: "Divisible", inputLabel: '"ABCABC", "ABC"', input: { str1: "ABCABC", str2: "ABC" }, expectedOutput: "ABC" },
      { name: "No Common", inputLabel: '"LEET", "CODE"', input: { str1: "LEET", str2: "CODE" }, expectedOutput: "" },
    ],
    dryRunColumns: ["check", "result"],
    simulate: (input) => {
      const s1 = strVal(input.str1, "ABCABC"), s2 = strVal(input.str2, "ABC");
      const same = s1 + s2 === s2 + s1;
      const sb = new StepBuilder();
      sb.add({ operation: `Compare s1+s2 vs s2+s1`, javaLines: [3], pythonLines: [3], variables: { s1s2: s1 + s2, s2s1: s2 + s1, same }, dataStructures: { array: [s1 + s2, s2 + s1], arrayLabel: "concatenation" }, highlights: [{ target: "array", key: 0, color: same ? "green" : "red" }, { target: "array", key: 1, color: same ? "green" : "red" }], explanation: same ? `"${s1 + s2}" == "${s2 + s1}" — shared period exists.` : `"${s1 + s2}" != "${s2 + s1}" — no common divisor.`, dryRun: { check: "concat", result: String(same) } });
      if (!same) {
        sb.add({ operation: 'Return ""', javaLines: [3], pythonLines: [3], variables: { result: "" }, dataStructures: { array: [s1, s2] }, explanation: "Strings do not share a repeating base period → ''.", output: "", isOutputStep: true, dryRun: { check: "return", result: '""' } });
        return sb.build();
      }
      let a = s1.length, b = s2.length;
      while (b !== 0) {
        const rem = a % b;
        sb.add({ operation: `gcd(${a}, ${b}) → gcd(${b}, ${rem})`, javaLines: [4, 7, 8], pythonLines: [4], variables: { a, b, rem }, dataStructures: { array: s1.split(""), arrayLabel: "str1" }, explanation: `Euclidean step: ${a} % ${b} = ${rem}.`, isIterationBoundary: true, dryRun: { check: `gcd(${a},${b})`, result: String(rem) } });
        a = b;
        b = rem;
      }
      const g = a;
      const ans = s1.slice(0, g);
      sb.add({ operation: `Slice s1[0..${g}) = "${ans}"`, javaLines: [5], pythonLines: [4], variables: { g, result: ans }, dataStructures: { array: s1.split(""), windowRange: [0, g - 1], ans }, explanation: `Shared repeating unit of length ${g} is "${ans}".`, output: ans, isOutputStep: true, dryRun: { check: "slice", result: ans } });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 867,
    slug: "transpose-matrix",
    title: "Transpose Matrix",
    difficulty: "Easy",
    category: "math",
    pattern: "Matrix Coordinate Swap",
    visualizer: "matrix",
    approachId: "matrix-transpose",
    approachName: "Out-of-Place (r,c) → (c,r)",
    timeComplexity: "O(m · n)",
    spaceComplexity: "O(m · n)",
    problem: "Return the transpose of an m × n matrix by flipping it across its main diagonal.",
    intuition: ["Allocate an n × m result matrix (note dimensions swap!).", "Copy matrix[r][c] into out[c][r]."],
    whyItWorks: "Every row r becomes column r in the transposed matrix.",
    commonMistake: ["Attempting in-place swap on non-square matrices."],
    edgeCases: ["1×3 row becomes 3×1 column"],
    followUp: ["When can you transpose in place?", "Only when the matrix is square (m == n)."],
    hint: "res[c][r] = matrix[r][c].",
    javaCode: `class Solution {
    public int[][] transpose(int[][] matrix) {
        int m = matrix.length, n = matrix[0].length;
        int[][] res = new int[n][m];
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                res[c][r] = matrix[r][c];
        return res;
    }
}`,
    pythonCode: `class Solution:
    def transpose(self, matrix: list[list[int]]) -> list[list[int]]:
        return [list(col) for col in zip(*matrix)]`,
    inputFields: [{ key: "matrix", label: "matrix JSON", type: "string", placeholder: "[[1,2,3],[4,5,6]]" }],
    examples: [{ name: "2×3 → 3×2", inputLabel: "[[1,2,3],[4,5,6]]", input: { matrix: [[1, 2, 3], [4, 5, 6]] }, expectedOutput: [[1, 4], [2, 5], [3, 6]] }],
    dryRunColumns: ["src", "dst", "val"],
    simulate: (input) => {
      const mat = parseJson<number[][]>(input.matrix, [[1, 2, 3], [4, 5, 6]]);
      const m = mat.length, n = mat[0].length;
      const res = Array.from({ length: n }, () => new Array(m).fill(0));
      const sb = new StepBuilder();
      for (let r = 0; r < m; r++) {
        for (let c = 0; c < n; c++) {
          res[c][r] = mat[r][c];
          sb.add({ operation: `res[${c}][${r}] = ${mat[r][c]}`, javaLines: [7], pythonLines: [3], variables: { r, c, val: mat[r][c] }, dataStructures: { grid: res.map((row) => [...row]), gridTitle: "transposed" }, highlights: [{ target: "cell", key: `${c},${r}`, color: "blue" }], explanation: `Moved (${r},${c}) value ${mat[r][c]} to (${c},${r}).`, isIterationBoundary: true, dryRun: { src: `(${r},${c})`, dst: `(${c},${r})`, val: mat[r][c] } });
        }
      }
      sb.add({ operation: "Return transpose", javaLines: [8], pythonLines: [3], variables: { result: res }, dataStructures: { grid: res.map((row) => [...row]) }, explanation: `Transposed ${m}×${n} into ${n}×${m}.`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 43,
    slug: "multiply-strings",
    title: "Multiply Strings",
    difficulty: "Medium",
    category: "math",
    pattern: "Grade-School Digit Array",
    visualizer: "array",
    approachId: "grade-school-mul",
    approachName: "Positional Carry Multiplication",
    timeComplexity: "O(m · n)",
    spaceComplexity: "O(m + n)",
    problem: "Multiply two non-negative integer strings without converting them directly to BigInteger.",
    intuition: ["Result has at most m + n digits.", "Multiplying num1[i] * num2[j] lands at indices i+j (carry) and i+j+1 (ones digit).", "Strip leading zeros when building the output string."],
    whyItWorks: "Place values 10^(m-1-i) × 10^(n-1-j) align directly to the fixed offset i+j+1.",
    commonMistake: ["Returning '' instead of '0' when multiplying by zero."],
    edgeCases: ["'0' × '123' → '0'"],
    followUp: ["How about multiplying huge numbers faster?", "Karatsuba or FFT achieves O(n log n) multiplication."],
    hint: "sum = (d1*d2) + pos[i+j+1]; pos[i+j+1] = sum%10; pos[i+j] += sum/10.",
    javaCode: `class Solution {
    public String multiply(String a, String b) {
        int m = a.length(), n = b.length();
        int[] pos = new int[m + n];
        for (int i = m - 1; i >= 0; i--)
            for (int j = n - 1; j >= 0; j--) {
                int sum = (a.charAt(i) - '0') * (b.charAt(j) - '0') + pos[i + j + 1];
                pos[i + j + 1] = sum % 10;
                pos[i + j] += sum / 10;
            }
        StringBuilder sb = new StringBuilder();
        for (int d : pos) if (!(sb.length() == 0 && d == 0)) sb.append(d);
        return sb.length() == 0 ? "0" : sb.toString();
    }
}`,
    pythonCode: `class Solution:
    def multiply(self, a: str, b: str) -> str:
        m, n = len(a), len(b)
        pos = [0] * (m + n)
        for i in range(m - 1, -1, -1):
            for j in range(n - 1, -1, -1):
                mul = int(a[i]) * int(b[j]) + pos[i + j + 1]
                pos[i + j + 1] = mul % 10
                pos[i + j] += mul // 10
        res = "".join(map(str, pos)).lstrip("0")
        return res or "0"`,
    inputFields: [
      { key: "num1", label: "num1", type: "string", placeholder: "123" },
      { key: "num2", label: "num2", type: "string", placeholder: "456" },
    ],
    examples: [
      { name: "Example 1", inputLabel: '"123" × "456"', input: { num1: "123", num2: "456" }, expectedOutput: "56088" },
      { name: "Single Digit", inputLabel: '"2" × "3"', input: { num1: "2", num2: "3" }, expectedOutput: "6" },
    ],
    dryRunColumns: ["i,j", "prod", "pos"],
    simulate: (input) => {
      const a = strVal(input.num1, "123"), b = strVal(input.num2, "456");
      const m = a.length, n = b.length;
      const pos = new Array(m + n).fill(0);
      const sb = new StepBuilder();
      for (let i = m - 1; i >= 0; i--) {
        for (let j = n - 1; j >= 0; j--) {
          const mul = Number(a[i]) * Number(b[j]) + pos[i + j + 1];
          pos[i + j + 1] = mul % 10;
          pos[i + j] += Math.floor(mul / 10);
        }
        sb.add({ operation: `Row digit ${a[i]}`, javaLines: [7, 8, 9], pythonLines: [7, 8, 9], variables: { i, digit: a[i] }, dataStructures: { array: [...pos], arrayLabel: "pos[]" }, explanation: `Accumulated partial product for '${a[i]}' × "${b}".`, isIterationBoundary: true, dryRun: { "i,j": `i=${i}`, prod: `${a[i]}×${b}`, pos: pos.join("") } });
      }
      const ans = pos.join("").replace(/^0+/, "") || "0";
      sb.add({ operation: `Return "${ans}"`, javaLines: [13], pythonLines: [11], variables: { result: ans }, dataStructures: { array: pos, ans }, explanation: `"${a}" × "${b}" = "${ans}".`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 2013,
    slug: "detect-squares",
    title: "Detect Squares",
    difficulty: "Medium",
    category: "math",
    pattern: "Diagonal Corner HashMap",
    visualizer: "hashmap",
    approachId: "diagonal-square-map",
    approachName: "Count Diagonal Corners",
    timeComplexity: "O(P) count",
    spaceComplexity: "O(P)",
    problem: "Design a 2D point stream supporting add(point) and count(query) returning axis-aligned squares of positive area with query as a corner.",
    intuition: ["Store point frequencies in a map keyed by 'x,y'.", "For query (qx, qy), loop over stored points (px, py) with |px - qx| == |py - qy| > 0.", "Multiply counts of the two opposite corners: (qx, py) and (px, qy)."],
    whyItWorks: "A diagonal pair uniquely defines the remaining two corners of an axis-aligned square.",
    commonMistake: ["Forgetting to reject zero-area squares where px == qx."],
    edgeCases: ["Duplicate points multiply counts together"],
    followUp: ["Why check |dx| == |dy|?", "Guarantees equal side lengths without floating-point roots."],
    hint: "For each diagonal corner (px, py), add cnt[px,py] * cnt[qx,py] * cnt[px,qy].",
    javaCode: `class DetectSquares {
    private final Map<String, Integer> cnt = new HashMap<>();
    public void add(int[] p) {
        cnt.merge(p[0] + "," + p[1], 1, Integer::sum);
    }
    public int count(int[] q) {
        int qx = q[0], qy = q[1], total = 0;
        for (var e : cnt.entrySet()) {
            String[] parts = e.getKey().split(",");
            int px = Integer.parseInt(parts[0]), py = Integer.parseInt(parts[1]);
            if (Math.abs(px - qx) != Math.abs(py - qy) || px == qx) continue;
            total += e.getValue() * cnt.getOrDefault(qx + "," + py, 0) * cnt.getOrDefault(px + "," + qy, 0);
        }
        return total;
    }
}`,
    pythonCode: `class DetectSquares:
    def __init__(self) -> None:
        self.cnt: Counter[tuple[int, int]] = Counter()
    def add(self, point: list[int]) -> None:
        self.cnt[(point[0], point[1])] += 1
    def count(self, point: list[int]) -> int:
        qx, qy = point
        total = 0
        for (px, py), c in self.cnt.items():
            if abs(px - qx) == abs(py - qy) and px != qx:
                total += c * self.cnt[(qx, py)] * self.cnt[(px, qy)]
        return total`,
    inputFields: [{ key: "ops", label: "ops JSON", type: "string", placeholder: '[["add",3,10],["add",11,2],["add",3,2],["count",11,10],["count",14,8],["add",11,2],["count",11,10]]' }],
    examples: [{
      name: "Example 1",
      inputLabel: "add/count stream",
      input: { ops: [["add", 3, 10], ["add", 11, 2], ["add", 3, 2], ["count", 11, 10], ["count", 14, 8], ["add", 11, 2], ["count", 11, 10]] },
      expectedOutput: [1, 0, 2],
    }],
    dryRunColumns: ["op", "res"],
    simulate: (input) => {
      const ops = parseJson<(string | number)[][]>(input.ops, [["add", 3, 10], ["add", 11, 2], ["add", 3, 2], ["count", 11, 10], ["count", 14, 8], ["add", 11, 2], ["count", 11, 10]]);
      const cnt = new Map<string, number>();
      const out: number[] = [];
      const sb = new StepBuilder();
      for (const op of ops) {
        const kind = String(op[0]), x = Number(op[1]), y = Number(op[2]);
        if (kind === "add") {
          const k = `${x},${y}`;
          cnt.set(k, (cnt.get(k) ?? 0) + 1);
          sb.add({ operation: `add(${x},${y})`, javaLines: [4], pythonLines: [5], variables: { x, y }, dataStructures: { map: Object.fromEntries(cnt), mapTitle: "point counts", ans: [...out] }, explanation: `Stored point (${x},${y}), count=${cnt.get(k)}.`, dryRun: { op: `add(${x},${y})`, res: "-" } });
        } else {
          let total = 0;
          for (const [k, c] of cnt.entries()) {
            const [px, py] = k.split(",").map(Number);
            if (Math.abs(px - x) === Math.abs(py - y) && px !== x) total += c * (cnt.get(`${x},${py}`) ?? 0) * (cnt.get(`${px},${y}`) ?? 0);
          }
          out.push(total);
          sb.add({ operation: `count(${x},${y}) → ${total}`, javaLines: [12, 14], pythonLines: [11, 12], variables: { qx: x, qy: y, total }, dataStructures: { map: Object.fromEntries(cnt), ans: [...out] }, explanation: `Found ${total} axis-aligned square(s) with corner (${x},${y}).`, isIterationBoundary: true, dryRun: { op: `cnt(${x},${y})`, res: total } });
        }
      }
      sb.add({ operation: "Return counts", javaLines: [14], pythonLines: [12], variables: { result: out }, dataStructures: { map: Object.fromEntries(cnt), ans: out }, explanation: `Count results: [${out.join(", ")}].`, output: out, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 2807,
    slug: "insert-greatest-common-divisors-in-linked-list",
    title: "Insert Greatest Common Divisors in Linked List",
    difficulty: "Medium",
    category: "math",
    pattern: "Linked List Insertion + GCD",
    visualizer: "linked-list",
    approachId: "ll-insert-gcd",
    approachName: "In-Place Pairwise GCD Insert",
    timeComplexity: "O(n log M)",
    spaceComplexity: "O(1)",
    problem: "Between every pair of adjacent nodes in a linked list, insert a new node holding gcd(a, b).",
    intuition: ["Walk cur from head while cur.next != null.", "Create mid = new ListNode(gcd(cur.val, cur.next.val), cur.next).", "Link cur.next = mid and jump cur = mid.next."],
    whyItWorks: "Jumping two steps skips over the freshly inserted node cleanly.",
    commonMistake: ["Advancing cur = cur.next instead of cur = mid.next loops infinitely!"],
    edgeCases: ["Single node [7] → [7]"],
    followUp: ["What if values are large?", "Euclidean GCD runs in O(log min(a, b))."],
    hint: "Insert new Node(gcd(cur.val, cur.next.val), cur.next) and advance to original next.",
    javaCode: `class Solution {
    public ListNode insertGreatestCommonDivisors(ListNode head) {
        ListNode cur = head;
        while (cur != null && cur.next != null) {
            ListNode g = new ListNode(gcd(cur.val, cur.next.val), cur.next);
            cur.next = g;
            cur = g.next;
        }
        return head;
    }
    private int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }
}`,
    pythonCode: `class Solution:
    def insertGreatestCommonDivisors(self, head: ListNode | None) -> ListNode | None:
        cur = head
        while cur and cur.next:
            g = ListNode(math.gcd(cur.val, cur.next.val), cur.next)
            cur.next = g
            cur = g.next
        return head`,
    inputFields: [{ key: "head", label: "list", type: "linked-list", placeholder: "[18,6,10,3]" }],
    examples: [{ name: "Example 1", inputLabel: "[18,6,10,3]", input: { head: [18, 6, 10, 3] }, expectedOutput: [18, 6, 6, 2, 10, 1, 3] }],
    dryRunColumns: ["pair", "gcd"],
    simulate: (input) => {
      const vals = arrOfNum(input.head, [18, 6, 10, 3]);
      const out: number[] = [];
      const sb = new StepBuilder();
      for (let i = 0; i < vals.length; i++) {
        out.push(vals[i]);
        if (i + 1 < vals.length) {
          const g = gcd(vals[i], vals[i + 1]);
          out.push(g);
          sb.add({ operation: `Insert gcd(${vals[i]},${vals[i + 1]})=${g}`, javaLines: [5, 6, 7], pythonLines: [5, 6, 7], variables: { a: vals[i], b: vals[i + 1], g }, pointers: { mid: out.length - 1 }, dataStructures: { nodes: [...out, ...vals.slice(i + 1)], listTitle: "Linked List" }, highlights: [{ target: "node", key: out.length - 1, color: "green", label: "gcd" }], explanation: `Inserted ${g} between ${vals[i]} and ${vals[i + 1]}.`, isIterationBoundary: true, dryRun: { pair: `${vals[i]},${vals[i + 1]}`, gcd: g } });
        }
      }
      sb.add({ operation: "Return head", javaLines: [9], pythonLines: [8], variables: { result: out }, dataStructures: { nodes: out, listTitle: "Final List" }, explanation: `Result list: [${out.join(" → ")}].`, output: out, isOutputStep: true });
      return sb.build();
    },
  }),

  // ── Bit Manipulation (+5) ──
  makeNCProblem({
    id: 338,
    slug: "counting-bits",
    title: "Counting Bits",
    difficulty: "Easy",
    category: "bit-manipulation",
    pattern: "Bit DP (i >> 1)",
    visualizer: "dp",
    approachId: "count-bits-dp",
    approachName: "Right-Shift DP",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    problem: "For every integer i in 0..n, return the count of 1-bits in its binary representation.",
    intuition: ["Dropping the last bit gives i >> 1, whose bit count is already computed!", "Add 1 if the dropped last bit (i & 1) is 1.", "dp[i] = dp[i >> 1] + (i & 1)."],
    whyItWorks: "Every positive integer shifts right into a strictly smaller solved subproblem.",
    commonMistake: ["Recomputing popcount from scratch in O(n log n) instead of reusing dp[i >> 1]."],
    edgeCases: ["n = 0 → [0]"],
    followUp: ["Alternate recurrence?", "dp[i] = dp[i & (i - 1)] + 1 drops the lowest set bit instead."],
    hint: "dp[i] = dp[i >> 1] + (i & 1).",
    javaCode: `class Solution {
    public int[] countBits(int n) {
        int[] dp = new int[n + 1];
        for (int i = 1; i <= n; i++)
            dp[i] = dp[i >> 1] + (i & 1);
        return dp;
    }
}`,
    pythonCode: `class Solution:
    def countBits(self, n: int) -> list[int]:
        dp = [0] * (n + 1)
        for i in range(1, n + 1):
            dp[i] = dp[i >> 1] + (i & 1)
        return dp`,
    inputFields: [{ key: "n", label: "n", type: "number", placeholder: "5" }],
    examples: [
      { name: "n = 5", inputLabel: "5", input: { n: 5 }, expectedOutput: [0, 1, 1, 2, 1, 2] },
      { name: "n = 2", inputLabel: "2", input: { n: 2 }, expectedOutput: [0, 1, 1] },
    ],
    dryRunColumns: ["i", "bin", "dp[i]"],
    simulate: (input) => {
      const n = Math.min(16, Math.max(0, numVal(input.n, 5)));
      const dp = new Array(n + 1).fill(0);
      const sb = new StepBuilder();
      for (let i = 1; i <= n; i++) {
        dp[i] = dp[i >> 1] + (i & 1);
        sb.add({ operation: `i=${i} (${i.toString(2)})`, javaLines: [5], pythonLines: [5], variables: { i, bin: i.toString(2), bits: dp[i] }, dataStructures: { dp: [...dp], formula: `dp[${i >> 1}] + ${i & 1} = ${dp[i]}` }, highlights: [{ target: "dp", key: i, color: "blue" }, { target: "dp", key: i >> 1, color: "yellow" }], explanation: `${i} (${i.toString(2)}) has ${dp[i]} set bit(s).`, isIterationBoundary: true, dryRun: { i, bin: i.toString(2), "dp[i]": dp[i] } });
      }
      sb.add({ operation: "Return dp", javaLines: [6], pythonLines: [6], variables: { result: dp }, dataStructures: { dp: [...dp] }, explanation: `Bit counts for 0..${n}: [${dp.join(", ")}].`, output: dp, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 268,
    slug: "missing-number",
    title: "Missing Number",
    difficulty: "Easy",
    category: "bit-manipulation",
    pattern: "XOR Cancellation",
    visualizer: "array",
    approachId: "missing-xor",
    approachName: "XOR Indices & Values",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Given n distinct numbers in range [0, n], return the single missing number.",
    intuition: ["XORing any number with itself gives 0 (x ^ x = 0).", "Start xor = n, then XOR with every index i and value nums[i].", "All present numbers cancel out, leaving the missing value."],
    whyItWorks: "XOR is commutative and associative, so pairing equal indices and values cancels everything except the gap.",
    commonMistake: ["Using sum formula n*(n+1)/2 can overflow 32-bit ints for very large n; XOR never overflows."],
    edgeCases: ["[0, 1] → 2"],
    followUp: ["Alternative O(1)-space method?", "Gauss sum: n*(n+1)/2 - sum(nums)."],
    hint: "acc = n; for i in 0..n-1: acc ^= i ^ nums[i].",
    javaCode: `class Solution {
    public int missingNumber(int[] nums) {
        int acc = nums.length;
        for (int i = 0; i < nums.length; i++) acc ^= i ^ nums[i];
        return acc;
    }
}`,
    pythonCode: `class Solution:
    def missingNumber(self, nums: list[int]) -> int:
        acc = len(nums)
        for i, v in enumerate(nums): acc ^= i ^ v
        return acc`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[3,0,1]" }],
    examples: [
      { name: "Example 1", inputLabel: "[3,0,1]", input: { nums: [3, 0, 1] }, expectedOutput: 2 },
      { name: "Missing n", inputLabel: "[0,1]", input: { nums: [0, 1] }, expectedOutput: 2 },
    ],
    dryRunColumns: ["i", "val", "xor"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [3, 0, 1]);
      let acc = nums.length;
      const sb = new StepBuilder();
      for (let i = 0; i < nums.length; i++) {
        acc ^= i ^ nums[i];
        sb.add({ operation: `acc ^= ${i} ^ ${nums[i]}`, javaLines: [4], pythonLines: [4], variables: { i, val: nums[i], acc }, pointers: { i }, dataStructures: { array: nums, ans: acc }, highlights: [{ target: "array", key: i, color: "blue" }], explanation: `Running XOR = ${acc}.`, isIterationBoundary: true, dryRun: { i, val: nums[i], xor: acc } });
      }
      sb.add({ operation: `Return ${acc}`, javaLines: [5], pythonLines: [5], variables: { result: acc }, dataStructures: { array: nums }, explanation: `Missing number is ${acc}.`, output: acc, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 371,
    slug: "sum-of-two-integers",
    title: "Sum of Two Integers",
    difficulty: "Medium",
    category: "bit-manipulation",
    pattern: "Half-Adder Bit Loop",
    visualizer: "array",
    approachId: "bitwise-add",
    approachName: "XOR Sum + AND Carry Loop",
    timeComplexity: "O(1) (32 bits)",
    spaceComplexity: "O(1)",
    problem: "Compute a + b without using the '+' or '−' operators.",
    intuition: ["XOR computes sum without carries: a ^ b.", "AND shifted left computes carries: (a & b) << 1.", "Repeat until carry == 0."],
    whyItWorks: "Each loop propagates carries one bit left, matching hardware binary adders.",
    commonMistake: ["In Python, arbitrary-precision ints loop forever on negative inputs without a 32-bit mask 0xFFFFFFFF."],
    edgeCases: ["Negative inputs like (-2, 3) → 1"],
    followUp: ["Why the 32-bit mask in Python?", "Python lacks fixed-width two's-complement overflow."],
    hint: "While b != 0: carry = (a & b) << 1; a = a ^ b; b = carry.",
    javaCode: `class Solution {
    public int getSum(int a, int b) {
        while (b != 0) {
            int carry = (a & b) << 1;
            a = a ^ b;
            b = carry;
        }
        return a;
    }
}`,
    pythonCode: `class Solution:
    def getSum(self, a: int, b: int) -> int:
        mask = 0xFFFFFFFF
        while b != 0:
            carry = ((a & b) << 1) & mask
            a = (a ^ b) & mask
            b = carry
        return a if a <= 0x7FFFFFFF else ~(a ^ mask)`,
    inputFields: [
      { key: "a", label: "a", type: "number", placeholder: "1" },
      { key: "b", label: "b", type: "number", placeholder: "2" },
    ],
    examples: [
      { name: "Positive", inputLabel: "1 + 2", input: { a: 1, b: 2 }, expectedOutput: 3 },
      { name: "With Negative", inputLabel: "-2 + 3", input: { a: -2, b: 3 }, expectedOutput: 1 },
    ],
    dryRunColumns: ["a", "b", "carry"],
    simulate: (input) => {
      let a = numVal(input.a, 1) | 0;
      let b = numVal(input.b, 2) | 0;
      const sb = new StepBuilder();
      let guard = 0;
      while (b !== 0 && guard < 36) {
        const carry = (a & b) << 1;
        a = a ^ b;
        b = carry;
        guard++;
        sb.add({ operation: `XOR=${a}, carry=${b}`, javaLines: [4, 5, 6], pythonLines: [5, 6, 7], variables: { a, b, aBin: (a >>> 0).toString(2), bBin: (b >>> 0).toString(2) }, dataStructures: { map: { a, b }, mapTitle: "adder state" }, explanation: `Updated sum bits a=${a}, carry b=${b}.`, isIterationBoundary: true, dryRun: { a, b, carry: b } });
      }
      sb.add({ operation: `Return ${a}`, javaLines: [8], pythonLines: [8], variables: { result: a }, dataStructures: { ans: a }, explanation: `Carry is 0 — final sum is ${a}.`, output: a, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 7,
    slug: "reverse-integer",
    title: "Reverse Integer",
    difficulty: "Medium",
    category: "bit-manipulation",
    pattern: "Digit Pop & Overflow Guard",
    visualizer: "array",
    approachId: "reverse-int-guard",
    approachName: "Mod-10 Rebuild with 32-Bit Bounds",
    timeComplexity: "O(log10 x)",
    spaceComplexity: "O(1)",
    problem: "Reverse digits of a signed 32-bit integer x. Return 0 if the reversed value overflows [-2^31, 2^31 - 1].",
    intuition: ["Pop last digit with d = x % 10 and shrink x = trunc(x / 10).", "Before rev = rev * 10 + d, check against INT_MAX / 10 and INT_MIN / 10.", "Return 0 immediately if overflow would happen."],
    whyItWorks: "Checking one step before multiplication prevents undefined overflow inside 32-bit arithmetic.",
    commonMistake: ["Using floor division in Python on negatives (-1 // 10 == -1 instead of 0)."],
    edgeCases: ["1534236469 → 0 (overflow)", "-123 → -321"],
    followUp: ["How to check boundary digit?", "Compare against INT_MAX % 10 (7) and INT_MIN % 10 (-8)."],
    hint: "Guard rev > INT_MAX/10 or rev < INT_MIN/10 before multiplying by 10.",
    javaCode: `class Solution {
    public int reverse(int x) {
        int rev = 0;
        while (x != 0) {
            int d = x % 10;
            x /= 10;
            if (rev > Integer.MAX_VALUE / 10 || (rev == Integer.MAX_VALUE / 10 && d > 7)) return 0;
            if (rev < Integer.MIN_VALUE / 10 || (rev == Integer.MIN_VALUE / 10 && d < -8)) return 0;
            rev = rev * 10 + d;
        }
        return rev;
    }
}`,
    pythonCode: `class Solution:
    def reverse(self, x: int) -> int:
        sign = -1 if x < 0 else 1
        x = abs(x)
        rev = 0
        while x:
            rev = rev * 10 + x % 10
            x //= 10
        rev *= sign
        return rev if -(2**31) <= rev <= 2**31 - 1 else 0`,
    inputFields: [{ key: "x", label: "x", type: "number", placeholder: "123" }],
    examples: [
      { name: "Positive", inputLabel: "123", input: { x: 123 }, expectedOutput: 321 },
      { name: "Negative", inputLabel: "-123", input: { x: -123 }, expectedOutput: -321 },
      { name: "Overflow", inputLabel: "1534236469", input: { x: 1534236469 }, expectedOutput: 0 },
    ],
    dryRunColumns: ["d", "x", "rev"],
    simulate: (input) => {
      let x = numVal(input.x, 123) | 0;
      const MAX_D = 214748364;
      const MIN_D = -214748364;
      let rev = 0;
      const sb = new StepBuilder();
      while (x !== 0) {
        const d = x % 10;
        x = Math.trunc(x / 10);
        if (rev > MAX_D || (rev === MAX_D && d > 7) || rev < MIN_D || (rev === MIN_D && d < -8)) {
          sb.add({ operation: "Overflow → 0", javaLines: [7, 8], pythonLines: [10], variables: { rev, d }, dataStructures: { ans: 0 }, explanation: "Next digit overflows 32-bit signed integer range.", output: 0, isOutputStep: true });
          return sb.build();
        }
        rev = rev * 10 + d;
        sb.add({ operation: `Append ${d} → ${rev}`, javaLines: [5, 6, 9], pythonLines: [7, 8], variables: { d, x, rev }, dataStructures: { map: { d, rem: x, rev }, mapTitle: "digits" }, explanation: `Popped ${d}, rebuilt rev = ${rev}.`, isIterationBoundary: true, dryRun: { d, x, rev } });
      }
      sb.add({ operation: `Return ${rev}`, javaLines: [11], pythonLines: [10], variables: { result: rev }, dataStructures: { ans: rev }, explanation: `Reversed integer is ${rev}.`, output: rev, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 3133,
    slug: "minimum-array-end",
    title: "Minimum Array End",
    difficulty: "Medium",
    category: "bit-manipulation",
    pattern: "Bit Interleaving into Zero Slots",
    visualizer: "array",
    approachId: "bit-interleave-end",
    approachName: "Scatter Bits of (n − 1) into 0-Bits of x",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    problem: "Construct a strictly increasing array of n positive integers whose bitwise AND equals x. Return the smallest possible last element.",
    intuition: ["Every element must keep ALL 1-bits of x set.", "The remaining 0-bits of x form free binary slots we can count up through 0..n-1.", "Scatter the bits of (n - 1) into x's zero bit positions!"],
    whyItWorks: "Inserting (n-1) across free zero bits generates the exact n-th smallest valid integer preserving (a & x) == x.",
    commonMistake: ["Using 32-bit ints when shifting bits above index 30 (use long / BigInt)."],
    edgeCases: ["n = 1 → x", "n=2, x=7 (111) → 15 (1111)"],
    followUp: ["Why n - 1 instead of n?", "The first element (index 0) is x itself, so the n-th element fills count = n - 1."],
    hint: "Walk bit positions; wherever x has a 0-bit, copy the lowest bit of rem = n - 1.",
    javaCode: `class Solution {
    public long minEnd(int n, int x) {
        long res = x, rem = n - 1, bit = 1;
        while (rem > 0) {
            if ((res & bit) == 0) {
                if ((rem & 1) == 1) res |= bit;
                rem >>= 1;
            }
            bit <<= 1;
        }
        return res;
    }
}`,
    pythonCode: `class Solution:
    def minEnd(self, n: int, x: int) -> int:
        res, rem, bit = x, n - 1, 1
        while rem > 0:
            if (res & bit) == 0:
                if rem & 1: res |= bit
                rem >>= 1
            bit <<= 1
        return res`,
    inputFields: [
      { key: "n", label: "n", type: "number", placeholder: "3" },
      { key: "x", label: "x", type: "number", placeholder: "4" },
    ],
    examples: [
      { name: "Example 1", inputLabel: "n=3, x=4", input: { n: 3, x: 4 }, expectedOutput: 6 },
      { name: "All Ones", inputLabel: "n=2, x=7", input: { n: 2, x: 7 }, expectedOutput: 15 },
    ],
    dryRunColumns: ["bit", "rem", "res"],
    simulate: (input) => {
      let res = BigInt(numVal(input.x, 4));
      let rem = BigInt(Math.max(0, numVal(input.n, 3) - 1));
      let bit = BigInt(1);
      const sb = new StepBuilder();
      sb.add({ operation: `Init res=${res} (${res.toString(2)})`, javaLines: [3], pythonLines: [3], variables: { res: res.toString(), rem: rem.toString() }, dataStructures: { map: { x: res.toString(2), "n-1": rem.toString(2) }, mapTitle: "binary" }, explanation: `Fill zero-bits of x=${res} with bits of n-1=${rem}.`, dryRun: { bit: "-", rem: rem.toString(), res: res.toString() } });
      let step = 0;
      while (rem > BigInt(0) && step < 40) {
        if ((res & bit) === BigInt(0)) {
          const take = (rem & BigInt(1)) === BigInt(1);
          if (take) res |= bit;
          rem >>= BigInt(1);
          sb.add({ operation: `bit=${bit} ← ${take ? 1 : 0}`, javaLines: [5, 6, 7], pythonLines: [5, 6, 7], variables: { bit: bit.toString(), placed: take ? 1 : 0, res: res.toString() }, dataStructures: { map: { res: res.toString(2), rem: rem.toString(2) }, mapTitle: "binary" }, explanation: `Zero slot at bit ${step} filled with ${take ? 1 : 0} → res=${res}.`, isIterationBoundary: true, dryRun: { bit: bit.toString(), rem: rem.toString(), res: res.toString() } });
        }
        bit <<= BigInt(1);
        step++;
      }
      const ans = Number(res);
      sb.add({ operation: `Return ${ans}`, javaLines: [11], pythonLines: [9], variables: { result: ans }, dataStructures: { ans }, explanation: `Smallest final array element is ${ans} (${res.toString(2)}).`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),
];
