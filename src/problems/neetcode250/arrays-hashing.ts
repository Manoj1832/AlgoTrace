import type { ProblemDefinition } from "@/engine/types";
import {
  StepBuilder,
  arrOfNum,
  arrOfStr,
  makeNCProblem,
  numVal,
} from "./helpers";

export const NC_ARRAYS_HASHING: ProblemDefinition[] = [
  makeNCProblem({
    id: 1929,
    slug: "concatenation-of-array",
    title: "Concatenation of Array",
    difficulty: "Easy",
    category: "array-string",
    pattern: "Index Mirroring",
    visualizer: "array",
    approachId: "mirror-fill",
    approachName: "Single-Pass Mirror Fill",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    problem: "Given nums of length n, return ans of length 2n where ans[i] = ans[i + n] = nums[i].",
    intuition: [
      "Allocate an array ans of size 2 * n.",
      "Walk i from 0 to n - 1 once.",
      "Write nums[i] into both i and i + n in the same step.",
    ],
    whyItWorks: "Every element is copied to its first and second half simultaneously in one linear scan.",
    commonMistake: ["Off-by-one loop bounds or mutating nums while reading it."],
    edgeCases: ["Single element [5] → [5, 5]", "Empty array [] → []"],
    followUp: ["Can you extend to k copies?", "Write ans[i + t * n] for t in 0..k-1."],
    hint: "Fill ans[i] and ans[i + n] together.",
    javaCode: `class Solution {
    public int[] getConcatenation(int[] nums) {
        int n = nums.length;
        int[] ans = new int[2 * n];
        for (int i = 0; i < n; i++) {
            ans[i] = nums[i];
            ans[i + n] = nums[i];
        }
        return ans;
    }
}`,
    pythonCode: `class Solution:
    def getConcatenation(self, nums: list[int]) -> list[int]:
        n = len(nums)
        ans = [0] * (2 * n)
        for i, v in enumerate(nums):
            ans[i] = v
            ans[i + n] = v
        return ans`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[1,2,1]" }],
    validateInput: (inp) => (Array.isArray(inp.nums) ? null : "Enter an integer array."),
    examples: [
      { name: "Example 1", inputLabel: "[1,2,1]", input: { nums: [1, 2, 1] }, expectedOutput: [1, 2, 1, 1, 2, 1] },
      { name: "Example 2", inputLabel: "[1,3,2,1]", input: { nums: [1, 3, 2, 1] }, expectedOutput: [1, 3, 2, 1, 1, 3, 2, 1] },
    ],
    dryRunColumns: ["i", "val", "writes"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [1, 2, 1]);
      const n = nums.length;
      const ans = new Array<number | string>(2 * n).fill("·");
      const sb = new StepBuilder();
      sb.add({
        operation: `Allocate ans[${2 * n}]`,
        javaLines: [3, 4],
        pythonLines: [3, 4],
        variables: { n, size: 2 * n },
        dataStructures: { array: nums, arrayLabel: "nums", ans: [...ans] },
        explanation: `Create empty target array of length ${2 * n}.`,
        dryRun: { i: "-", val: "-", writes: "init" },
      });
      for (let i = 0; i < n; i++) {
        ans[i] = nums[i];
        ans[i + n] = nums[i];
        sb.add({
          operation: `Mirror nums[${i}]=${nums[i]}`,
          javaLines: [6, 7],
          pythonLines: [6, 7],
          variables: { i, val: nums[i], mirrorIdx: i + n },
          pointers: { i },
          dataStructures: { array: nums, arrayLabel: "nums", ans: [...ans] },
          highlights: [{ target: "array", key: i, color: "green", label: "copy" }],
          explanation: `Write ${nums[i]} to ans[${i}] and ans[${i + n}].`,
          isIterationBoundary: true,
          dryRun: { i, val: nums[i], writes: `ans[${i}],ans[${i + n}]` },
        });
      }
      const finalAns = ans.map(Number);
      sb.add({
        operation: "Return ans",
        javaLines: [9],
        pythonLines: [8],
        variables: { result: finalAns },
        dataStructures: { array: nums, arrayLabel: "nums", ans: finalAns },
        explanation: `Returned concatenated array of length ${2 * n}.`,
        output: finalAns,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 217,
    slug: "contains-duplicate",
    title: "Contains Duplicate",
    difficulty: "Easy",
    category: "array-string",
    pattern: "HashSet Lookup",
    visualizer: "hashmap",
    approachId: "hashset-seen",
    approachName: "HashSet Seen Check",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    problem: "Return true if any integer appears at least twice in nums, otherwise return false.",
    intuition: [
      "Keep a HashSet of numbers seen so far.",
      "Before adding x, check if x is already in seen.",
      "On the first hit, immediately return true.",
    ],
    whyItWorks: "HashSet lookups run in O(1) average time, detecting any repeat on the very first second occurrence.",
    commonMistake: ["Using sorting mutates the input and costs O(n log n) instead of O(n)."],
    edgeCases: ["Empty or single-element array → false", "Negative duplicates like [-1, -1] → true"],
    followUp: ["What if space must be O(1)?", "Sort first in O(n log n) and compare adjacent pairs."],
    hint: "Track previously visited numbers in a Set.",
    javaCode: `class Solution {
    public boolean containsDuplicate(int[] nums) {
        Set<Integer> seen = new HashSet<>();
        for (int x : nums) {
            if (seen.contains(x)) return true;
            seen.add(x);
        }
        return false;
    }
}`,
    pythonCode: `class Solution:
    def containsDuplicate(self, nums: list[int]) -> bool:
        seen: set[int] = set()
        for x in nums:
            if x in seen:
                return True
            seen.add(x)
        return False`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[1,2,3,1]" }],
    validateInput: (inp) => (Array.isArray(inp.nums) ? null : "Enter an integer array."),
    examples: [
      { name: "Duplicate", inputLabel: "[1,2,3,1]", input: { nums: [1, 2, 3, 1] }, expectedOutput: true },
      { name: "Distinct", inputLabel: "[1,2,3,4]", input: { nums: [1, 2, 3, 4] }, expectedOutput: false },
    ],
    dryRunColumns: ["i", "x", "inSeen", "size"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [1, 2, 3, 1]);
      const seen = new Set<number>();
      const sb = new StepBuilder();
      for (let i = 0; i < nums.length; i++) {
        const x = nums[i];
        const hit = seen.has(x);
        const mapView: Record<string, string> = {};
        for (const v of seen) mapView[String(v)] = "seen";
        if (hit) {
          sb.add({
            operation: `Duplicate ${x}!`,
            javaLines: [5],
            pythonLines: [5, 6],
            variables: { i, x, inSeen: true, result: true },
            pointers: { i },
            dataStructures: { array: nums, arrayLabel: "nums", map: mapView, mapTitle: "seen set" },
            highlights: [{ target: "array", key: i, color: "red", label: "dup" }],
            condition: `${x} in seen`,
            conditionResult: true,
            explanation: `${x} is already in seen — return true immediately.`,
            output: true,
            isOutputStep: true,
            dryRun: { i, x, inSeen: "YES", size: seen.size },
          });
          return sb.build();
        }
        seen.add(x);
        mapView[String(x)] = "seen";
        sb.add({
          operation: `Add ${x} to seen`,
          javaLines: [6],
          pythonLines: [7],
          variables: { i, x, inSeen: false, size: seen.size },
          pointers: { i },
          dataStructures: { array: nums, arrayLabel: "nums", map: mapView, mapTitle: "seen set" },
          highlights: [{ target: "array", key: i, color: "green", label: "new" }],
          condition: `${x} in seen`,
          conditionResult: false,
          explanation: `${x} is new — insert into seen (size ${seen.size}).`,
          isIterationBoundary: true,
          dryRun: { i, x, inSeen: "no", size: seen.size },
        });
      }
      const mapView: Record<string, string> = {};
      for (const v of seen) mapView[String(v)] = "seen";
      sb.add({
        operation: "Return false",
        javaLines: [8],
        pythonLines: [8],
        variables: { result: false },
        dataStructures: { array: nums, arrayLabel: "nums", map: mapView, mapTitle: "seen set" },
        explanation: "All elements were unique — return false.",
        output: false,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 705,
    slug: "design-hashset",
    title: "Design HashSet",
    difficulty: "Easy",
    category: "array-string",
    pattern: "Chained Hash Buckets",
    visualizer: "hashmap",
    approachId: "bucket-hashset",
    approachName: "Bucket Array (mod 7)",
    timeComplexity: "O(1) avg",
    spaceComplexity: "O(n)",
    problem: "Design a HashSet supporting add, remove, and contains without built-in hash tables.",
    intuition: [
      "Hash each key into bucket = key % B.",
      "Store colliding keys inside that bucket's list.",
      "Check membership before inserting so keys stay unique.",
    ],
    whyItWorks: "Separate chaining spreads keys uniformly across buckets for O(1) expected lookups.",
    commonMistake: ["Inserting duplicate keys into the same bucket list."],
    edgeCases: ["Removing a missing key is a safe no-op", "Collisions share one bucket"],
    followUp: ["How do you keep load factor low?", "Resize and rehash when size / buckets > 0.75."],
    hint: "Use bucket = key % size with per-bucket lists.",
    javaCode: `class MyHashSet {
    private static final int B = 7;
    private final List<Integer>[] buckets = new ArrayList[B];
    public MyHashSet() {
        for (int i = 0; i < B; i++) buckets[i] = new ArrayList<>();
    }
    public void add(int key) {
        List<Integer> b = buckets[key % B];
        if (!b.contains(key)) b.add(key);
    }
    public void remove(int key) {
        buckets[key % B].remove(Integer.valueOf(key));
    }
    public boolean contains(int key) {
        return buckets[key % B].contains(key);
    }
}`,
    pythonCode: `class MyHashSet:
    def __init__(self) -> None:
        self.b = 7
        self.buckets: list[list[int]] = [[] for _ in range(self.b)]
    def add(self, key: int) -> None:
        bucket = self.buckets[key % self.b]
        if key not in bucket:
            bucket.append(key)
    def remove(self, key: int) -> None:
        bucket = self.buckets[key % self.b]
        if key in bucket:
            bucket.remove(key)
    def contains(self, key: int) -> bool:
        return key in self.buckets[key % self.b]`,
    inputFields: [{ key: "ops", label: "ops (JSON)", type: "string-array", placeholder: '["add 1","add 8","contains 8","remove 1","contains 1"]' }],
    examples: [
      { name: "Collision Demo", inputLabel: "add 1, add 8, contains 8, remove 1, contains 1", input: { ops: ["add 1", "add 8", "contains 8", "remove 1", "contains 1"] }, expectedOutput: [true, false] },
    ],
    dryRunColumns: ["op", "bucket", "result"],
    simulate: (input) => {
      const ops = arrOfStr(input.ops, ["add 1", "add 8", "contains 8", "remove 1", "contains 1"]);
      const B = 7;
      const buckets: number[][] = Array.from({ length: B }, () => []);
      const results: boolean[] = [];
      const sb = new StepBuilder();
      const viewMap = () => {
        const m: Record<string, string> = {};
        buckets.forEach((b, idx) => { m[`b${idx}`] = `[${b.join(",")}]`; });
        return m;
      };
      for (const op of ops) {
        const [cmd, rawK] = op.trim().split(/\s+/);
        const key = Number(rawK ?? 0);
        const bi = ((key % B) + B) % B;
        let out = "-";
        if (cmd === "add") {
          if (!buckets[bi].includes(key)) buckets[bi].push(key);
          sb.add({
            operation: `add(${key}) → b${bi}`,
            javaLines: [8, 9],
            pythonLines: [6, 7, 8],
            variables: { op, key, bucket: bi },
            dataStructures: { array: ops, arrayLabel: "ops", map: viewMap(), mapTitle: "buckets (mod 7)", ans: [...results] },
            explanation: `Hash ${key} % 7 = ${bi}; bucket now [${buckets[bi].join(", ")}].`,
            isIterationBoundary: true,
            dryRun: { op, bucket: bi, result: "ok" },
          });
        } else if (cmd === "remove") {
          buckets[bi] = buckets[bi].filter((x) => x !== key);
          sb.add({
            operation: `remove(${key}) from b${bi}`,
            javaLines: [12],
            pythonLines: [10, 11, 12],
            variables: { op, key, bucket: bi },
            dataStructures: { array: ops, arrayLabel: "ops", map: viewMap(), mapTitle: "buckets (mod 7)", ans: [...results] },
            explanation: `Removed ${key} from bucket ${bi} if present.`,
            isIterationBoundary: true,
            dryRun: { op, bucket: bi, result: "ok" },
          });
        } else {
          const found = buckets[bi].includes(key);
          results.push(found);
          out = String(found);
          sb.add({
            operation: `contains(${key}) → ${out}`,
            javaLines: [15],
            pythonLines: [14],
            variables: { op, key, bucket: bi, found },
            dataStructures: { array: ops, arrayLabel: "ops", map: viewMap(), mapTitle: "buckets (mod 7)", ans: [...results] },
            explanation: `Looked up ${key} in bucket ${bi}: ${found}.`,
            isIterationBoundary: true,
            dryRun: { op, bucket: bi, result: out },
          });
        }
      }
      sb.add({
        operation: "Return query results",
        javaLines: [15],
        pythonLines: [14],
        variables: { result: results },
        dataStructures: { array: ops, arrayLabel: "ops", map: viewMap(), mapTitle: "buckets (mod 7)", ans: results },
        explanation: `Completed all operations. Contains results: ${JSON.stringify(results)}.`,
        output: results,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 706,
    slug: "design-hashmap",
    title: "Design HashMap",
    difficulty: "Easy",
    category: "array-string",
    pattern: "Chained Key-Value Buckets",
    visualizer: "hashmap",
    approachId: "bucket-hashmap",
    approachName: "Bucket Array (mod 7)",
    timeComplexity: "O(1) avg",
    spaceComplexity: "O(n)",
    problem: "Design a HashMap supporting put(key, value), get(key), and remove(key) returning -1 when absent.",
    intuition: [
      "Hash each key into bucket = key % B.",
      "Store [key, value] pairs in each bucket.",
      "Update in place when the key already exists.",
    ],
    whyItWorks: "Chaining resolves hash collisions while keeping average operations constant time.",
    commonMistake: ["Appending a second copy of an existing key instead of overwriting its value."],
    edgeCases: ["get on missing key returns -1", "put overwrites previous value"],
    followUp: ["How would you delete in O(1) inside a bucket?", "Use a doubly linked list or swap-with-last."],
    hint: "Store key→value entries inside each hashed bucket.",
    javaCode: `class MyHashMap {
    private static final int B = 7;
    private final List<int[]>[] buckets = new ArrayList[B];
    public MyHashMap() {
        for (int i = 0; i < B; i++) buckets[i] = new ArrayList<>();
    }
    public void put(int key, int val) {
        for (int[] e : buckets[key % B]) if (e[0] == key) { e[1] = val; return; }
        buckets[key % B].add(new int[]{key, val});
    }
    public int get(int key) {
        for (int[] e : buckets[key % B]) if (e[0] == key) return e[1];
        return -1;
    }
    public void remove(int key) {
        buckets[key % B].removeIf(e -> e[0] == key);
    }
}`,
    pythonCode: `class MyHashMap:
    def __init__(self) -> None:
        self.b = 7
        self.buckets: list[list[list[int]]] = [[] for _ in range(self.b)]
    def put(self, key: int, val: int) -> None:
        for e in self.buckets[key % self.b]:
            if e[0] == key:
                e[1] = val; return
        self.buckets[key % self.b].append([key, val])
    def get(self, key: int) -> int:
        for e in self.buckets[key % self.b]:
            if e[0] == key:
                return e[1]
        return -1
    def remove(self, key: int) -> None:
        bi = key % self.b
        self.buckets[bi] = [e for e in self.buckets[bi] if e[0] != key]`,
    inputFields: [{ key: "ops", label: "ops (JSON)", type: "string-array", placeholder: '["put 1 10","put 8 20","get 1","put 1 99","get 1","remove 8","get 8"]' }],
    examples: [
      { name: "Put / Get / Remove", inputLabel: "put(1,10), put(8,20), get(1), put(1,99), get(1), remove(8), get(8)", input: { ops: ["put 1 10", "put 8 20", "get 1", "put 1 99", "get 1", "remove 8", "get 8"] }, expectedOutput: [10, 99, -1] },
    ],
    dryRunColumns: ["op", "bucket", "result"],
    simulate: (input) => {
      const ops = arrOfStr(input.ops, ["put 1 10", "put 8 20", "get 1", "put 1 99", "get 1", "remove 8", "get 8"]);
      const B = 7;
      const buckets: [number, number][][] = Array.from({ length: B }, () => []);
      const results: number[] = [];
      const sb = new StepBuilder();
      const view = () => {
        const m: Record<string, string> = {};
        buckets.forEach((b, i) => { m[`b${i}`] = b.map(([k, v]) => `${k}:${v}`).join(", ") || "∅"; });
        return m;
      };
      for (const op of ops) {
        const [cmd, rk, rv] = op.trim().split(/\s+/);
        const k = Number(rk ?? 0);
        const bi = ((k % B) + B) % B;
        if (cmd === "put") {
          const v = Number(rv ?? 0);
          const found = buckets[bi].find((e) => e[0] === k);
          if (found) found[1] = v;
          else buckets[bi].push([k, v]);
          sb.add({
            operation: `put(${k}, ${v}) → b${bi}`,
            javaLines: [8, 9],
            pythonLines: [6, 7, 8, 9],
            variables: { op, key: k, val: v, bucket: bi },
            dataStructures: { array: ops, arrayLabel: "ops", map: view(), mapTitle: "buckets", ans: [...results] },
            explanation: `Store ${k}:${v} in bucket ${bi}.`,
            isIterationBoundary: true,
            dryRun: { op, bucket: bi, result: "ok" },
          });
        } else if (cmd === "remove") {
          buckets[bi] = buckets[bi].filter((e) => e[0] !== k);
          sb.add({
            operation: `remove(${k}) from b${bi}`,
            javaLines: [16],
            pythonLines: [16, 17],
            variables: { op, key: k, bucket: bi },
            dataStructures: { array: ops, arrayLabel: "ops", map: view(), mapTitle: "buckets", ans: [...results] },
            explanation: `Remove key ${k} from bucket ${bi}.`,
            isIterationBoundary: true,
            dryRun: { op, bucket: bi, result: "ok" },
          });
        } else {
          const found = buckets[bi].find((e) => e[0] === k);
          const ans = found ? found[1] : -1;
          results.push(ans);
          sb.add({
            operation: `get(${k}) → ${ans}`,
            javaLines: [12, 13],
            pythonLines: [11, 12, 13, 14],
            variables: { op, key: k, bucket: bi, ans },
            dataStructures: { array: ops, arrayLabel: "ops", map: view(), mapTitle: "buckets", ans: [...results] },
            explanation: found ? `Found ${k} → ${ans} in bucket ${bi}.` : `Key ${k} absent in bucket ${bi} → -1.`,
            isIterationBoundary: true,
            dryRun: { op, bucket: bi, result: ans },
          });
        }
      }
      sb.add({
        operation: "Return get() results",
        javaLines: [12],
        pythonLines: [13],
        variables: { result: results },
        dataStructures: { array: ops, arrayLabel: "ops", map: view(), mapTitle: "buckets", ans: results },
        explanation: `Finished! Lookup results: ${JSON.stringify(results)}.`,
        output: results,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 912,
    slug: "sort-an-array",
    title: "Sort an Array",
    difficulty: "Medium",
    category: "array-string",
    pattern: "Merge Sort",
    visualizer: "array",
    approachId: "merge-sort",
    approachName: "Top-Down Merge Sort",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    problem: "Sort an integer array nums in ascending order without built-in sort in O(n log n) time.",
    intuition: [
      "Split array at mid = (l + r) / 2 until slices have size 1.",
      "Merge two sorted halves by picking the smaller front element.",
      "Write merged elements back into nums[l..r].",
    ],
    whyItWorks: "Every merge combines two sorted halves in linear time across log n recursion levels.",
    commonMistake: ["Using quicksort without random pivot degrades to O(n²) on already-sorted input."],
    edgeCases: ["Duplicate values stay stable", "Single element already sorted"],
    followUp: ["Can you sort in O(1) extra space?", "Use Heap Sort — also guaranteed O(n log n)."],
    hint: "Divide in half recursively, then merge sorted halves.",
    javaCode: `class Solution {
    public int[] sortArray(int[] nums) {
        mergeSort(nums, 0, nums.length - 1);
        return nums;
    }
    private void mergeSort(int[] a, int l, int r) {
        if (l >= r) return;
        int m = (l + r) >>> 1;
        mergeSort(a, l, m);
        mergeSort(a, m + 1, r);
        int[] tmp = new int[r - l + 1];
        int i = l, j = m + 1, k = 0;
        while (i <= m && j <= r) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
        while (i <= m) tmp[k++] = a[i++];
        while (j <= r) tmp[k++] = a[j++];
        System.arraycopy(tmp, 0, a, l, tmp.length);
    }
}`,
    pythonCode: `class Solution:
    def sortArray(self, nums: list[int]) -> list[int]:
        def sort(l: int, r: int) -> None:
            if l >= r:
                return
            m = (l + r) // 2
            sort(l, m)
            sort(m + 1, r)
            tmp = []
            i, j = l, m + 1
            while i <= m and j <= r:
                if nums[i] <= nums[j]:
                    tmp.append(nums[i]); i += 1
                else:
                    tmp.append(nums[j]); j += 1
            tmp.extend(nums[i:m + 1])
            tmp.extend(nums[j:r + 1])
            nums[l:r + 1] = tmp
        sort(0, len(nums) - 1)
        return nums`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[5,2,3,1]" }],
    examples: [
      { name: "Example 1", inputLabel: "[5,2,3,1]", input: { nums: [5, 2, 3, 1] }, expectedOutput: [1, 2, 3, 5] },
      { name: "Duplicates", inputLabel: "[5,1,1,2,0,0]", input: { nums: [5, 1, 1, 2, 0, 0] }, expectedOutput: [0, 0, 1, 1, 2, 5] },
    ],
    dryRunColumns: ["range", "mid", "merged"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [5, 2, 3, 1]);
      const a = [...nums];
      const sb = new StepBuilder();
      const mergeSort = (l: number, r: number) => {
        if (l >= r) return;
        const m = (l + r) >> 1;
        mergeSort(l, m);
        mergeSort(m + 1, r);
        const tmp: number[] = [];
        let i = l, j = m + 1;
        while (i <= m && j <= r) tmp.push(a[i] <= a[j] ? a[i++] : a[j++]);
        while (i <= m) tmp.push(a[i++]);
        while (j <= r) tmp.push(a[j++]);
        for (let k = 0; k < tmp.length; k++) a[l + k] = tmp[k];
        sb.add({
          operation: `Merge [${l}..${m}] & [${m + 1}..${r}]`,
          javaLines: [13, 16],
          pythonLines: [11, 18],
          variables: { l, m, r, slice: [...tmp] },
          pointers: { l, r },
          dataStructures: { array: [...a], arrayLabel: "nums", windowRange: [l, r] },
          explanation: `Merged sorted halves into [${tmp.join(", ")}] at indices [${l}..${r}].`,
          isIterationBoundary: true,
          dryRun: { range: `[${l}..${r}]`, mid: m, merged: JSON.stringify(tmp) },
        });
      };
      mergeSort(0, a.length - 1);
      sb.add({
        operation: "Return sorted nums",
        javaLines: [4],
        pythonLines: [20],
        variables: { result: a },
        dataStructures: { array: [...a], arrayLabel: "nums" },
        explanation: `Fully sorted: [${a.join(", ")}].`,
        output: a,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 75,
    slug: "sort-colors",
    title: "Sort Colors",
    difficulty: "Medium",
    category: "array-string",
    pattern: "Dutch National Flag",
    visualizer: "array",
    approachId: "dutch-flag",
    approachName: "3-Way Partition",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Sort an array containing only 0, 1, and 2 in-place in a single pass.",
    intuition: [
      "Keep low (end of 0s), mid (scanner), high (start of 2s).",
      "On 0: swap mid with low and advance both. On 1: advance mid.",
      "On 2: swap mid with high and decrement high ONLY (re-inspect swapped value).",
    ],
    whyItWorks: "Invariant keeps [0..low-1]=0, [low..mid-1]=1, [high+1..n-1]=2 after every swap.",
    commonMistake: ["Advancing mid after swapping with high skips inspecting the newly arrived element."],
    edgeCases: ["Already sorted [0,1,2]", "All twos [2,2,2]"],
    followUp: ["How many passes?", "Exactly one pass, constant extra space."],
    hint: "Partition with three pointers: low, mid, high.",
    javaCode: `class Solution {
    public void sortColors(int[] nums) {
        int l = 0, m = 0, h = nums.length - 1;
        while (m <= h) {
            if (nums[m] == 0) { swap(nums, l++, m++); }
            else if (nums[m] == 1) { m++; }
            else { swap(nums, m, h--); }
        }
    }
    private void swap(int[] a, int i, int j) {
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }
}`,
    pythonCode: `class Solution:
    def sortColors(self, nums: list[int]) -> None:
        l = m = 0
        h = len(nums) - 1
        while m <= h:
            if nums[m] == 0:
                nums[l], nums[m] = nums[m], nums[l]
                l += 1; m += 1
            elif nums[m] == 1:
                m += 1
            else:
                nums[m], nums[h] = nums[h], nums[m]
                h -= 1`,
    inputFields: [{ key: "nums", label: "nums (0,1,2)", type: "number-array", placeholder: "[2,0,2,1,1,0]" }],
    examples: [
      { name: "Example 1", inputLabel: "[2,0,2,1,1,0]", input: { nums: [2, 0, 2, 1, 1, 0] }, expectedOutput: [0, 0, 1, 1, 2, 2] },
      { name: "Example 2", inputLabel: "[2,0,1]", input: { nums: [2, 0, 1] }, expectedOutput: [0, 1, 2] },
    ],
    dryRunColumns: ["l", "m", "h", "val", "array"],
    simulate: (input) => {
      const a = [...arrOfNum(input.nums, [2, 0, 2, 1, 1, 0])];
      let l = 0, m = 0, h = a.length - 1;
      const sb = new StepBuilder();
      while (m <= h) {
        const v = a[m];
        if (v === 0) {
          [a[l], a[m]] = [a[m], a[l]];
          sb.add({
            operation: `0 → swap l=${l}, m=${m}`,
            javaLines: [5],
            pythonLines: [6, 7, 8],
            variables: { l, m, h, val: v },
            pointers: { l, m, h },
            dataStructures: { array: [...a], arrayLabel: "nums" },
            highlights: [{ target: "array", key: l, color: "green", label: "0" }],
            explanation: `Move 0 into left partition at ${l}; advance l and m.`,
            isIterationBoundary: true,
            dryRun: { l, m, h, val: v, array: JSON.stringify(a) },
          });
          l++; m++;
        } else if (v === 1) {
          sb.add({
            operation: `1 → keep at m=${m}`,
            javaLines: [6],
            pythonLines: [9, 10],
            variables: { l, m, h, val: v },
            pointers: { l, m, h },
            dataStructures: { array: [...a], arrayLabel: "nums" },
            highlights: [{ target: "array", key: m, color: "yellow", label: "1" }],
            explanation: `1 stays in middle region; advance m.`,
            isIterationBoundary: true,
            dryRun: { l, m, h, val: v, array: JSON.stringify(a) },
          });
          m++;
        } else {
          [a[m], a[h]] = [a[h], a[m]];
          sb.add({
            operation: `2 → swap m=${m}, h=${h}`,
            javaLines: [7],
            pythonLines: [11, 12, 13],
            variables: { l, m, h, val: v },
            pointers: { l, m, h },
            dataStructures: { array: [...a], arrayLabel: "nums" },
            highlights: [{ target: "array", key: h, color: "orange", label: "2" }],
            explanation: `Move 2 into right partition at ${h}; decrement h only.`,
            isIterationBoundary: true,
            dryRun: { l, m, h, val: v, array: JSON.stringify(a) },
          });
          h--;
        }
      }
      sb.add({
        operation: "Sorted in place",
        javaLines: [8],
        pythonLines: [5],
        variables: { result: a },
        dataStructures: { array: [...a], arrayLabel: "nums", ans: [...a] },
        explanation: `Done: [${a.join(", ")}].`,
        output: a,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 347,
    slug: "top-k-frequent-elements",
    title: "Top K Frequent Elements",
    difficulty: "Medium",
    category: "array-string",
    pattern: "Bucket Frequency Sort",
    visualizer: "hashmap",
    approachId: "bucket-freq",
    approachName: "Bucket Sort by Frequency",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    problem: "Return the k most frequent elements in nums.",
    intuition: [
      "Count each number's frequency in a HashMap.",
      "Place numbers into bucket[freq] (freq is between 1 and n).",
      "Walk buckets from highest frequency downward until k elements are collected.",
    ],
    whyItWorks: "Frequencies are bounded by n, so bucket sort skips O(n log n) sorting completely.",
    commonMistake: ["Iterating buckets ascending instead of descending."],
    edgeCases: ["k == unique count returns all unique elements"],
    followUp: ["Alternative when k << n?", "Use a size-k min heap for O(n log k)."],
    hint: "Use frequency as the array bucket index.",
    javaCode: `class Solution {
    public int[] topKFrequent(int[] nums, int k) {
        Map<Integer, Integer> freq = new HashMap<>();
        for (int x : nums) freq.merge(x, 1, Integer::sum);
        List<Integer>[] buckets = new ArrayList[nums.length + 1];
        for (var e : freq.entrySet()) {
            int f = e.getValue();
            if (buckets[f] == null) buckets[f] = new ArrayList<>();
            buckets[f].add(e.getKey());
        }
        int[] res = new int[k];
        int idx = 0;
        for (int f = nums.length; f >= 1 && idx < k; f--) {
            if (buckets[f] != null)
                for (int x : buckets[f]) if (idx < k) res[idx++] = x;
        }
        return res;
    }
}`,
    pythonCode: `class Solution:
    def topKFrequent(self, nums: list[int], k: int) -> list[int]:
        freq: dict[int, int] = {}
        for x in nums:
            freq[x] = freq.get(x, 0) + 1
        buckets: list[list[int]] = [[] for _ in range(len(nums) + 1)]
        for num, f in freq.items():
            buckets[f].append(num)
        res: list[int] = []
        for f in range(len(nums), 0, -1):
            for num in buckets[f]:
                res.append(num)
                if len(res) == k:
                    return res
        return res`,
    inputFields: [
      { key: "nums", label: "nums", type: "number-array", placeholder: "[1,1,1,2,2,3]" },
      { key: "k", label: "k", type: "number", placeholder: "2" },
    ],
    examples: [
      { name: "Example 1", inputLabel: "[1,1,1,2,2,3], k=2", input: { nums: [1, 1, 1, 2, 2, 3], k: 2 }, expectedOutput: [1, 2] },
    ],
    dryRunColumns: ["freq", "picked", "res"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [1, 1, 1, 2, 2, 3]);
      const k = numVal(input.k, 2);
      const freq = new Map<number, number>();
      for (const x of nums) freq.set(x, (freq.get(x) ?? 0) + 1);
      const buckets: number[][] = Array.from({ length: nums.length + 1 }, () => []);
      for (const [val, f] of freq.entries()) buckets[f].push(val);
      const sb = new StepBuilder();
      const mapObj: Record<string, number> = {};
      for (const [val, f] of freq.entries()) mapObj[String(val)] = f;
      sb.add({
        operation: "Count frequencies",
        javaLines: [3, 4],
        pythonLines: [3, 4, 5],
        variables: { k, unique: freq.size },
        dataStructures: { array: nums, arrayLabel: "nums", map: mapObj, mapTitle: "freq" },
        explanation: `Built frequency map across ${nums.length} items.`,
        dryRun: { freq: "-", picked: "-", res: "[]" },
      });
      const res: number[] = [];
      for (let f = nums.length; f >= 1 && res.length < k; f--) {
        for (const x of buckets[f]) {
          if (res.length >= k) break;
          res.push(x);
          sb.add({
            operation: `Pick ${x} (freq=${f})`,
            javaLines: [14, 15],
            pythonLines: [11, 12],
            variables: { f, picked: x, count: res.length, k },
            dataStructures: { array: nums, arrayLabel: "nums", map: mapObj, mapTitle: "freq", ans: [...res] },
            explanation: `Collected ${x} from frequency bucket ${f}.`,
            isIterationBoundary: true,
            dryRun: { freq: f, picked: x, res: JSON.stringify(res) },
          });
        }
      }
      sb.add({
        operation: "Return top k",
        javaLines: [17],
        pythonLines: [14],
        variables: { result: res },
        dataStructures: { array: nums, arrayLabel: "nums", map: mapObj, mapTitle: "freq", ans: res },
        explanation: `Top ${k} frequent elements: [${res.join(", ")}].`,
        output: res,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 271,
    slug: "encode-and-decode-strings",
    title: "Encode and Decode Strings",
    difficulty: "Medium",
    category: "array-string",
    pattern: "Length-Prefix Framing",
    visualizer: "array",
    approachId: "length-prefix",
    approachName: "Length#Payload Encoding",
    timeComplexity: "O(S)",
    spaceComplexity: "O(S)",
    problem: "Encode a list of strings into one string and decode it back losslessly, even with '#' or empty strings.",
    intuition: [
      "Prefix every string with its byte/char length and '#'.",
      "To decode, read digits up to '#', parse len, then slice exactly len characters.",
      "Characters inside the payload can never confuse the delimiter.",
    ],
    whyItWorks: "Length-prefixing makes framing completely independent of payload characters.",
    commonMistake: ["Using split('#') breaks when strings contain '#' or are empty."],
    edgeCases: ["Empty string '' encodes as '0#'", "String containing '2#hi' decodes cleanly"],
    followUp: ["Why not escape characters?", "Length-prefix avoids scanning/unescaping payloads."],
    hint: "Encode each word as `${word.length}#${word}`.",
    javaCode: `class Codec {
    public String encode(List<String> strs) {
        StringBuilder sb = new StringBuilder();
        for (String s : strs) sb.append(s.length()).append('#').append(s);
        return sb.toString();
    }
    public List<String> decode(String s) {
        List<String> out = new ArrayList<>();
        int i = 0;
        while (i < s.length()) {
            int j = s.indexOf('#', i);
            int len = Integer.parseInt(s.substring(i, j));
            out.add(s.substring(j + 1, j + 1 + len));
            i = j + 1 + len;
        }
        return out;
    }
}`,
    pythonCode: `class Codec:
    def encode(self, strs: list[str]) -> str:
        return "".join(f"{len(s)}#{s}" for s in strs)
    def decode(self, s: str) -> list[str]:
        out, i = [], 0
        while i < len(s):
            j = s.index("#", i)
            length = int(s[i:j])
            out.append(s[j + 1:j + 1 + length])
            i = j + 1 + length
        return out`,
    inputFields: [{ key: "strs", label: "strs (JSON)", type: "string-array", placeholder: '["lint","code","a#b",""]' }],
    examples: [
      { name: "With # and Empty", inputLabel: '["lint","code","a#b",""]', input: { strs: ["lint", "code", "a#b", ""] }, expectedOutput: ["lint", "code", "a#b", ""] },
    ],
    dryRunColumns: ["phase", "token", "result"],
    simulate: (input) => {
      const strs = arrOfStr(input.strs, ["lint", "code", "a#b", ""]);
      const sb = new StepBuilder();
      let wire = "";
      for (let idx = 0; idx < strs.length; idx++) {
        const w = strs[idx];
        const framed = `${w.length}#${w}`;
        wire += framed;
        sb.add({
          operation: `Encode "${w}" → "${framed}"`,
          javaLines: [4],
          pythonLines: [3],
          variables: { idx, word: w, len: w.length, wire },
          pointers: { idx },
          dataStructures: { array: strs, arrayLabel: "strs", ans: wire },
          highlights: [{ target: "array", key: idx, color: "blue", label: `${w.length}#` }],
          explanation: `Frame ${JSON.stringify(w)} as "${framed}".`,
          isIterationBoundary: true,
          dryRun: { phase: "encode", token: framed, result: wire },
        });
      }
      const out: string[] = [];
      let i = 0;
      while (i < wire.length) {
        const j = wire.indexOf("#", i);
        const len = Number(wire.slice(i, j));
        const word = wire.slice(j + 1, j + 1 + len);
        out.push(word);
        i = j + 1 + len;
        sb.add({
          operation: `Decode len=${len} → ${JSON.stringify(word)}`,
          javaLines: [12, 13, 14],
          pythonLines: [7, 8, 9, 10],
          variables: { len, word, nextI: i },
          dataStructures: { array: Array.from(wire), arrayLabel: "encoded", ans: [...out] },
          explanation: `Read ${len} chars after '#' → recovered ${JSON.stringify(word)}.`,
          isIterationBoundary: true,
          dryRun: { phase: "decode", token: JSON.stringify(word), result: JSON.stringify(out) },
        });
      }
      sb.add({
        operation: "Round-trip complete",
        javaLines: [16],
        pythonLines: [11],
        variables: { result: out },
        dataStructures: { array: out, arrayLabel: "decoded", ans: out },
        explanation: `Decoded all ${out.length} strings losslessly.`,
        output: out,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 304,
    slug: "range-sum-query-2d-immutable",
    title: "Range Sum Query 2D - Immutable",
    difficulty: "Medium",
    category: "array-string",
    pattern: "2D Prefix Sum",
    visualizer: "matrix",
    approachId: "prefix-2d",
    approachName: "Inclusion-Exclusion Prefix Grid",
    timeComplexity: "O(1) query",
    spaceComplexity: "O(m · n)",
    problem: "Precompute a 2D prefix table so sumRegion(r1, c1, r2, c2) answers in O(1) time.",
    intuition: [
      "Pad prefix matrix P with one extra top row and left column of zeroes.",
      "Build P[r+1][c+1] = mat[r][c] + P[r][c+1] + P[r+1][c] - P[r][c].",
      "Query any subrectangle with inclusion-exclusion in 4 reads.",
    ],
    whyItWorks: "Adding top and left double-counts the top-left corner, so subtracting it restores exact sum.",
    commonMistake: ["Forgetting to add back P[r1][c1] during sumRegion."],
    edgeCases: ["Single-cell query (r, c, r, c) returns mat[r][c]"],
    followUp: ["What if matrix cells update frequently?", "Use a 2D Fenwick Tree (Binary Indexed Tree)."],
    hint: "Use a (m+1)×(n+1) padded prefix matrix.",
    javaCode: `class NumMatrix {
    private final int[][] pre;
    public NumMatrix(int[][] mat) {
        int m = mat.length, n = mat[0].length;
        pre = new int[m + 1][n + 1];
        for (int r = 0; r < m; r++)
            for (int c = 0; c < n; c++)
                pre[r + 1][c + 1] = mat[r][c] + pre[r][c + 1] + pre[r + 1][c] - pre[r][c];
    }
    public int sumRegion(int r1, int c1, int r2, int c2) {
        return pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1];
    }
}`,
    pythonCode: `class NumMatrix:
    def __init__(self, mat: list[list[int]]) -> None:
        m, n = len(mat), len(mat[0])
        self.pre = [[0] * (n + 1) for _ in range(m + 1)]
        for r in range(m):
            for c in range(n):
                self.pre[r + 1][c + 1] = mat[r][c] + self.pre[r][c + 1] + self.pre[r + 1][c] - self.pre[r][c]
    def sumRegion(self, r1: int, c1: int, r2: int, c2: int) -> int:
        p = self.pre
        return p[r2 + 1][c2 + 1] - p[r1][c2 + 1] - p[r2 + 1][c1] + p[r1][c1]`,
    inputFields: [
      { key: "r1", label: "r1", type: "number", placeholder: "1" },
      { key: "c1", label: "c1", type: "number", placeholder: "1" },
      { key: "r2", label: "r2", type: "number", placeholder: "2" },
      { key: "c2", label: "c2", type: "number", placeholder: "2" },
    ],
    examples: [
      { name: "3×3 Submatrix", inputLabel: "r1=1,c1=1,r2=2,c2=2", input: { matrix: [[3, 0, 1], [5, 6, 3], [1, 2, 0]], r1: 1, c1: 1, r2: 2, c2: 2 }, expectedOutput: 11 },
    ],
    dryRunColumns: ["formula", "value"],
    simulate: (input) => {
      const mat = (Array.isArray(input.matrix) ? input.matrix : [[3, 0, 1], [5, 6, 3], [1, 2, 0]]) as number[][];
      const r1 = numVal(input.r1, 1), c1 = numVal(input.c1, 1);
      const r2 = numVal(input.r2, 2), c2 = numVal(input.c2, 2);
      const m = mat.length, n = mat[0].length;
      const pre = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
      const sb = new StepBuilder();
      for (let r = 0; r < m; r++) {
        for (let c = 0; c < n; c++) {
          pre[r + 1][c + 1] = mat[r][c] + pre[r][c + 1] + pre[r + 1][c] - pre[r][c];
          sb.add({
            operation: `pre[${r + 1}][${c + 1}] = ${pre[r + 1][c + 1]}`,
            javaLines: [8],
            pythonLines: [7],
            variables: { r, c, cell: mat[r][c], val: pre[r + 1][c + 1] },
            dataStructures: { grid: pre.map((row) => [...row]), gridTitle: "building prefix grid" },
            highlights: [{ target: "cell", key: `${r + 1},${c + 1}`, color: "blue", label: String(pre[r + 1][c + 1]) }],
            explanation: `${mat[r][c]} + top(${pre[r][c + 1]}) + left(${pre[r + 1][c]}) − diag(${pre[r][c]}) = ${pre[r + 1][c + 1]}.`,
            isIterationBoundary: true,
            dryRun: { formula: `pre[${r + 1}][${c + 1}]`, value: pre[r + 1][c + 1] },
          });
        }
      }
      const ans = pre[r2 + 1][c2 + 1] - pre[r1][c2 + 1] - pre[r2 + 1][c1] + pre[r1][c1];
      sb.add({
        operation: `sumRegion(${r1},${c1},${r2},${c2}) = ${ans}`,
        javaLines: [11],
        pythonLines: [10],
        variables: { result: ans, A: pre[r2 + 1][c2 + 1], B: pre[r1][c2 + 1], C: pre[r2 + 1][c1], D: pre[r1][c1] },
        dataStructures: { grid: pre.map((row) => [...row]), gridTitle: "prefix grid" },
        highlights: [{ target: "cell", key: `${r2 + 1},${c2 + 1}`, color: "green", label: `+${pre[r2 + 1][c2 + 1]}` }],
        explanation: `${pre[r2 + 1][c2 + 1]} - ${pre[r1][c2 + 1]} - ${pre[r2 + 1][c1]} + ${pre[r1][c1]} = ${ans}.`,
        output: ans,
        isOutputStep: true,
        dryRun: { formula: `${pre[r2 + 1][c2 + 1]}-${pre[r1][c2 + 1]}-${pre[r2 + 1][c1]}+${pre[r1][c1]}`, value: ans },
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 229,
    slug: "majority-element-ii",
    title: "Majority Element II",
    difficulty: "Medium",
    category: "array-string",
    pattern: "Boyer-Moore Pair Voting",
    visualizer: "array",
    approachId: "boyer-moore-2",
    approachName: "Two-Candidate Voting",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Find all elements appearing more than ⌊n / 3⌋ times.",
    intuition: [
      "At most two distinct values can exceed n / 3 occurrences.",
      "Track two candidates (c1, c2) with counts; decrement both on a third distinct value.",
      "Run a second counting pass to verify each surviving candidate exceeds n / 3.",
    ],
    whyItWorks: "Cancelling triples of distinct values can never eliminate a true > n/3 majority element.",
    commonMistake: ["Returning c1 and c2 without the second verification pass."],
    edgeCases: ["[1, 2] returns [1, 2] since floor(2/3) = 0"],
    followUp: ["Generalize to > n / k?", "Maintain k - 1 candidates and verify them in pass 2."],
    hint: "Use 2 candidates, then verify actual counts.",
    javaCode: `class Solution {
    public List<Integer> majorityElement(int[] nums) {
        int c1 = 0, c2 = 1, n1 = 0, n2 = 0;
        for (int x : nums) {
            if (x == c1) n1++;
            else if (x == c2) n2++;
            else if (n1 == 0) { c1 = x; n1 = 1; }
            else if (n2 == 0) { c2 = x; n2 = 1; }
            else { n1--; n2--; }
        }
        int cnt1 = 0, cnt2 = 0;
        for (int x : nums) {
            if (x == c1) cnt1++;
            else if (x == c2) cnt2++;
        }
        List<Integer> res = new ArrayList<>();
        if (cnt1 > nums.length / 3) res.add(c1);
        if (cnt2 > nums.length / 3) res.add(c2);
        return res;
    }
}`,
    pythonCode: `class Solution:
    def majorityElement(self, nums: list[int]) -> list[int]:
        c1, c2, n1, n2 = 0, 1, 0, 0
        for x in nums:
            if x == c1: n1 += 1
            elif x == c2: n2 += 1
            elif n1 == 0: c1, n1 = x, 1
            elif n2 == 0: c2, n2 = x, 1
            else: n1 -= 1; n2 -= 1
        res = []
        for c in (c1, c2):
            if nums.count(c) > len(nums) // 3:
                res.append(c)
        return res`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[3,2,3]" }],
    examples: [
      { name: "One Majority", inputLabel: "[3,2,3]", input: { nums: [3, 2, 3] }, expectedOutput: [3] },
      { name: "Two Majorities", inputLabel: "[1,2]", input: { nums: [1, 2] }, expectedOutput: [2, 1] },
    ],
    dryRunColumns: ["i", "x", "c1:n1", "c2:n2"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [3, 2, 3]);
      let c1 = 0, c2 = 1, n1 = 0, n2 = 0;
      const sb = new StepBuilder();
      for (let i = 0; i < nums.length; i++) {
        const x = nums[i];
        if (x === c1) n1++;
        else if (x === c2) n2++;
        else if (n1 === 0) { c1 = x; n1 = 1; }
        else if (n2 === 0) { c2 = x; n2 = 1; }
        else { n1--; n2--; }
        sb.add({
          operation: `Vote x=${x}`,
          javaLines: [5, 9],
          pythonLines: [5, 9],
          variables: { i, x, c1, n1, c2, n2 },
          pointers: { i },
          dataStructures: { array: nums, arrayLabel: "nums" },
          highlights: [{ target: "array", key: i, color: "blue", label: String(x) }],
          explanation: `Candidates after x=${x}: (${c1}, count=${n1}) and (${c2}, count=${n2}).`,
          isIterationBoundary: true,
          dryRun: { i, x, "c1:n1": `${c1}:${n1}`, "c2:n2": `${c2}:${n2}` },
        });
      }
      const thr = Math.floor(nums.length / 3);
      const res: number[] = [];
      if (nums.filter((v) => v === c1).length > thr) res.push(c1);
      if (c2 !== c1 && nums.filter((v) => v === c2).length > thr) res.push(c2);
      sb.add({
        operation: "Verify & return",
        javaLines: [17, 18, 19],
        pythonLines: [12, 13, 14],
        variables: { threshold: thr, result: res },
        dataStructures: { array: nums, arrayLabel: "nums", ans: res },
        explanation: `Verified candidates appearing > ${thr} times: [${res.join(", ")}].`,
        output: res,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 560,
    slug: "subarray-sum-equals-k",
    title: "Subarray Sum Equals K",
    difficulty: "Medium",
    category: "array-string",
    pattern: "Prefix Sum + HashMap",
    visualizer: "hashmap",
    approachId: "prefix-count-map",
    approachName: "Prefix Frequency Map",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    problem: "Count the total number of contiguous subarrays whose sum equals k (may contain negatives).",
    intuition: [
      "Seed prefix count map with { 0: 1 } for subarrays starting at index 0.",
      "Track running sum `cur`; add count[cur - k] to ans.",
      "Increment count[cur] in the map.",
    ],
    whyItWorks: "If pre[r] - pre[l] = k, the subarray (l..r] sums to k — even when negatives break sliding window.",
    commonMistake: ["Using sliding window fails on negative numbers like [1, -1, 0]."],
    edgeCases: ["Negatives and zeroes produce overlapping valid subarrays"],
    followUp: ["Why seed {0: 1}?", "So a prefix whose sum equals k directly counts as 1 valid subarray."],
    hint: "Count prior prefixes equal to runningSum - k.",
    javaCode: `class Solution {
    public int subarraySum(int[] nums, int k) {
        Map<Integer, Integer> cnt = new HashMap<>();
        cnt.put(0, 1);
        int sum = 0, ans = 0;
        for (int x : nums) {
            sum += x;
            ans += cnt.getOrDefault(sum - k, 0);
            cnt.merge(sum, 1, Integer::sum);
        }
        return ans;
    }
}`,
    pythonCode: `class Solution:
    def subarraySum(self, nums: list[int], k: int) -> int:
        cnt = {0: 1}
        total = ans = 0
        for x in nums:
            total += x
            ans += cnt.get(total - k, 0)
            cnt[total] = cnt.get(total, 0) + 1
        return ans`,
    inputFields: [
      { key: "nums", label: "nums", type: "number-array", placeholder: "[1,1,1]" },
      { key: "k", label: "k", type: "number", placeholder: "2" },
    ],
    examples: [
      { name: "Example 1", inputLabel: "[1,1,1], k=2", input: { nums: [1, 1, 1], k: 2 }, expectedOutput: 2 },
      { name: "With Negatives", inputLabel: "[1,-1,0], k=0", input: { nums: [1, -1, 0], k: 0 }, expectedOutput: 3 },
    ],
    dryRunColumns: ["i", "sum", "need", "ans"],
    simulate: (input) => {
      const nums = arrOfNum(input.nums, [1, 1, 1]);
      const k = numVal(input.k, 2);
      const cnt = new Map<number, number>([[0, 1]]);
      let sum = 0, ans = 0;
      const sb = new StepBuilder();
      const mapObj = () => Object.fromEntries(Array.from(cnt.entries()).map(([a, b]) => [String(a), b]));
      for (let i = 0; i < nums.length; i++) {
        sum += nums[i];
        const need = sum - k;
        const add = cnt.get(need) ?? 0;
        ans += add;
        cnt.set(sum, (cnt.get(sum) ?? 0) + 1);
        sb.add({
          operation: `sum=${sum}, need=${need} (+${add})`,
          javaLines: [7, 8, 9],
          pythonLines: [6, 7, 8],
          variables: { i, x: nums[i], sum, need, added: add, ans },
          pointers: { i },
          dataStructures: { array: nums, arrayLabel: "nums", map: mapObj(), mapTitle: "prefix counts" },
          highlights: [{ target: "array", key: i, color: add > 0 ? "green" : "blue", label: `+${add}` }],
          explanation: `Found ${add} prior prefix(es) equal to ${need}; total ans = ${ans}.`,
          isIterationBoundary: true,
          dryRun: { i, sum, need, ans },
        });
      }
      sb.add({
        operation: `Return ${ans}`,
        javaLines: [11],
        pythonLines: [9],
        variables: { result: ans },
        dataStructures: { array: nums, arrayLabel: "nums", map: mapObj(), mapTitle: "prefix counts" },
        explanation: `Found ${ans} subarray(s) summing to ${k}.`,
        output: ans,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),

  makeNCProblem({
    id: 41,
    slug: "first-missing-positive",
    title: "First Missing Positive",
    difficulty: "Hard",
    category: "array-string",
    pattern: "Cyclic Index Placement",
    visualizer: "array",
    approachId: "cyclic-swap",
    approachName: "Place x at Index x - 1",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    problem: "Find the smallest positive integer missing from unsorted nums in O(n) time and O(1) space.",
    intuition: [
      "Answer must lie in [1, n + 1].",
      "Swap each x in [1, n] into its home slot nums[x - 1] while nums[x - 1] != x.",
      "Scan left to right; the first index i with nums[i] != i + 1 gives the answer i + 1.",
    ],
    whyItWorks: "Each swap puts at least one number into its final slot, so total swaps <= n.",
    commonMistake: ["Swapping without checking nums[x - 1] != x loops infinitely on duplicates."],
    edgeCases: ["[1,2,0] → 3", "[3,4,-1,1] → 2"],
    followUp: ["Why ignore values <= 0 or > n?", "They cannot affect the smallest missing positive in 1..n."],
    hint: "Swap every valid v in 1..n to index v - 1.",
    javaCode: `class Solution {
    public int firstMissingPositive(int[] nums) {
        int n = nums.length;
        for (int i = 0; i < n; i++) {
            while (nums[i] >= 1 && nums[i] <= n && nums[nums[i] - 1] != nums[i]) {
                int j = nums[i] - 1;
                int t = nums[i]; nums[i] = nums[j]; nums[j] = t;
            }
        }
        for (int i = 0; i < n; i++) if (nums[i] != i + 1) return i + 1;
        return n + 1;
    }
}`,
    pythonCode: `class Solution:
    def firstMissingPositive(self, nums: list[int]) -> int:
        n = len(nums)
        for i in range(n):
            while 1 <= nums[i] <= n and nums[nums[i] - 1] != nums[i]:
                j = nums[i] - 1
                nums[i], nums[j] = nums[j], nums[i]
        for i, v in enumerate(nums):
            if v != i + 1:
                return i + 1
        return n + 1`,
    inputFields: [{ key: "nums", label: "nums", type: "number-array", placeholder: "[3,4,-1,1]" }],
    examples: [
      { name: "Example 1", inputLabel: "[3,4,-1,1]", input: { nums: [3, 4, -1, 1] }, expectedOutput: 2 },
      { name: "Example 2", inputLabel: "[1,2,0]", input: { nums: [1, 2, 0] }, expectedOutput: 3 },
    ],
    dryRunColumns: ["i", "swapped", "array"],
    simulate: (input) => {
      const a = [...arrOfNum(input.nums, [3, 4, -1, 1])];
      const n = a.length;
      const sb = new StepBuilder();
      for (let i = 0; i < n; i++) {
        while (a[i] >= 1 && a[i] <= n && a[a[i] - 1] !== a[i]) {
          const j = a[i] - 1;
          const v = a[i];
          [a[i], a[j]] = [a[j], a[i]];
          sb.add({
            operation: `Place ${v} at [${j}]`,
            javaLines: [5, 6, 7],
            pythonLines: [5, 6, 7],
            variables: { i, placed: v, targetIdx: j },
            pointers: { i, j },
            dataStructures: { array: [...a], arrayLabel: "nums" },
            highlights: [{ target: "array", key: j, color: "green", label: String(v) }],
            explanation: `Swapped ${v} into its home index ${j}.`,
            isIterationBoundary: true,
            dryRun: { i, swapped: `${i}↔${j}`, array: JSON.stringify(a) },
          });
        }
      }
      let ans = n + 1;
      for (let i = 0; i < n; i++) {
        if (a[i] !== i + 1) { ans = i + 1; break; }
      }
      sb.add({
        operation: `Return ${ans}`,
        javaLines: [10, 11],
        pythonLines: [9, 10, 11],
        variables: { result: ans },
        dataStructures: { array: [...a], arrayLabel: "nums" },
        explanation: `First index mismatch gives missing positive ${ans}.`,
        output: ans,
        isOutputStep: true,
      });
      return sb.build();
    },
  }),
];
