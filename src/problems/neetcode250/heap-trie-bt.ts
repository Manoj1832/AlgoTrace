import type { ProblemDefinition, RecursionNode } from "@/engine/types";
import { StepBuilder, arrOfNum, arrOfStr, makeNCProblem, numVal, strVal } from "./helpers";

export const NC_HEAP_TRIE_BT: ProblemDefinition[] = [
  // ── Heap / Priority Queue (+9) ──
  makeNCProblem({
    id: 703, slug: "kth-largest-element-in-a-stream", title: "Kth Largest Element in a Stream", difficulty: "Easy", category: "heap",
    pattern: "Size-K Min Heap", visualizer: "heap", approachId: "min-heap-k", approachName: "Min Heap Capped at k",
    timeComplexity: "O(log k) add", spaceComplexity: "O(k)",
    problem: "Design a class that tracks the kth largest integer across a growing stream.",
    intuition: ["Keep a min heap of at most k largest elements.", "On add(val), push val; if size > k, pop the smallest.", "The heap root is always the kth largest."],
    whyItWorks: "Dropping the smallest element leaves exactly the k largest seen so far, with the smallest of them on top.",
    commonMistake: ["Using a max heap requires popping k times per query."],
    edgeCases: ["Stream starts with fewer than k elements"],
    followUp: ["Why min heap instead of sorting?", "O(log k) per update vs O(n log n)."],
    hint: "Keep a min-heap of size k; return heap[0].",
    javaCode: `class KthLargest {
    private final PriorityQueue<Integer> pq = new PriorityQueue<>();
    private final int k;
    public KthLargest(int k, int[] nums) {
        this.k = k;
        for (int x : nums) add(x);
    }
    public int add(int val) {
        pq.offer(val);
        if (pq.size() > k) pq.poll();
        return pq.peek();
    }
}`,
    pythonCode: `class KthLargest:
    def __init__(self, k: int, nums: list[int]) -> None:
        self.k = k
        self.pq: list[int] = []
        for x in nums: self.add(x)
    def add(self, val: int) -> int:
        heapq.heappush(self.pq, val)
        if len(self.pq) > self.k: heapq.heappop(self.pq)
        return self.pq[0]`,
    inputFields: [{ key: "k", label: "k", type: "number", placeholder: "3" }, { key: "nums", label: "init", type: "number-array", placeholder: "[4,5,8,2]" }, { key: "adds", label: "adds", type: "number-array", placeholder: "[3,5,10,9,4]" }],
    examples: [{ name: "Example 1", inputLabel: "k=3, init=[4,5,8,2], adds=[3,5,10,9,4]", input: { k: 3, nums: [4, 5, 8, 2], adds: [3, 5, 10, 9, 4] }, expectedOutput: [4, 5, 5, 8, 8] }],
    dryRunColumns: ["add", "heap", "kth"],
    simulate: (input) => {
      const k = numVal(input.k, 3), init = arrOfNum(input.nums, [4, 5, 8, 2]), adds = arrOfNum(input.adds, [3, 5, 10, 9, 4]);
      const pq = [...init].sort((a, b) => a - b);
      while (pq.length > k) pq.shift();
      const out: number[] = [];
      const sb = new StepBuilder();
      for (const x of adds) {
        pq.push(x); pq.sort((a, b) => a - b);
        if (pq.length > k) pq.shift();
        out.push(pq[0]);
        sb.add({ operation: `add(${x}) → ${pq[0]}`, javaLines: [9, 10, 11], pythonLines: [7, 8, 9], variables: { added: x, kth: pq[0] }, dataStructures: { heap: [...pq], heapTitle: `min-heap (k=${k})`, ans: [...out] }, highlights: [{ target: "heap", key: 0, color: "green", label: "kth" }], explanation: `Pushed ${x}, kept top ${k}: root = ${pq[0]}.`, isIterationBoundary: true, dryRun: { add: x, heap: JSON.stringify(pq), kth: pq[0] } });
      }
      sb.add({ operation: "Return stream answers", javaLines: [11], pythonLines: [9], variables: { result: out }, dataStructures: { heap: [...pq], ans: out }, explanation: `Kth largest results: [${out.join(", ")}].`, output: out, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1046, slug: "last-stone-weight", title: "Last Stone Weight", difficulty: "Easy", category: "heap",
    pattern: "Max Heap Smash", visualizer: "heap", approachId: "stone-heap", approachName: "Max Heap Simulation",
    timeComplexity: "O(n log n)", spaceComplexity: "O(n)",
    problem: "Repeatedly smash the two heaviest stones y >= x; if unequal, push back y - x. Return the last stone weight or 0.",
    intuition: ["Put all stones in a max heap.", "Pop top two (y, x).", "If y > x, push y - x back; repeat while size > 1."],
    whyItWorks: "Max heap always serves the two heaviest stones in O(log n) per smash.",
    commonMistake: ["Returning null/throwing when all stones annihilate instead of 0."],
    edgeCases: ["[1,1] → 0"],
    followUp: ["Optimization when weights are small?", "Bucket counting array in O(n + W)."],
    hint: "Pop two largest values from a max-heap; push difference if non-zero.",
    javaCode: `class Solution {
    public int lastStoneWeight(int[] stones) {
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
        for (int s : stones) pq.offer(s);
        while (pq.size() > 1) {
            int y = pq.poll(), x = pq.poll();
            if (y > x) pq.offer(y - x);
        }
        return pq.isEmpty() ? 0 : pq.peek();
    }
}`,
    pythonCode: `class Solution:
    def lastStoneWeight(self, stones: list[int]) -> int:
        pq = [-s for s in stones]
        heapq.heapify(pq)
        while len(pq) > 1:
            y, x = -heapq.heappop(pq), -heapq.heappop(pq)
            if y > x: heapq.heappush(pq, -(y - x))
        return -pq[0] if pq else 0`,
    inputFields: [{ key: "stones", label: "stones", type: "number-array", placeholder: "[2,7,4,1,8,1]" }],
    examples: [{ name: "Example 1", inputLabel: "[2,7,4,1,8,1]", input: { stones: [2, 7, 4, 1, 8, 1] }, expectedOutput: 1 }],
    dryRunColumns: ["y", "x", "left"],
    simulate: (input) => {
      const pq = [...arrOfNum(input.stones, [2, 7, 4, 1, 8, 1])].sort((a, b) => b - a);
      const sb = new StepBuilder();
      while (pq.length > 1) {
        const y = pq.shift()!, x = pq.shift()!;
        if (y > x) { pq.push(y - x); pq.sort((a, b) => b - a); }
        sb.add({ operation: `Smash ${y} & ${x} → ${y - x}`, javaLines: [6, 7], pythonLines: [6, 7], variables: { y, x, diff: y - x }, dataStructures: { heap: [...pq], heapTitle: "max-heap" }, explanation: y > x ? `Pushed leftover ${y - x}.` : "Both destroyed!", isIterationBoundary: true, dryRun: { y, x, left: JSON.stringify(pq) } });
      }
      const ans = pq[0] ?? 0;
      sb.add({ operation: `Return ${ans}`, javaLines: [9], pythonLines: [8], variables: { result: ans }, dataStructures: { heap: [...pq] }, explanation: `Final stone weight: ${ans}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 973, slug: "k-closest-points-to-origin", title: "K Closest Points to Origin", difficulty: "Medium", category: "heap",
    pattern: "Size-K Max Heap", visualizer: "heap", approachId: "k-closest-heap", approachName: "Distance Max Heap",
    timeComplexity: "O(n log k)", spaceComplexity: "O(k)",
    problem: "Return the k points closest to (0, 0) using Euclidean distance.",
    intuition: ["Use squared distance x² + y² (avoids slow sqrt).", "Keep a size-k max heap ordered by distance.", "Evict the farthest point whenever size > k."],
    whyItWorks: "Square root is strictly increasing, so comparing x² + y² preserves exact distance order.",
    commonMistake: ["Using a min heap forces inserting all n points."],
    edgeCases: ["Negative coordinates work cleanly since squared"],
    followUp: ["Average O(n) alternative?", "Quickselect on squared distance."],
    hint: "Compare x*x + y*y using a size-k max heap.",
    javaCode: `class Solution {
    public int[][] kClosest(int[][] pts, int k) {
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> (b[0]*b[0]+b[1]*b[1]) - (a[0]*a[0]+a[1]*a[1]));
        for (int[] p : pts) { pq.offer(p); if (pq.size() > k) pq.poll(); }
        return pq.toArray(new int[0][]);
    }
}`,
    pythonCode: `class Solution:
    def kClosest(self, pts: list[list[int]], k: int) -> list[list[int]]:
        pts.sort(key=lambda p: p[0]*p[0] + p[1]*p[1])
        return pts[:k]`,
    inputFields: [{ key: "k", label: "k", type: "number", placeholder: "1" }],
    examples: [{ name: "Example 1", inputLabel: "[[1,3],[-2,2]], k=1", input: { points: [[1, 3], [-2, 2]], k: 1 }, expectedOutput: [[-2, 2]] }],
    dryRunColumns: ["point", "d²"],
    simulate: (input) => {
      const pts = (Array.isArray(input.points) ? input.points : [[1, 3], [-2, 2]]) as number[][];
      const k = numVal(input.k, 1);
      const pq: number[][] = [];
      const sb = new StepBuilder();
      const d2 = (p: number[]) => p[0] * p[0] + p[1] * p[1];
      for (const p of pts) {
        pq.push(p); pq.sort((a, b) => d2(b) - d2(a));
        if (pq.length > k) pq.shift();
        sb.add({ operation: `Add [${p}] (d²=${d2(p)})`, javaLines: [4], pythonLines: [3], variables: { point: p, dist2: d2(p) }, dataStructures: { heap: pq.map((q) => `[${q}] d=${d2(q)}`), heapTitle: `closest (k=${k})` }, explanation: `Kept ${pq.length} closest point(s).`, isIterationBoundary: true, dryRun: { point: JSON.stringify(p), "d²": d2(p) } });
      }
      sb.add({ operation: "Return k closest", javaLines: [5], pythonLines: [4], variables: { result: pq }, dataStructures: { heap: pq.map((q) => `[${q}]`), ans: pq.map((q) => `[${q}]`) }, explanation: `Closest ${k} point(s): ${JSON.stringify(pq)}.`, output: pq, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 621, slug: "task-scheduler", title: "Task Scheduler", difficulty: "Medium", category: "heap",
    pattern: "Frequency Formula / Max Heap", visualizer: "heap", approachId: "task-sched", approachName: "Idle Slot Formula",
    timeComplexity: "O(n)", spaceComplexity: "O(1)",
    problem: "Find minimum CPU intervals to run all tasks with cooldown n between identical tasks.",
    intuition: ["Find max frequency f and count how many tasks tie for f.", "Minimum frame size is (f - 1) * (n + 1) + countMax.", "Answer is max(tasks.length, frameSize)."],
    whyItWorks: "When non-max tasks fill all idle slots, zero idle cycles remain and total time equals tasks.length.",
    commonMistake: ["Forgetting max(tasks.length, frame) undercounts when there are many distinct tasks."],
    edgeCases: ["n = 0 returns tasks.length"],
    followUp: ["Want actual execution schedule?", "Simulate with a max heap + cooldown queue."],
    hint: "Compute (maxFreq - 1) * (n + 1) + numMaxFreq.",
    javaCode: `class Solution {
    public int leastInterval(char[] tasks, int n) {
        int[] cnt = new int[26];
        for (char c : tasks) cnt[c - 'A']++;
        int maxF = 0, tie = 0;
        for (int f : cnt) {
            if (f > maxF) { maxF = f; tie = 1; }
            else if (f == maxF) tie++;
        }
        return Math.max(tasks.length, (maxF - 1) * (n + 1) + tie);
    }
}`,
    pythonCode: `class Solution:
    def leastInterval(self, tasks: list[str], n: int) -> int:
        cnt = Counter(tasks)
        max_f = max(cnt.values())
        tie = sum(1 for v in cnt.values() if v == max_f)
        return max(len(tasks), (max_f - 1) * (n + 1) + tie)`,
    inputFields: [{ key: "tasks", label: "tasks (JSON)", type: "string-array", placeholder: '["A","A","A","B","B","B"]' }, { key: "n", label: "cooldown n", type: "number", placeholder: "2" }],
    examples: [{ name: "Example 1", inputLabel: "3×A, 3×B, n=2", input: { tasks: ["A", "A", "A", "B", "B", "B"], n: 2 }, expectedOutput: 8 }],
    dryRunColumns: ["maxF", "tie", "formula"],
    simulate: (input) => {
      const tasks = arrOfStr(input.tasks, ["A", "A", "A", "B", "B", "B"]);
      const n = numVal(input.n, 2);
      const cnt = new Map<string, number>();
      const sb = new StepBuilder();
      for (let i = 0; i < tasks.length; i++) {
        const c = tasks[i];
        cnt.set(c, (cnt.get(c) ?? 0) + 1);
        sb.add({ operation: `Count '${c}' → ${cnt.get(c)}`, javaLines: [5], pythonLines: [3], variables: { i, task: c, count: cnt.get(c) }, pointers: { i }, dataStructures: { array: tasks, arrayLabel: "tasks", map: Object.fromEntries(cnt), mapTitle: "task freqs", heap: Array.from(cnt.values()).sort((a, b) => b - a), heapTitle: "max-heap freqs" }, highlights: [{ target: "array", key: i, color: "blue" }], explanation: `Incremented frequency of '${c}' to ${cnt.get(c)}.`, isIterationBoundary: true, dryRun: { maxF: Math.max(...cnt.values()), tie: 1, formula: `cnt[${c}]=${cnt.get(c)}` } });
      }
      const maxF = Math.max(...cnt.values());
      const tie = Array.from(cnt.values()).filter((v) => v === maxF).length;
      const frame = (maxF - 1) * (n + 1) + tie;
      const ans = Math.max(tasks.length, frame);
      sb.add({ operation: `Frame size = ${frame}`, javaLines: [8], pythonLines: [4, 5], variables: { maxF, tie, n, frame }, dataStructures: { map: Object.fromEntries(cnt), mapTitle: "task freqs", heap: Array.from(cnt.values()).sort((a, b) => b - a), heapTitle: "max-heap freqs" }, explanation: `(${maxF} − 1) × (${n} + 1) + ${tie} = ${frame} slots.`, dryRun: { maxF, tie, formula: `(${maxF}-1)*(${n}+1)+${tie}=${frame}` } });
      sb.add({ operation: `Return ${ans}`, javaLines: [10], pythonLines: [6], variables: { result: ans, frame, totalTasks: tasks.length }, dataStructures: { map: Object.fromEntries(cnt) }, explanation: `max(${tasks.length}, ${frame}) = ${ans} intervals.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 355, slug: "design-twitter", title: "Design Twitter", difficulty: "Medium", category: "heap",
    pattern: "K-Way Tweet Merge", visualizer: "heap", approachId: "twitter-kmerge", approachName: "Followee Max-Heap Feed",
    timeComplexity: "O(k log k) feed", spaceComplexity: "O(n)",
    problem: "Design simplified Twitter supporting postTweet, follow, unfollow, and getNewsFeed (top 10 latest).",
    intuition: ["Give each tweet a global monotonic timestamp.", "Maintain followee sets per user (users always see their own tweets).", "Merge latest tweets across followees with a max heap to extract up to 10."],
    whyItWorks: "Only the newest tweet from each followee enters the heap initially, keeping merges fast.",
    commonMistake: ["Forgetting to include the user's own tweets in getNewsFeed."],
    edgeCases: ["Unfollowing someone not followed is a safe no-op"],
    followUp: ["Fan-out-on-write vs pull?", "Hybrid model caches feeds for normal users and pulls for celebrities."],
    hint: "Timestamp every tweet and k-way merge followees' tails.",
    javaCode: `class Twitter {
    private int t = 0;
    private final Map<Integer, Set<Integer>> follows = new HashMap<>();
    private final Map<Integer, List<int[]>> tweets = new HashMap<>();
    public void postTweet(int u, int id) {
        tweets.computeIfAbsent(u, k -> new ArrayList<>()).add(new int[]{t++, id});
    }
    public List<Integer> getNewsFeed(int u) {
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> b[0] - a[0]);
        Set<Integer> f = new HashSet<>(follows.getOrDefault(u, Set.of()));
        f.add(u);
        for (int w : f) {
            List<int[]> list = tweets.getOrDefault(w, List.of());
            for (int[] tw : list) pq.offer(tw);
        }
        List<Integer> res = new ArrayList<>();
        while (!pq.isEmpty() && res.size() < 10) res.add(pq.poll()[1]);
        return res;
    }
    public void follow(int a, int b) { follows.computeIfAbsent(a, k -> new HashSet<>()).add(b); }
    public void unfollow(int a, int b) { follows.getOrDefault(a, Set.of()).remove(b); }
}`,
    pythonCode: `class Twitter:
    def __init__(self) -> None:
        self.t = 0
        self.follows: dict[int, set[int]] = {}
        self.tweets: dict[int, list[tuple[int, int]]] = {}
    def postTweet(self, u: int, tid: int) -> None:
        self.tweets.setdefault(u, []).append((self.t, tid))
        self.t += 1
    def getNewsFeed(self, u: int) -> list[int]:
        users = self.follows.get(u, set()) | {u}
        pool = [tw for w in users for tw in self.tweets.get(w, [])]
        return [tid for _, tid in sorted(pool, reverse=True)[:10]]
    def follow(self, a: int, b: int) -> None:
        self.follows.setdefault(a, set()).add(b)
    def unfollow(self, a: int, b: int) -> None:
        self.follows.get(a, set()).discard(b)`,
    inputFields: [{ key: "ops", label: "ops (JSON)", type: "string-array", placeholder: '["post 1 5","follow 1 2","post 2 6","feed 1","unfollow 1 2","feed 1"]' }],
    examples: [{ name: "Example 1", inputLabel: "post/follow/feed/unfollow", input: { ops: ["post 1 5", "follow 1 2", "post 2 6", "feed 1", "unfollow 1 2", "feed 1"] }, expectedOutput: [[6, 5], [5]] }],
    dryRunColumns: ["op", "feed"],
    simulate: (input) => {
      const ops = arrOfStr(input.ops, ["post 1 5", "follow 1 2", "post 2 6", "feed 1", "unfollow 1 2", "feed 1"]);
      let t = 0;
      const follows = new Map<number, Set<number>>();
      const tweets = new Map<number, [number, number][]>();
      const feeds: number[][] = [];
      const sb = new StepBuilder();
      for (const op of ops) {
        const [cmd, ra, rb] = op.split(/\s+/);
        const a = Number(ra), b = Number(rb);
        if (cmd === "post") { const l = tweets.get(a) ?? []; l.push([t++, b]); tweets.set(a, l); }
        else if (cmd === "follow") { const s = follows.get(a) ?? new Set(); s.add(b); follows.set(a, s); }
        else if (cmd === "unfollow") { follows.get(a)?.delete(b); }
        else {
          const users = new Set(follows.get(a) ?? []); users.add(a);
          const pool = Array.from(users).flatMap((u) => tweets.get(u) ?? []).sort((x, y) => y[0] - x[0]).slice(0, 10).map((x) => x[1]);
          feeds.push(pool);
          sb.add({ operation: `feed(${a}) → [${pool.join(",")}]`, javaLines: [17], pythonLines: [12], variables: { op, feed: pool }, dataStructures: { heap: pool, heapTitle: `user ${a} feed`, ans: feeds.map((f) => `[${f.join(",")}]`) }, explanation: `Latest feed for user ${a}.`, isIterationBoundary: true, dryRun: { op, feed: JSON.stringify(pool) } });
          continue;
        }
        sb.add({ operation: op, javaLines: [6, 20, 21], pythonLines: [7, 14, 16], variables: { op }, dataStructures: { heap: Array.from(tweets.values()).flat().map((x) => `#${x[1]}`), heapTitle: "tweets" }, explanation: `Executed ${op}.`, isIterationBoundary: true, dryRun: { op, feed: "-" } });
      }
      sb.add({ operation: "Return feeds", javaLines: [18], pythonLines: [12], variables: { result: feeds }, dataStructures: { ans: feeds.map((f) => `[${f.join(",")}]`) }, explanation: `Generated ${feeds.length} feed snapshot(s).`, output: feeds, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1834, slug: "single-threaded-cpu", title: "Single-Threaded CPU", difficulty: "Medium", category: "heap",
    pattern: "Sort + Duration Min Heap", visualizer: "heap", approachId: "cpu-scheduler", approachName: "Event-Driven Min Heap",
    timeComplexity: "O(n log n)", spaceComplexity: "O(n)",
    problem: "Process tasks picking the shortest processing time (ties by index) among available tasks.",
    intuition: ["Sort tasks by enqueueTime keeping original index.", "If heap is empty, fast-forward time to next task's enqueueTime.", "Push all tasks with enqueueTime <= time; pop shortest duration."],
    whyItWorks: "Min heap orders available tasks by (duration, originalIndex) in O(log n).",
    commonMistake: ["Not fast-forwarding clock when CPU is idle causes unnecessary ticking loops."],
    edgeCases: ["Large idle gap between tasks jumps straight to next enqueueTime"],
    followUp: ["Why sort with original index?", "Ties in processing time are broken by original input index."],
    hint: "Fast-forward clock when idle; heap orders by (duration, index).",
    javaCode: `class Solution {
    public int[] getOrder(int[][] tasks) {
        int n = tasks.length;
        int[][] arr = new int[n][3];
        for (int i = 0; i < n; i++) arr[i] = new int[]{tasks[i][0], tasks[i][1], i};
        Arrays.sort(arr, (a, b) -> a[0] - b[0]);
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[1] != b[1] ? a[1] - b[1] : a[2] - b[2]);
        int[] res = new int[n];
        long time = 0; int i = 0, out = 0;
        while (out < n) {
            if (pq.isEmpty() && time < arr[i][0]) time = arr[i][0];
            while (i < n && arr[i][0] <= time) pq.offer(arr[i++]);
            int[] cur = pq.poll();
            time += cur[1]; res[out++] = cur[2];
        }
        return res;
    }
}`,
    pythonCode: `class Solution:
    def getOrder(self, tasks: list[list[int]]) -> list[int]:
        arr = sorted((e, p, i) for i, (e, p) in enumerate(tasks))
        pq: list[tuple[int, int]] = []
        res: list[int] = []
        time = i = 0
        while len(res) < len(tasks):
            if not pq and time < arr[i][0]: time = arr[i][0]
            while i < len(arr) and arr[i][0] <= time:
                heapq.heappush(pq, (arr[i][1], arr[i][2])); i += 1
            p, idx = heapq.heappop(pq)
            time += p; res.append(idx)
        return res`,
    inputFields: [{ key: "seed", label: "preset", type: "number", placeholder: "1" }],
    examples: [{ name: "Example 1", inputLabel: "[[1,2],[2,4],[3,2],[4,1]]", input: { tasks: [[1, 2], [2, 4], [3, 2], [4, 1]] }, expectedOutput: [0, 2, 3, 1] }],
    dryRunColumns: ["time", "runIdx", "order"],
    simulate: (input) => {
      const tasks = (Array.isArray(input.tasks) ? input.tasks : [[1, 2], [2, 4], [3, 2], [4, 1]]) as number[][];
      const arr = tasks.map(([e, p], i) => [e, p, i]).sort((a, b) => a[0] - b[0]);
      const pq: number[][] = [];
      const res: number[] = [];
      let time = 0, i = 0;
      const sb = new StepBuilder();
      while (res.length < arr.length) {
        if (pq.length === 0 && time < arr[i][0]) time = arr[i][0];
        while (i < arr.length && arr[i][0] <= time) { pq.push(arr[i++]); }
        pq.sort((a, b) => (a[1] !== b[1] ? a[1] - b[1] : a[2] - b[2]));
        const cur = pq.shift()!;
        time += cur[1]; res.push(cur[2]);
        sb.add({ operation: `Run task #${cur[2]} (dur=${cur[1]})`, javaLines: [13, 14], pythonLines: [11, 12], variables: { time, task: cur[2], duration: cur[1] }, dataStructures: { heap: pq.map((x) => `#${x[2]}(${x[1]})`), heapTitle: "ready queue", ans: [...res] }, explanation: `Picked shortest task #${cur[2]}; clock now ${time}.`, isIterationBoundary: true, dryRun: { time, runIdx: cur[2], order: JSON.stringify(res) } });
      }
      sb.add({ operation: "Return execution order", javaLines: [16], pythonLines: [13], variables: { result: res }, dataStructures: { ans: res }, explanation: `Task order: [${res.join(", ")}].`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 767, slug: "reorganize-string", title: "Reorganize String", difficulty: "Medium", category: "heap",
    pattern: "Max Heap Interleave", visualizer: "heap", approachId: "reorg-heap", approachName: "Greedy Most-Frequent Alternate",
    timeComplexity: "O(n log 26)", spaceComplexity: "O(1)",
    problem: "Rearrange s so no two adjacent characters are identical, or return '' if impossible.",
    intuition: ["Always pick the most frequent available character that differs from the last placed char.", "Hold the previous char in a 1-step cooldown slot before returning it to the heap.", "If heap is empty while cooldown still holds a char, return ''."],
    whyItWorks: "Greedily draining the most frequent character prevents it from bunching up at the end.",
    commonMistake: ["Forgetting to re-add prev only after picking the next character creates adjacent repeats."],
    edgeCases: ["'aaab' is impossible → ''"],
    followUp: ["Feasibility condition?", "maxFreq <= ceil(n / 2)."],
    hint: "Pop max freq char, emit it, hold previous char 1 turn.",
    javaCode: `class Solution {
    public String reorganizeString(String s) {
        int[] cnt = new int[26];
        for (char c : s.toCharArray()) cnt[c - 'a']++;
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> b[1] - a[1]);
        for (int i = 0; i < 26; i++) if (cnt[i] > 0) pq.offer(new int[]{i, cnt[i]});
        StringBuilder sb = new StringBuilder();
        int[] prev = null;
        while (!pq.isEmpty()) {
            int[] cur = pq.poll();
            sb.append((char) ('a' + cur[0]));
            cur[1]--;
            if (prev != null) { pq.offer(prev); prev = null; }
            if (cur[1] > 0) prev = cur;
        }
        return sb.length() == s.length() ? sb.toString() : "";
    }
}`,
    pythonCode: `class Solution:
    def reorganizeString(self, s: str) -> str:
        cnt = Counter(s)
        pq = [(-f, c) for c, f in cnt.items()]
        heapq.heapify(pq)
        out: list[str] = []
        prev = None
        while pq:
            f, c = heapq.heappop(pq)
            out.append(c); f += 1
            if prev: heapq.heappush(pq, prev); prev = None
            if f < 0: prev = (f, c)
        return "".join(out) if len(out) == len(s) else ""`,
    inputFields: [{ key: "s", label: "s", type: "string", placeholder: "aab" }],
    examples: [
      { name: "Valid", inputLabel: '"aab"', input: { s: "aab" }, expectedOutput: "aba" },
      { name: "Impossible", inputLabel: '"aaab"', input: { s: "aaab" }, expectedOutput: "" },
    ],
    dryRunColumns: ["picked", "out"],
    simulate: (input) => {
      const s = strVal(input.s, "aab");
      const cnt = new Map<string, number>();
      for (const c of s) cnt.set(c, (cnt.get(c) ?? 0) + 1);
      const pq = Array.from(cnt.entries());
      let prev: [string, number] | null = null;
      let out = "";
      const sb = new StepBuilder();
      while (pq.length > 0) {
        pq.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
        const cur = pq.shift()!;
        out += cur[0]; cur[1]--;
        if (prev) { pq.push(prev); prev = null; }
        if (cur[1] > 0) prev = cur;
        sb.add({ operation: `Place '${cur[0]}'`, javaLines: [11, 13, 14], pythonLines: [10, 11, 12], variables: { picked: cur[0], out }, dataStructures: { heap: pq.map(([c, f]) => `${c}:${f}`), heapTitle: "ready max-heap", ans: out }, explanation: `Appended '${cur[0]}' → "${out}".`, isIterationBoundary: true, dryRun: { picked: cur[0], out } });
      }
      const ans = out.length === s.length ? out : "";
      sb.add({ operation: `Return "${ans}"`, javaLines: [16], pythonLines: [13], variables: { result: ans }, dataStructures: { ans }, explanation: ans ? `Valid arrangement: "${ans}".` : "Impossible — return ''.", output: ans, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1405, slug: "longest-happy-string", title: "Longest Happy String", difficulty: "Medium", category: "heap",
    pattern: "Greedy Max Heap", visualizer: "heap", approachId: "happy-str", approachName: "Max-Heap Avoid Triple",
    timeComplexity: "O(a + b + c)", spaceComplexity: "O(1)",
    problem: "Build the longest string using at most a 'a's, b 'b's, c 'c's with no 'aaa', 'bbb', or 'ccc'.",
    intuition: ["Pick the letter with the highest remaining count.", "If placing it would make 3 identical in a row, pick the second-highest letter instead.", "Stop when no valid letter can be appended."],
    whyItWorks: "Always consuming the largest remaining pile while respecting the 2-in-a-row cap maximizes length.",
    commonMistake: ["Appending 2 copies blindly can waste separators."],
    edgeCases: ["(1,1,7) → 'ccaccbcc'"],
    followUp: ["Max length bound?", "Limited by 2*(x+y+1) when z dominates."],
    hint: "Use highest remaining count unless the last 2 chars already match it.",
    javaCode: `class Solution {
    public String longestDiverseString(int a, int b, int c) {
        PriorityQueue<int[]> pq = new PriorityQueue<>((x, y) -> y[1] - x[1]);
        if (a > 0) pq.offer(new int[]{'a', a});
        if (b > 0) pq.offer(new int[]{'b', b});
        if (c > 0) pq.offer(new int[]{'c', c});
        StringBuilder sb = new StringBuilder();
        while (!pq.isEmpty()) {
            int[] first = pq.poll();
            int n = sb.length();
            if (n >= 2 && sb.charAt(n - 1) == first[0] && sb.charAt(n - 2) == first[0]) {
                if (pq.isEmpty()) break;
                int[] sec = pq.poll();
                sb.append((char) sec[0]);
                if (--sec[1] > 0) pq.offer(sec);
                pq.offer(first);
            } else {
                sb.append((char) first[0]);
                if (--first[1] > 0) pq.offer(first);
            }
        }
        return sb.toString();
    }
}`,
    pythonCode: `class Solution:
    def longestDiverseString(self, a: int, b: int, c: int) -> str:
        pq = [(-cnt, ch) for cnt, ch in ((a, "a"), (b, "b"), (c, "c")) if cnt > 0]
        heapq.heapify(pq)
        out: list[str] = []
        while pq:
            cnt, ch = heapq.heappop(pq)
            if len(out) >= 2 and out[-1] == out[-2] == ch:
                if not pq: break
                cnt2, ch2 = heapq.heappop(pq)
                out.append(ch2)
                if cnt2 + 1 < 0: heapq.heappush(pq, (cnt2 + 1, ch2))
                heapq.heappush(pq, (cnt, ch))
            else:
                out.append(ch)
                if cnt + 1 < 0: heapq.heappush(pq, (cnt + 1, ch))
        return "".join(out)`,
    inputFields: [{ key: "a", label: "a", type: "number", placeholder: "1" }, { key: "b", label: "b", type: "number", placeholder: "1" }, { key: "c", label: "c", type: "number", placeholder: "7" }],
    examples: [{ name: "Example 1", inputLabel: "a=1, b=1, c=7", input: { a: 1, b: 1, c: 7 }, expectedOutput: "ccaccbcc" }],
    dryRunColumns: ["ch", "out"],
    simulate: (input) => {
      const a = numVal(input.a, 1), b = numVal(input.b, 1), c = numVal(input.c, 7);
      const pq: [string, number][] = ([["a", a], ["b", b], ["c", c]] as [string, number][]).filter((x) => x[1] > 0);
      let out = "";
      const sb = new StepBuilder();
      while (pq.length) {
        pq.sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0]));
        const first = pq.shift()!;
        const n = out.length;
        let ch = "";
        if (n >= 2 && out[n - 1] === first[0] && out[n - 2] === first[0]) {
          if (!pq.length) break;
          const sec = pq.shift()!;
          ch = sec[0]; out += ch; sec[1]--;
          if (sec[1] > 0) pq.push(sec);
          pq.push(first);
        } else {
          ch = first[0]; out += ch; first[1]--;
          if (first[1] > 0) pq.push(first);
        }
        sb.add({ operation: `Emit '${ch}'`, javaLines: [14, 18], pythonLines: [11, 15], variables: { ch, out }, dataStructures: { heap: pq.map(([k, v]) => `${k}:${v}`), heapTitle: "remaining counts", ans: out }, explanation: `Appended '${ch}' avoiding triple repeat.`, isIterationBoundary: true, dryRun: { ch, out } });
      }
      sb.add({ operation: `Return "${out}"`, javaLines: [22], pythonLines: [17], variables: { result: out }, dataStructures: { ans: out }, explanation: `Longest happy string: "${out}".`, output: out, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 1094, slug: "car-pooling", title: "Car Pooling", difficulty: "Medium", category: "heap",
    pattern: "Drop-Off Sweep / Min Heap", visualizer: "heap", approachId: "car-pool-sweep", approachName: "Event Sweep Line",
    timeComplexity: "O(n log n)", spaceComplexity: "O(n)",
    problem: "Check if a car with given capacity can pick up and drop off every trip [passengers, from, to].",
    intuition: ["Convert each trip to (+passengers at from) and (-passengers at to).", "Sort events by location (drop-offs before pickups on ties).", "If running passengers ever exceeds capacity, return false."],
    whyItWorks: "Processing drop-offs before pickups at the same stop frees seats immediately before boarding.",
    commonMistake: ["Sorting pickups before drop-offs at equal locations falsely overflows capacity."],
    edgeCases: ["Drop-off at stop 5 and pickup at stop 5 share the freed seats"],
    followUp: ["Fixed stop range 0..1000?", "Use a 1001-element difference array for O(n) time."],
    hint: "Sweep stop events processing drop-offs before pickups.",
    javaCode: `class Solution {
    public boolean carPooling(int[][] trips, int cap) {
        int[] diff = new int[1001];
        for (int[] t : trips) { diff[t[1]] += t[0]; diff[t[2]] -= t[0]; }
        int cur = 0;
        for (int d : diff) {
            cur += d;
            if (cur > cap) return false;
        }
        return true;
    }
}`,
    pythonCode: `class Solution:
    def carPooling(self, trips: list[list[int]], cap: int) -> bool:
        events: list[tuple[int, int]] = []
        for num, f, t in trips:
            events.append((f, num))
            events.append((t, -num))
        events.sort()
        cur = 0
        for _, d in events:
            cur += d
            if cur > cap: return False
        return True`,
    inputFields: [{ key: "capacity", label: "capacity", type: "number", placeholder: "4" }],
    examples: [
      { name: "Overflow", inputLabel: "[[2,1,5],[3,3,7]], cap=4", input: { trips: [[2, 1, 5], [3, 3, 7]], capacity: 4 }, expectedOutput: false },
      { name: "Fits", inputLabel: "[[2,1,5],[3,3,7]], cap=5", input: { trips: [[2, 1, 5], [3, 3, 7]], capacity: 5 }, expectedOutput: true },
    ],
    dryRunColumns: ["stop", "delta", "load"],
    simulate: (input) => {
      const trips = (Array.isArray(input.trips) ? input.trips : [[2, 1, 5], [3, 3, 7]]) as number[][];
      const cap = numVal(input.capacity, 4);
      const events: [number, number][] = [];
      for (const [n, f, t] of trips) { events.push([f, n]); events.push([t, -n]); }
      events.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      let cur = 0;
      const sb = new StepBuilder();
      for (const [stop, d] of events) {
        cur += d;
        const ok = cur <= cap;
        sb.add({ operation: `Stop ${stop}: ${d >= 0 ? "+" : ""}${d} → ${cur}/${cap}`, javaLines: [7, 8], pythonLines: [10, 11], variables: { stop, delta: d, load: cur, cap }, dataStructures: { heap: [`load=${cur}`, `cap=${cap}`], heapTitle: "bus load" }, explanation: ok ? `Within capacity (${cur}/${cap}).` : `Overflow! ${cur} > ${cap}.`, isIterationBoundary: true, dryRun: { stop, delta: d, load: cur } });
        if (!ok) {
          sb.add({ operation: "Return false", javaLines: [8], pythonLines: [11], variables: { result: false }, dataStructures: { heap: [`load=${cur}`, `cap=${cap}`] }, explanation: "Exceeded capacity.", output: false, isOutputStep: true });
          return sb.build();
        }
      }
      sb.add({ operation: "Return true", javaLines: [10], pythonLines: [12], variables: { result: true }, dataStructures: { heap: [`cap=${cap}`] }, explanation: "All trips fit cleanly.", output: true, isOutputStep: true });
      return sb.build();
    },
  }),

  // ── Trie (+1) ──
  makeNCProblem({
    id: 2707, slug: "extra-characters-in-a-string", title: "Extra Characters in a String", difficulty: "Medium", category: "trie",
    pattern: "Trie + Suffix DP", visualizer: "dp", approachId: "trie-extra-dp", approachName: "Bottom-Up DP + Dict",
    timeComplexity: "O(n² + D)", spaceComplexity: "O(n + D)",
    problem: "Partition string s using dictionary words (may reuse) minimizing leftover extra characters.",
    intuition: ["dp[i] = min extra characters in suffix s[i..].", "Baseline: skip s[i] as extra → 1 + dp[i + 1].", "Match every dictionary word starting at i (via Trie/Set): dp[i] = min(dp[i], dp[i + word.length])."],
    whyItWorks: "Checking all words starting at i tests every valid segmentation with zero recomputation.",
    commonMistake: ["Greedy longest-match fails when a shorter word yields fewer total leftovers."],
    edgeCases: ["No dictionary match returns s.length"],
    followUp: ["Why Trie over HashSet?", "Stops extending prefixes immediately on the first missing character."],
    hint: "Compute dp[i] backward trying skip (1+dp[i+1]) or any matching word.",
    javaCode: `class Solution {
    public int minExtraChar(String s, String[] dict) {
        Set<String> set = new HashSet<>(Arrays.asList(dict));
        int n = s.length();
        int[] dp = new int[n + 1];
        for (int i = n - 1; i >= 0; i--) {
            dp[i] = 1 + dp[i + 1];
            for (int j = i + 1; j <= n; j++) {
                if (set.contains(s.substring(i, j))) dp[i] = Math.min(dp[i], dp[j]);
            }
        }
        return dp[0];
    }
}`,
    pythonCode: `class Solution:
    def minExtraChar(self, s: str, dict_words: list[str]) -> int:
        words = set(dict_words)
        n = len(s)
        dp = [0] * (n + 1)
        for i in range(n - 1, -1, -1):
            dp[i] = 1 + dp[i + 1]
            for j in range(i + 1, n + 1):
                if s[i:j] in words:
                    dp[i] = min(dp[i], dp[j])
        return dp[0]`,
    inputFields: [{ key: "s", label: "s", type: "string", placeholder: "leetscode" }, { key: "dict", label: "dictionary", type: "string-array", placeholder: '["leet","code","leetcode"]' }],
    examples: [{ name: "Example 1", inputLabel: '"leetscode", ["leet","code","leetcode"]', input: { s: "leetscode", dict: ["leet", "code", "leetcode"] }, expectedOutput: 1 }],
    dryRunColumns: ["i", "dp[i]"],
    simulate: (input) => {
      const s = strVal(input.s, "leetscode");
      const set = new Set(arrOfStr(input.dict, ["leet", "code", "leetcode"]));
      const n = s.length;
      const dp = new Array(n + 1).fill(0);
      const sb = new StepBuilder();
      for (let i = n - 1; i >= 0; i--) {
        dp[i] = 1 + dp[i + 1];
        for (let j = i + 1; j <= n; j++) if (set.has(s.slice(i, j))) dp[i] = Math.min(dp[i], dp[j]);
        sb.add({ operation: `dp[${i}] = ${dp[i]}`, javaLines: [7, 9], pythonLines: [7, 10], variables: { i, suffix: s.slice(i), val: dp[i] }, dataStructures: { dp: [...dp], dpLabel: "dp[i] min extra" }, highlights: [{ target: "dp", key: i, color: "blue" }], explanation: `Best leftover chars for "${s.slice(i)}" is ${dp[i]}.`, isIterationBoundary: true, dryRun: { i, "dp[i]": dp[i] } });
      }
      sb.add({ operation: `Return ${dp[0]}`, javaLines: [12], pythonLines: [11], variables: { result: dp[0] }, dataStructures: { dp: [...dp] }, explanation: `Minimum extra characters: ${dp[0]}.`, output: dp[0], isOutputStep: true });
      return sb.build();
    },
  }),

  // ── Backtracking (+10) ──
  makeNCProblem({
    id: 1863, slug: "sum-of-all-subset-xor-totals", title: "Sum of All Subset XOR Totals", difficulty: "Easy", category: "backtracking",
    pattern: "Include / Skip XOR DFS", visualizer: "backtracking", approachId: "subset-xor-dfs", approachName: "Include/Skip Recursion",
    timeComplexity: "O(2^n)", spaceComplexity: "O(n)",
    problem: "Return the sum of XOR totals of every subset of nums.",
    intuition: ["At each index i, branch into include (xor ^ nums[i]) and skip (xor).", "At leaf i == n, return accumulated xor.", "Sum both branches."],
    whyItWorks: "Binary branching visits every one of the 2^n subsets exactly once.",
    commonMistake: ["Forgetting the empty subset (which contributes 0)."],
    edgeCases: ["Single element [x] returns x"],
    followUp: ["O(n) bit math trick?", "(OR of all elements) << (n - 1)."],
    hint: "Branch include (cur ^ nums[i]) and skip (cur).",
    javaCode: `class Solution {
    public int subsetXORSum(int[] nums) {
        return dfs(nums, 0, 0);
    }
    private int dfs(int[] a, int i, int x) {
        if (i == a.length) return x;
        return dfs(a, i + 1, x ^ a[i]) + dfs(a, i + 1, x);
    }
}`,
    pythonCode: `class Solution:
    def subsetXORSum(self, nums: list[int]) -> int:
        def dfs(i: int, x: int) -> int:
            if i == len(nums): return x
            return dfs(i + 1, x ^ nums[i]) + dfs(i + 1, x)
        return dfs(0, 0)`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[1,3]" }],
    examples: [{ name: "Example 1", inputLabel: "[1,3]", input: { nums: [1, 3] }, expectedOutput: 6 }],
    dryRunColumns: ["i", "xor", "leaf"],
    simulate: (input) => {
      const a = arrOfNum(input.nums, [1, 3]);
      const tree: RecursionNode[] = [];
      let total = 0, idSeq = 0;
      const sb = new StepBuilder();
      const dfs = (i: number, x: number, parentId: string | null, depth: number, lbl: string) => {
        const id = `n${idSeq++}`;
        tree.push({ id, parentId, label: lbl, sublabel: `x=${x}`, status: i === a.length ? "valid" : "active", depth });
        if (i === a.length) { total += x; sb.add({ operation: `Leaf xor=${x}`, javaLines: [6], pythonLines: [4], variables: { i, xor: x, total }, dataStructures: { array: a, results: [`total=${total}`] }, recursionTree: [...tree], explanation: `Subset contributes ${x}; running sum=${total}.`, isIterationBoundary: true, dryRun: { i, xor: x, leaf: "YES" } }); return; }
        dfs(i + 1, x ^ a[i], id, depth + 1, `+${a[i]}`);
        dfs(i + 1, x, id, depth + 1, `skip ${a[i]}`);
      };
      dfs(0, 0, null, 0, "root");
      sb.add({ operation: `Return ${total}`, javaLines: [3], pythonLines: [6], variables: { result: total }, dataStructures: { array: a }, recursionTree: [...tree], explanation: `Total subset XOR sum is ${total}.`, output: total, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 78, slug: "subsets", title: "Subsets", difficulty: "Medium", category: "backtracking",
    pattern: "Include / Skip Tree", visualizer: "backtracking", approachId: "subsets-bt", approachName: "Choose / Explore / Unchoose",
    timeComplexity: "O(n · 2^n)", spaceComplexity: "O(n)",
    problem: "Return all possible subsets (the power set) of distinct integers nums.",
    intuition: ["At each index i, recurse choosing nums[i], then undo and recurse skipping.", "Save a copy of path when reaching i == nums.length."],
    whyItWorks: "Every element makes a binary yes/no decision, generating all 2^n subsets without duplicates.",
    commonMistake: ["Appending `path` directly without copying saves empty mutated references."],
    edgeCases: ["Empty array returns [[]]"],
    followUp: ["Iterative approach?", "Double existing subsets for each new element."],
    hint: "Push nums[i], recurse, pop, then recurse skipping.",
    javaCode: `class Solution {
    public List<List<Integer>> subsets(int[] nums) {
        List<List<Integer>> res = new ArrayList<>();
        dfs(nums, 0, new ArrayList<>(), res);
        return res;
    }
    private void dfs(int[] a, int i, List<Integer> p, List<List<Integer>> res) {
        if (i == a.length) { res.add(new ArrayList<>(p)); return; }
        p.add(a[i]); dfs(a, i + 1, p, res);
        p.remove(p.size() - 1); dfs(a, i + 1, p, res);
    }
}`,
    pythonCode: `class Solution:
    def subsets(self, nums: list[int]) -> list[list[int]]:
        res: list[list[int]] = []
        path: list[int] = []
        def dfs(i: int) -> None:
            if i == len(nums):
                res.append(path[:]); return
            path.append(nums[i]); dfs(i + 1)
            path.pop(); dfs(i + 1)
        dfs(0)
        return res`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[1,2,3]" }],
    examples: [{ name: "Example 1", inputLabel: "[1,2]", input: { nums: [1, 2] }, expectedOutput: [[1, 2], [1], [2], []] }],
    dryRunColumns: ["i", "path", "saved"],
    simulate: (input) => {
      const a = arrOfNum(input.nums, [1, 2]);
      const res: number[][] = [];
      const path: number[] = [];
      const tree: RecursionNode[] = [];
      let seq = 0;
      const sb = new StepBuilder();
      const dfs = (i: number, pid: string | null, d: number, lbl: string) => {
        const id = `s${seq++}`;
        tree.push({ id, parentId: pid, label: lbl, sublabel: `[${path}]`, status: i === a.length ? "valid" : "active", depth: d });
        if (i === a.length) {
          res.push([...path]);
          sb.add({ operation: `Save [${path}]`, javaLines: [8], pythonLines: [7], variables: { path: [...path], count: res.length }, dataStructures: { array: a, results: res.map((x) => `[${x.join(",")}]`) }, recursionTree: [...tree], explanation: `Saved subset [${path.join(", ")}].`, isIterationBoundary: true, dryRun: { i, path: JSON.stringify(path), saved: res.length } });
          return;
        }
        path.push(a[i]); dfs(i + 1, id, d + 1, `+${a[i]}`);
        path.pop(); dfs(i + 1, id, d + 1, `skip`);
      };
      dfs(0, null, 0, "[]");
      sb.add({ operation: `Return ${res.length} subsets`, javaLines: [5], pythonLines: [11], variables: { result: res }, dataStructures: { array: a, results: res.map((x) => `[${x.join(",")}]`) }, recursionTree: [...tree], explanation: `Generated all ${res.length} subsets.`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 40, slug: "combination-sum-ii", title: "Combination Sum II", difficulty: "Medium", category: "backtracking",
    pattern: "Sorted Skip-Duplicates DFS", visualizer: "backtracking", approachId: "comb-sum-ii", approachName: "Sort + Skip Sibling Dups",
    timeComplexity: "O(2^n)", spaceComplexity: "O(n)",
    problem: "Find unique combinations summing to target where each element may be used at most once.",
    intuition: ["Sort candidates so equal numbers sit side by side.", "Skip `i > start && a[i] == a[i - 1]` to prevent duplicate branches.", "Stop early when `a[i] > rem`."],
    whyItWorks: "Skipping duplicate siblings at the same depth keeps distinct combinations while allowing identical values at different depths.",
    commonMistake: ["Using `i > 0` instead of `i > start` blocks valid combinations like [1, 1, 6]."],
    edgeCases: ["Duplicate values in candidates"],
    followUp: ["Difference from Combination Sum (#39)?", "Pass i + 1 (no reuse) and skip same-level duplicates."],
    hint: "Sort, pass i + 1, and skip i > start when a[i] == a[i - 1].",
    javaCode: `class Solution {
    public List<List<Integer>> combinationSum2(int[] c, int target) {
        Arrays.sort(c);
        List<List<Integer>> res = new ArrayList<>();
        dfs(c, 0, target, new ArrayList<>(), res);
        return res;
    }
    private void dfs(int[] c, int start, int rem, List<Integer> p, List<List<Integer>> res) {
        if (rem == 0) { res.add(new ArrayList<>(p)); return; }
        for (int i = start; i < c.length && c[i] <= rem; i++) {
            if (i > start && c[i] == c[i - 1]) continue;
            p.add(c[i]); dfs(c, i + 1, rem - c[i], p, res); p.remove(p.size() - 1);
        }
    }
}`,
    pythonCode: `class Solution:
    def combinationSum2(self, c: list[int], target: int) -> list[list[int]]:
        c.sort()
        res: list[list[int]] = []
        path: list[int] = []
        def dfs(start: int, rem: int) -> None:
            if rem == 0: res.append(path[:]); return
            for i in range(start, len(c)):
                if c[i] > rem: break
                if i > start and c[i] == c[i - 1]: continue
                path.append(c[i]); dfs(i + 1, rem - c[i]); path.pop()
        dfs(0, target)
        return res`,
    inputFields: [{ key: "candidates", label: "candidates", type: "number-array", placeholder: "[2,5,2,1,2]" }, { key: "target", label: "target", type: "number", placeholder: "5" }],
    examples: [{ name: "Example 1", inputLabel: "[2,5,2,1,2], target=5", input: { candidates: [2, 5, 2, 1, 2], target: 5 }, expectedOutput: [[1, 2, 2], [5]] }],
    dryRunColumns: ["path", "rem"],
    simulate: (input) => {
      const c = [...arrOfNum(input.candidates, [2, 5, 2, 1, 2])].sort((a, b) => a - b);
      const t = numVal(input.target, 5);
      const res: number[][] = [], path: number[] = [];
      const sb = new StepBuilder();
      const dfs = (start: number, rem: number) => {
        if (rem === 0) {
          res.push([...path]);
          sb.add({ operation: `Save [${path}]`, javaLines: [9], pythonLines: [7], variables: { path: [...path], rem }, dataStructures: { array: c, results: res.map((x) => `[${x.join(",")}]`) }, explanation: `Found combination [${path.join(", ")}].`, isIterationBoundary: true, dryRun: { path: JSON.stringify(path), rem } });
          return;
        }
        for (let i = start; i < c.length && c[i] <= rem; i++) {
          if (i > start && c[i] === c[i - 1]) continue;
          path.push(c[i]); dfs(i + 1, rem - c[i]); path.pop();
        }
      };
      dfs(0, t);
      sb.add({ operation: "Return combinations", javaLines: [6], pythonLines: [13], variables: { result: res }, dataStructures: { array: c, results: res.map((x) => `[${x.join(",")}]`) }, explanation: `Found ${res.length} unique combination(s).`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 90, slug: "subsets-ii", title: "Subsets II", difficulty: "Medium", category: "backtracking",
    pattern: "Dedup Subset Tree", visualizer: "backtracking", approachId: "subsets-ii", approachName: "Sort + Skip Same-Depth Dups",
    timeComplexity: "O(n · 2^n)", spaceComplexity: "O(n)",
    problem: "Return all unique subsets when nums may contain duplicate values.",
    intuition: ["Sort nums.", "At each DFS entry, emit current path copy.", "Loop i from start skipping `i > start && nums[i] == nums[i - 1]`."],
    whyItWorks: "Sorting + skipping adjacent duplicate siblings guarantees each unique multiset is produced once.",
    commonMistake: ["Using a Set of lists works but is slower than pruning duplicate branches."],
    edgeCases: ["All duplicate [2,2] → [[],[2],[2,2]]"],
    followUp: ["Why emit path on every DFS call?", "Every prefix represents a distinct valid subset."],
    hint: "Sort and skip i > start when nums[i] == nums[i - 1].",
    javaCode: `class Solution {
    public List<List<Integer>> subsetsWithDup(int[] nums) {
        Arrays.sort(nums);
        List<List<Integer>> res = new ArrayList<>();
        dfs(nums, 0, new ArrayList<>(), res);
        return res;
    }
    private void dfs(int[] a, int start, List<Integer> p, List<List<Integer>> res) {
        res.add(new ArrayList<>(p));
        for (int i = start; i < a.length; i++) {
            if (i > start && a[i] == a[i - 1]) continue;
            p.add(a[i]); dfs(a, i + 1, p, res); p.remove(p.size() - 1);
        }
    }
}`,
    pythonCode: `class Solution:
    def subsetsWithDup(self, nums: list[int]) -> list[list[int]]:
        nums.sort()
        res: list[list[int]] = []
        path: list[int] = []
        def dfs(start: int) -> None:
            res.append(path[:])
            for i in range(start, len(nums)):
                if i > start and nums[i] == nums[i - 1]: continue
                path.append(nums[i]); dfs(i + 1); path.pop()
        dfs(0)
        return res`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[1,2,2]" }],
    examples: [{ name: "Example 1", inputLabel: "[1,2,2]", input: { nums: [1, 2, 2] }, expectedOutput: [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]] }],
    dryRunColumns: ["path", "saved"],
    simulate: (input) => {
      const a = [...arrOfNum(input.nums, [1, 2, 2])].sort((x, y) => x - y);
      const res: number[][] = [], path: number[] = [];
      const sb = new StepBuilder();
      const dfs = (start: number) => {
        res.push([...path]);
        sb.add({ operation: `Save [${path}]`, javaLines: [9], pythonLines: [7], variables: { path: [...path], count: res.length }, dataStructures: { array: a, results: res.map((x) => `[${x.join(",")}]`) }, explanation: `Saved unique subset [${path.join(", ")}].`, isIterationBoundary: true, dryRun: { path: JSON.stringify(path), saved: res.length } });
        for (let i = start; i < a.length; i++) {
          if (i > start && a[i] === a[i - 1]) continue;
          path.push(a[i]); dfs(i + 1); path.pop();
        }
      };
      dfs(0);
      sb.add({ operation: `Return ${res.length} subsets`, javaLines: [6], pythonLines: [12], variables: { result: res }, dataStructures: { array: a, results: res.map((x) => `[${x.join(",")}]`) }, explanation: `All ${res.length} unique subsets found.`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 47, slug: "permutations-ii", title: "Permutations II", difficulty: "Medium", category: "backtracking",
    pattern: "Count-Based Permute DFS", visualizer: "backtracking", approachId: "permute-ii", approachName: "Frequency Map Backtracking",
    timeComplexity: "O(n · n!)", spaceComplexity: "O(n)",
    problem: "Return all unique permutations of nums when nums may contain duplicates.",
    intuition: ["Count occurrences of each distinct value.", "At each slot, pick every distinct value with count > 0.", "Decrement count, recurse, then restore count."],
    whyItWorks: "Iterating over distinct keys guarantees two identical choices are never tried at the same position.",
    commonMistake: ["Iterating raw indices without deduplication produces repeated permutations."],
    edgeCases: ["[1,1,2] yields 3 unique permutations instead of 6"],
    followUp: ["Why is count map cleaner than sorting + used[]?", "No sibling-skip condition needed."],
    hint: "Branch on distinct values from a frequency map.",
    javaCode: `class Solution {
    public List<List<Integer>> permuteUnique(int[] nums) {
        Map<Integer, Integer> cnt = new HashMap<>();
        for (int x : nums) cnt.merge(x, 1, Integer::sum);
        List<List<Integer>> res = new ArrayList<>();
        dfs(cnt, nums.length, new ArrayList<>(), res);
        return res;
    }
    private void dfs(Map<Integer, Integer> cnt, int n, List<Integer> p, List<List<Integer>> res) {
        if (p.size() == n) { res.add(new ArrayList<>(p)); return; }
        for (var e : cnt.entrySet()) {
            if (e.getValue() == 0) continue;
            e.setValue(e.getValue() - 1); p.add(e.getKey());
            dfs(cnt, n, p, res);
            p.remove(p.size() - 1); e.setValue(e.getValue() + 1);
        }
    }
}`,
    pythonCode: `class Solution:
    def permuteUnique(self, nums: list[int]) -> list[list[int]]:
        cnt = Counter(nums)
        res: list[list[int]] = []
        path: list[int] = []
        def dfs() -> None:
            if len(path) == len(nums):
                res.append(path[:]); return
            for k in cnt:
                if cnt[k] == 0: continue
                cnt[k] -= 1; path.append(k)
                dfs()
                path.pop(); cnt[k] += 1
        dfs()
        return res`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[1,1,2]" }],
    examples: [{ name: "Example 1", inputLabel: "[1,1,2]", input: { nums: [1, 1, 2] }, expectedOutput: [[1, 1, 2], [1, 2, 1], [2, 1, 1]] }],
    dryRunColumns: ["path", "saved"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [1, 1, 2]);
      const cnt = new Map<number, number>();
      for (const x of nums) cnt.set(x, (cnt.get(x) ?? 0) + 1);
      const keys = Array.from(cnt.keys()).sort((a, b) => a - b);
      const res: number[][] = [], path: number[] = [];
      const sb = new StepBuilder();
      const dfs = () => {
        if (path.length === nums.length) {
          res.push([...path]);
          sb.add({ operation: `Save [${path}]`, javaLines: [10], pythonLines: [8], variables: { path: [...path] }, dataStructures: { array: nums, results: res.map((x) => `[${x.join(",")}]`) }, explanation: `Saved permutation [${path.join(", ")}].`, isIterationBoundary: true, dryRun: { path: JSON.stringify(path), saved: res.length } });
          return;
        }
        for (const k of keys) {
          if (cnt.get(k) === 0) continue;
          cnt.set(k, cnt.get(k)! - 1); path.push(k); dfs(); path.pop(); cnt.set(k, cnt.get(k)! + 1);
        }
      };
      dfs();
      sb.add({ operation: `Return ${res.length} perms`, javaLines: [7], pythonLines: [15], variables: { result: res }, dataStructures: { results: res.map((x) => `[${x.join(",")}]`) }, explanation: `Found ${res.length} unique permutations.`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 131, slug: "palindrome-partitioning", title: "Palindrome Partitioning", difficulty: "Medium", category: "backtracking",
    pattern: "Prefix Palindrome DFS", visualizer: "backtracking", approachId: "pal-part", approachName: "Cut & Backtrack Palindromes",
    timeComplexity: "O(n · 2^n)", spaceComplexity: "O(n)",
    problem: "Partition s so every substring piece is a palindrome; return all possible partitions.",
    intuition: ["From index start, try every cut end = start..n-1.", "Only recurse if s[start..end] is a palindrome.", "Save partition copy when start == n."],
    whyItWorks: "Pruning non-palindrome prefixes cuts invalid branches early.",
    commonMistake: ["Forgetting to pop the added slice on backtrack."],
    edgeCases: ["Single char 'a' → [['a']]"],
    followUp: ["Speed up palindrome checks?", "Precompute a 2D boolean isPal[l][r] DP table."],
    hint: "Try every palindromic prefix starting at `start`.",
    javaCode: `class Solution {
    public List<List<String>> partition(String s) {
        List<List<String>> res = new ArrayList<>();
        dfs(s, 0, new ArrayList<>(), res);
        return res;
    }
    private void dfs(String s, int st, List<String> p, List<List<String>> res) {
        if (st == s.length()) { res.add(new ArrayList<>(p)); return; }
        for (int e = st; e < s.length(); e++) {
            if (isPal(s, st, e)) {
                p.add(s.substring(st, e + 1));
                dfs(s, e + 1, p, res);
                p.remove(p.size() - 1);
            }
        }
    }
    private boolean isPal(String s, int l, int r) {
        while (l < r) if (s.charAt(l++) != s.charAt(r--)) return false;
        return true;
    }
}`,
    pythonCode: `class Solution:
    def partition(self, s: str) -> list[list[str]]:
        res: list[list[str]] = []
        path: list[str] = []
        def dfs(st: int) -> None:
            if st == len(s): res.append(path[:]); return
            for e in range(st, len(s)):
                sub = s[st:e + 1]
                if sub == sub[::-1]:
                    path.append(sub); dfs(e + 1); path.pop()
        dfs(0)
        return res`,
    inputFields: [{ key: "s", label: "s", type: "string", placeholder: "aab" }],
    examples: [{ name: "Example 1", inputLabel: '"aab"', input: { s: "aab" }, expectedOutput: [["a", "a", "b"], ["aa", "b"]] }],
    dryRunColumns: ["path", "saved"],
    simulate: (input) => {
      const s = strVal(input.s, "aab");
      const res: string[][] = [], path: string[] = [];
      const sb = new StepBuilder();
      const pal = (a: number, b: number) => { while (a < b) if (s[a++] !== s[b--]) return false; return true; };
      const dfs = (st: number) => {
        if (st === s.length) {
          res.push([...path]);
          sb.add({ operation: `Save [${path.join("|")}]`, javaLines: [8], pythonLines: [6], variables: { path: [...path] }, dataStructures: { array: Array.from(s), results: res.map((x) => `[${x.join(",")}]`) }, explanation: `Valid palindrome partition found.`, isIterationBoundary: true, dryRun: { path: path.join("|"), saved: res.length } });
          return;
        }
        for (let e = st; e < s.length; e++) if (pal(st, e)) { path.push(s.slice(st, e + 1)); dfs(e + 1); path.pop(); }
      };
      dfs(0);
      sb.add({ operation: `Return ${res.length} partitions`, javaLines: [5], pythonLines: [12], variables: { result: res }, dataStructures: { array: Array.from(s), results: res.map((x) => `[${x.join(",")}]`) }, explanation: `Total partitions: ${res.length}.`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 473, slug: "matchsticks-to-square", title: "Matchsticks to Square", difficulty: "Medium", category: "backtracking",
    pattern: "4-Bucket Pruned DFS", visualizer: "backtracking", approachId: "matchsticks", approachName: "Descending 4-Side Fill",
    timeComplexity: "O(4^n)", spaceComplexity: "O(n)",
    problem: "Determine if all matchsticks can be used exactly once to form a square.",
    intuition: ["Total length must divide by 4 → side = sum / 4.", "Sort sticks descending so large sticks fail fast.", "Try placing each stick into 4 buckets; skip duplicate bucket sums."],
    whyItWorks: "Descending order + skipping equal bucket states drastically prunes the search tree.",
    commonMistake: ["Not checking sum % 4 != 0 wastes exponential time."],
    edgeCases: ["Any stick > sum / 4 fails immediately"],
    followUp: ["Generalized version?", "Partition to K Equal Sum Subsets (#698)."],
    hint: "Sort descending and pack sticks into 4 buckets of target sum/4.",
    javaCode: `class Solution {
    public boolean makesquare(int[] ms) {
        int sum = 0; for (int x : ms) sum += x;
        if (sum % 4 != 0) return false;
        Arrays.sort(ms);
        return dfs(ms, ms.length - 1, new int[4], sum / 4);
    }
    private boolean dfs(int[] ms, int i, int[] s, int t) {
        if (i < 0) return true;
        for (int b = 0; b < 4; b++) {
            if (s[b] + ms[i] > t || (b > 0 && s[b] == s[b - 1])) continue;
            s[b] += ms[i];
            if (dfs(ms, i - 1, s, t)) return true;
            s[b] -= ms[i];
        }
        return false;
    }
}`,
    pythonCode: `class Solution:
    def makesquare(self, ms: list[int]) -> bool:
        total = sum(ms)
        if total % 4 != 0: return False
        side = total // 4
        ms.sort(reverse=True)
        sides = [0] * 4
        def dfs(i: int) -> bool:
            if i == len(ms): return True
            for b in range(4):
                if sides[b] + ms[i] > side or (b > 0 and sides[b] == sides[b - 1]): continue
                sides[b] += ms[i]
                if dfs(i + 1): return True
                sides[b] -= ms[i]
            return False
        return dfs(0)`,
    inputFields: [{ key: "matchsticks", label: "matchsticks", type: "number-array", placeholder: "[1,1,2,2,2]" }],
    examples: [
      { name: "Valid Square", inputLabel: "[1,1,2,2,2]", input: { matchsticks: [1, 1, 2, 2, 2] }, expectedOutput: true },
      { name: "Impossible", inputLabel: "[3,3,3,3,4]", input: { matchsticks: [3, 3, 3, 3, 4] }, expectedOutput: false },
    ],
    dryRunColumns: ["stick", "sides"],
    simulate: (input) => {
      const ms = [...arrOfNum(input.matchsticks, [1, 1, 2, 2, 2])].sort((a, b) => b - a);
      const sum = ms.reduce((a, b) => a + b, 0);
      const sb = new StepBuilder();
      if (sum % 4 !== 0) { sb.add({ operation: `sum=${sum} % 4 != 0`, javaLines: [4], pythonLines: [4], variables: { sum, result: false }, dataStructures: { array: ms }, explanation: "Not divisible by 4.", output: false, isOutputStep: true, dryRun: { stick: "-", sides: "invalid" } }); return sb.build(); }
      const target = sum / 4;
      const sides = [0, 0, 0, 0];
      const dfs = (i: number): boolean => {
        if (i === ms.length) return true;
        for (let b = 0; b < 4; b++) {
          if (sides[b] + ms[i] > target || (b > 0 && sides[b] === sides[b - 1])) continue;
          sides[b] += ms[i];
          sb.add({ operation: `Put ${ms[i]} → side ${b}`, javaLines: [12], pythonLines: [12], variables: { i, stick: ms[i], target }, dataStructures: { array: [...sides], arrayLabel: `4 sides (target=${target})` }, explanation: `Sides = [${sides.join(", ")}].`, isIterationBoundary: true, dryRun: { stick: ms[i], sides: JSON.stringify(sides) } });
          if (dfs(i + 1)) return true;
          sides[b] -= ms[i];
        }
        return false;
      };
      const ok = dfs(0);
      sb.add({ operation: `Return ${ok}`, javaLines: [6], pythonLines: [16], variables: { result: ok }, dataStructures: { array: [...sides], arrayLabel: "4 sides" }, explanation: ok ? "All 4 sides equal target!" : "Cannot form square.", output: ok, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 698, slug: "partition-to-k-equal-sum-subsets", title: "Partition to K Equal Sum Subsets", difficulty: "Medium", category: "backtracking",
    pattern: "K-Bucket Pruned DFS", visualizer: "backtracking", approachId: "k-subsets-bt", approachName: "Descending Bucket Fill",
    timeComplexity: "O(k^n)", spaceComplexity: "O(n)",
    problem: "Check if nums can be partitioned into k non-empty subsets with identical sum.",
    intuition: ["Require sum % k == 0; target = sum / k.", "Sort descending to prune oversized values early.", "Assign each element into one of k buckets skipping equal bucket values."],
    whyItWorks: "Symmetry breaking (`b > 0 && buckets[b] == buckets[b - 1]`) cuts duplicate permutations of buckets.",
    commonMistake: ["Continuing to try other empty buckets after a failed empty bucket wastes huge time."],
    edgeCases: ["k = 1 always true"],
    followUp: ["Bitmask DP optimization?", "O(n · 2^n) tracking current remainder mod target."],
    hint: "Sort descending and skip identical bucket sums.",
    javaCode: `class Solution {
    public boolean canPartitionKSubsets(int[] nums, int k) {
        int sum = 0; for (int x : nums) sum += x;
        if (sum % k != 0) return false;
        Arrays.sort(nums);
        return dfs(nums, nums.length - 1, new int[k], sum / k);
    }
    private boolean dfs(int[] a, int i, int[] b, int t) {
        if (i < 0) return true;
        for (int j = 0; j < b.length; j++) {
            if (b[j] + a[i] > t || (j > 0 && b[j] == b[j - 1])) continue;
            b[j] += a[i];
            if (dfs(a, i - 1, b, t)) return true;
            b[j] -= a[i];
            if (b[j] == 0) break;
        }
        return false;
    }
}`,
    pythonCode: `class Solution:
    def canPartitionKSubsets(self, nums: list[int], k: int) -> bool:
        s = sum(nums)
        if s % k != 0: return False
        t = s // k
        nums.sort(reverse=True)
        b = [0] * k
        def dfs(i: int) -> bool:
            if i == len(nums): return True
            for j in range(k):
                if b[j] + nums[i] > t or (j > 0 and b[j] == b[j - 1]): continue
                b[j] += nums[i]
                if dfs(i + 1): return True
                b[j] -= nums[i]
                if b[j] == 0: break
            return False
        return dfs(0)`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[4,3,2,3,5,2,1]" }, { key: "k", label: "k", type: "number", placeholder: "4" }],
    examples: [{ name: "Example 1", inputLabel: "[4,3,2,3,5,2,1], k=4", input: { nums: [4, 3, 2, 3, 5, 2, 1], k: 4 }, expectedOutput: true }],
    dryRunColumns: ["x", "buckets"],
    simulate: (input) => {
      const a = [...arrOfNum(input.nums, [4, 3, 2, 3, 5, 2, 1])].sort((x, y) => y - x);
      const k = numVal(input.k, 4);
      const sum = a.reduce((x, y) => x + y, 0);
      const sb = new StepBuilder();
      if (sum % k !== 0) { sb.add({ operation: "Not divisible", javaLines: [4], pythonLines: [4], variables: { result: false }, dataStructures: { array: a }, explanation: `${sum} % ${k} != 0.`, output: false, isOutputStep: true }); return sb.build(); }
      const t = sum / k, b = new Array(k).fill(0);
      const dfs = (i: number): boolean => {
        if (i === a.length) return true;
        for (let j = 0; j < k; j++) {
          if (b[j] + a[i] > t || (j > 0 && b[j] === b[j - 1])) continue;
          b[j] += a[i];
          if (i < 6) sb.add({ operation: `Place ${a[i]} → b[${j}]`, javaLines: [12], pythonLines: [12], variables: { i, x: a[i], target: t }, dataStructures: { array: [...b], arrayLabel: `buckets (target=${t})` }, explanation: `Placed ${a[i]} into bucket ${j}.`, isIterationBoundary: true, dryRun: { x: a[i], buckets: JSON.stringify(b) } });
          if (dfs(i + 1)) return true;
          b[j] -= a[i];
          if (b[j] === 0) break;
        }
        return false;
      };
      const ok = dfs(0);
      sb.add({ operation: `Return ${ok}`, javaLines: [6], pythonLines: [17], variables: { result: ok }, dataStructures: { array: [...b], arrayLabel: "buckets" }, explanation: ok ? "Partition succeeded!" : "No valid partition.", output: ok, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 51, slug: "n-queens", title: "N-Queens", difficulty: "Hard", category: "backtracking",
    pattern: "Column & Diagonal Sets", visualizer: "matrix", approachId: "n-queens-bt", approachName: "Row-by-Row Backtracking",
    timeComplexity: "O(n!)", spaceComplexity: "O(n)",
    problem: "Place n queens on an n×n chessboard so no two attack each other; return all valid boards.",
    intuition: ["Place one queen per row.", "Block conflicts with 3 sets: col, r-c (main diagonal), r+c (anti-diagonal).", "Undo queen placement when backtracking."],
    whyItWorks: "Checking 3 HashSets validates attack-free placement in O(1) time.",
    commonMistake: ["Using r - c without recognizing diagonals share constant r - c or r + c."],
    edgeCases: ["n = 2 and n = 3 have 0 solutions"],
    followUp: ["Only count solutions?", "N-Queens II (#52) uses the same sets without rendering boards."],
    hint: "Track attacked cols, r-c, and r+c sets.",
    javaCode: `class Solution {
    public List<List<String>> solveNQueens(int n) {
        List<List<String>> res = new ArrayList<>();
        char[][] g = new char[n][n];
        for (char[] r : g) Arrays.fill(r, '.');
        dfs(0, n, g, new HashSet<>(), new HashSet<>(), new HashSet<>(), res);
        return res;
    }
    private void dfs(int r, int n, char[][] g, Set<Integer> col, Set<Integer> d1, Set<Integer> d2, List<List<String>> res) {
        if (r == n) { List<String> b = new ArrayList<>(); for (char[] row : g) b.add(new String(row)); res.add(b); return; }
        for (int c = 0; c < n; c++) {
            if (col.contains(c) || d1.contains(r - c) || d2.contains(r + c)) continue;
            col.add(c); d1.add(r - c); d2.add(r + c); g[r][c] = 'Q';
            dfs(r + 1, n, g, col, d1, d2, res);
            col.remove(c); d1.remove(r - c); d2.remove(r + c); g[r][c] = '.';
        }
    }
}`,
    pythonCode: `class Solution:
    def solveNQueens(self, n: int) -> list[list[str]]:
        res: list[list[str]] = []
        col, d1, d2 = set(), set(), set()
        board = [["."] * n for _ in range(n)]
        def dfs(r: int) -> None:
            if r == n: res.append(["".join(row) for row in board]); return
            for c in range(n):
                if c in col or (r - c) in d1 or (r + c) in d2: continue
                col.add(c); d1.add(r - c); d2.add(r + c); board[r][c] = "Q"
                dfs(r + 1)
                col.remove(c); d1.remove(r - c); d2.remove(r + c); board[r][c] = "."
        dfs(0)
        return res`,
    inputFields: [{ key: "n", label: "n", type: "number", placeholder: "4" }],
    examples: [{ name: "n = 4", inputLabel: "n = 4", input: { n: 4 }, expectedOutput: [[".Q..", "...Q", "Q...", "..Q."], ["..Q.", "Q...", "...Q", ".Q.."]] }],
    dryRunColumns: ["sol#", "row0"],
    simulate: (input) => {
      const n = numVal(input.n, 4);
      const res: string[][] = [];
      const col = new Set<number>(), d1 = new Set<number>(), d2 = new Set<number>();
      const board = Array.from({ length: n }, () => Array(n).fill("."));
      const sb = new StepBuilder();
      const dfs = (r: number) => {
        if (r === n) {
          const snap = board.map((row) => row.join(""));
          res.push(snap);
          sb.add({ operation: `Found solution #${res.length}`, javaLines: [10], pythonLines: [7], variables: { solutions: res.length }, dataStructures: { grid: board.map((row) => [...row]), gridTitle: `${n}×${n} board` }, explanation: `Valid placement #${res.length}.`, isIterationBoundary: true, dryRun: { "sol#": res.length, row0: snap[0] } });
          return;
        }
        for (let c = 0; c < n; c++) {
          if (col.has(c) || d1.has(r - c) || d2.has(r + c)) continue;
          col.add(c); d1.add(r - c); d2.add(r + c); board[r][c] = "Q";
          dfs(r + 1);
          col.delete(c); d1.delete(r - c); d2.delete(r + c); board[r][c] = ".";
        }
      };
      dfs(0);
      sb.add({ operation: `Return ${res.length} board(s)`, javaLines: [7], pythonLines: [14], variables: { result: res }, dataStructures: { grid: res[0] ? res[0].map((r) => Array.from(r)) : board, gridTitle: "first solution" }, explanation: `Found ${res.length} valid solution(s).`, output: res, isOutputStep: true });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 140, slug: "word-break-ii", title: "Word Break II", difficulty: "Hard", category: "backtracking",
    pattern: "Memoized Split DFS", visualizer: "backtracking", approachId: "word-break-ii", approachName: "Top-Down Memo DFS",
    timeComplexity: "O(2^n)", spaceComplexity: "O(2^n)",
    problem: "Insert spaces into s to construct all valid sentences using dictionary words.",
    intuition: ["For index i, try every word matching s.startsWith(word, i).", "Recurse on i + word.length to get suffix sentences.", "Memoize results per start index i."],
    whyItWorks: "Memoizing suffix sentence lists avoids recomputing identical tails.",
    commonMistake: ["Rebuilding strings without caching explodes on repeated-prefix inputs."],
    edgeCases: ["Unsplittable string returns []"],
    followUp: ["When is output size exponential?", "Inputs like 'aaaa...' with ['a','aa']."],
    hint: "Memoize list of valid suffix sentences at each start index i.",
    javaCode: `class Solution {
    public List<String> wordBreak(String s, List<String> dict) {
        Set<String> set = new HashSet<>(dict);
        Map<Integer, List<String>> memo = new HashMap<>();
        return dfs(s, 0, set, memo);
    }
    private List<String> dfs(String s, int i, Set<String> set, Map<Integer, List<String>> memo) {
        if (memo.containsKey(i)) return memo.get(i);
        List<String> res = new ArrayList<>();
        if (i == s.length()) { res.add(""); return res; }
        for (int j = i + 1; j <= s.length(); j++) {
            String w = s.substring(i, j);
            if (set.contains(w)) {
                for (String tail : dfs(s, j, set, memo)) {
                    res.add(tail.isEmpty() ? w : w + " " + tail);
                }
            }
        }
        memo.put(i, res);
        return res;
    }
}`,
    pythonCode: `class Solution:
    def wordBreak(self, s: str, wordDict: list[str]) -> list[str]:
        words = set(wordDict)
        memo: dict[int, list[str]] = {}
        def dfs(i: int) -> list[str]:
            if i in memo: return memo[i]
            if i == len(s): return [""]
            res: list[str] = []
            for j in range(i + 1, len(s) + 1):
                w = s[i:j]
                if w in words:
                    for tail in dfs(j):
                        res.append(w if not tail else w + " " + tail)
            memo[i] = res
            return res
        return dfs(0)`,
    inputFields: [{ key: "s", label: "s", type: "string", placeholder: "catsanddog" }, { key: "dict", label: "wordDict", type: "string-array", placeholder: '["cat","cats","and","sand","dog"]' }],
    examples: [{ name: "Example 1", inputLabel: '"catsanddog"', input: { s: "catsanddog", dict: ["cat", "cats", "and", "sand", "dog"] }, expectedOutput: ["cat sand dog", "cats and dog"] }],
    dryRunColumns: ["i", "matches"],
    simulate: (input) => {
      const s = strVal(input.s, "catsanddog");
      const set = new Set(arrOfStr(input.dict, ["cat", "cats", "and", "sand", "dog"]));
      const memo = new Map<number, string[]>();
      const sb = new StepBuilder();
      const dfs = (i: number): string[] => {
        if (memo.has(i)) return memo.get(i)!;
        if (i === s.length) return [""];
        const res: string[] = [];
        for (let j = i + 1; j <= s.length; j++) {
          const w = s.slice(i, j);
          if (set.has(w)) {
            for (const tail of dfs(j)) res.push(tail ? `${w} ${tail}` : w);
          }
        }
        memo.set(i, res);
        sb.add({ operation: `memo[${i}] (${res.length} ways)`, javaLines: [19], pythonLines: [14], variables: { i, suffix: s.slice(i), count: res.length }, dataStructures: { array: Array.from(s), arrayLabel: "s", results: [...res] }, explanation: `Computed ${res.length} sentence(s) from index ${i}.`, isIterationBoundary: true, dryRun: { i, matches: res.length } });
        return res;
      };
      const ans = dfs(0);
      sb.add({ operation: `Return ${ans.length} sentence(s)`, javaLines: [5], pythonLines: [16], variables: { result: ans }, dataStructures: { results: ans, ans }, explanation: `All sentences: ${JSON.stringify(ans)}.`, output: ans, isOutputStep: true });
      return sb.build();
    },
  }),
];
