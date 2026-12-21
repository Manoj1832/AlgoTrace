import { buildProblem } from "@/engine/simulation/builders";
import type { ProblemDefinition } from "@/engine/types";

export const PACK_FINAL: ProblemDefinition[] = [
  // Kadane's Algorithm (2: 53, 918)
  buildProblem({
    id: 53, slug: "maximum-subarray", title: "Maximum Subarray", difficulty: "Medium",
    category: "kadanes-algorithm", pattern: "Kadane's Algorithm", visualizer: "array",
    time: "O(n)", space: "O(1)",
    summary: "Find the contiguous subarray with the largest sum and return its sum.",
    intuition: ["At each index, decide: extend current subarray or restart fresh at nums[i].", "cur = max(nums[i], cur + nums[i]).", "Track global best."],
    whyItWorks: "A negative prefix sum can never help a future subarray, so restarting dominates extending.",
    mistake: "Initializing best = 0 fails when every number in nums is negative.",
    edgeCases: ["All negative numbers", "Single element"],
    followUpQ: "How to also return the subarray indices?", followUpA: "Track start when restarting and save (bestStart, bestEnd) whenever best updates.",
    javaCode: `class Solution {
    public int maxSubArray(int[] nums) {
        int cur = nums[0], best = nums[0];
        for (int i = 1; i < nums.length; i++) {
            cur = Math.max(nums[i], cur + nums[i]);
            best = Math.max(best, cur);
        }
        return best;
    }
}`,
    pythonCode: `class Solution:
    def maxSubArray(self, nums: list[int]) -> int:
        cur = best = nums[0]
        for x in nums[1:]:
            cur = max(x, cur + x)
            best = max(best, cur)
        return best`,
    sampleInput: { nums: [-2, 1, -3, 4, -1, 2, 1, -5, 4] }, sampleLabel: "[-2,1,-3,4,-1,2,1,-5,4]", expectedOutput: 6,
  }),
  buildProblem({
    id: 918, slug: "maximum-sum-circular-subarray", title: "Maximum Sum Circular Subarray", difficulty: "Medium",
    category: "kadanes-algorithm", pattern: "Max & Min Kadane", visualizer: "array",
    time: "O(n)", space: "O(1)",
    summary: "Find the maximum non-empty subarray sum in a circular integer array.",
    intuition: ["Either the max subarray does not wrap (normal Kadane maxSum).", "Or it wraps around, equaling totalSum - minSubarraySum.", "If all numbers are negative, return maxSum (avoid empty subarray)."],
    whyItWorks: "A wrapping subarray leaves out a contiguous non-wrapping subarray — minimizing the excluded part maximizes the wrapped sum.",
    mistake: "Returning total - minSum when all numbers are negative gives 0 instead of the largest negative.",
    edgeCases: ["All negative [-3, -2, -3] → -2", "Single element"],
    followUpQ: "When does maxSum < 0 happen?", followUpA: "If and only if every single element in the array is negative.",
    javaCode: `class Solution {
    public int maxSubarraySumCircular(int[] nums) {
        int total = 0, curMax = 0, maxSum = nums[0], curMin = 0, minSum = nums[0];
        for (int x : nums) {
            curMax = Math.max(x, curMax + x); maxSum = Math.max(maxSum, curMax);
            curMin = Math.min(x, curMin + x); minSum = Math.min(minSum, curMin);
            total += x;
        }
        return maxSum > 0 ? Math.max(maxSum, total - minSum) : maxSum;
    }
}`,
    pythonCode: `class Solution:
    def maxSubarraySumCircular(self, nums: list[int]) -> int:
        total = cur_max = cur_min = 0
        max_sum = min_sum = nums[0]
        for x in nums:
            cur_max = max(x, cur_max + x); max_sum = max(max_sum, cur_max)
            cur_min = min(x, cur_min + x); min_sum = min(min_sum, cur_min)
            total += x
        return max(max_sum, total - min_sum) if max_sum > 0 else max_sum`,
    sampleInput: { nums: [5, -3, 5] }, sampleLabel: "[5,-3,5]", expectedOutput: 10,
  }),

  // Binary Search (rest: 74, 162, 33, 34, 153, 4) — #35 handcrafted
  buildProblem({
    id: 74, slug: "search-a-2d-matrix", title: "Search a 2D Matrix", difficulty: "Medium",
    category: "binary-search", pattern: "Flattened 1D Binary Search", visualizer: "matrix",
    time: "O(log(m × n))", space: "O(1)",
    summary: "Search for target in an m × n matrix where rows are sorted and each row starts greater than the previous row's end.",
    intuition: ["Treat the m × n grid as one virtual sorted array of length m * n.", "Map mid to row = mid / n, col = mid % n."],
    whyItWorks: "Row-major order is globally sorted, enabling a single binary search.",
    mistake: "Dividing by m (rows) instead of n (cols) when converting mid to (r, c).",
    edgeCases: ["1×1 matrix", "target outside matrix min/max"],
    followUpQ: "What if rows and columns are sorted independently (not globally)?", followUpA: "Start at top-right corner and walk left/down in O(m + n) (LeetCode 240).",
    javaCode: `class Solution {
    public boolean searchMatrix(int[][] matrix, int target) {
        int m = matrix.length, n = matrix[0].length, l = 0, r = m * n - 1;
        while (l <= r) {
            int mid = l + (r - l) / 2;
            int val = matrix[mid / n][mid % n];
            if (val == target) return true;
            if (val < target) l = mid + 1;
            else r = mid - 1;
        }
        return false;
    }
}`,
    pythonCode: `class Solution:
    def searchMatrix(self, matrix: list[list[int]], target: int) -> bool:
        m, n = len(matrix), len(matrix[0])
        l, r = 0, m * n - 1
        while l <= r:
            mid = (l + r) // 2
            val = matrix[mid // n][mid % n]
            if val == target:
                return True
            if val < target:
                l = mid + 1
            else:
                r = mid - 1
        return False`,
    sampleInput: { matrix: [[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], target: 3 }, sampleLabel: "3×4 matrix, target=3", expectedOutput: true,
  }),
  buildProblem({
    id: 162, slug: "find-peak-element", title: "Find Peak Element", difficulty: "Medium",
    category: "binary-search", pattern: "Slope Binary Search", visualizer: "binary-search",
    time: "O(log n)", space: "O(1)",
    summary: "Find any peak element index (strictly greater than its neighbors) in O(log n) time.",
    intuition: ["Compare nums[mid] with nums[mid + 1].", "If rising (nums[mid] < nums[mid + 1]), a peak must exist on the right.", "Otherwise a peak exists on the left (including mid)."],
    whyItWorks: "Boundaries are treated as -∞, so climbing uphill is guaranteed to reach a peak.",
    mistake: "Using while (l <= r) can cause mid + 1 out of bounds; use while (l < r).",
    edgeCases: ["Single element → 0", "Strictly ascending/descending array"],
    followUpQ: "Does it matter which peak we return?", followUpA: "No, any local maximum is accepted.",
    javaCode: `class Solution {
    public int findPeakElement(int[] nums) {
        int l = 0, r = nums.length - 1;
        while (l < r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] < nums[mid + 1]) l = mid + 1;
            else r = mid;
        }
        return l;
    }
}`,
    pythonCode: `class Solution:
    def findPeakElement(self, nums: list[int]) -> int:
        l, r = 0, len(nums) - 1
        while l < r:
            mid = (l + r) // 2
            if nums[mid] < nums[mid + 1]:
                l = mid + 1
            else:
                r = mid
        return l`,
    sampleInput: { nums: [1, 2, 3, 1] }, sampleLabel: "[1,2,3,1]", expectedOutput: 2,
  }),
  buildProblem({
    id: 33, slug: "search-in-rotated-sorted-array", title: "Search in Rotated Sorted Array", difficulty: "Medium",
    category: "binary-search", pattern: "Sorted-Half Check", visualizer: "binary-search",
    time: "O(log n)", space: "O(1)",
    summary: "Search for target in a distinct rotated sorted array in O(log n) time.",
    intuition: ["At every mid, at least one half [l..mid] or [mid..r] is strictly sorted.", "Check if target falls inside the sorted half; otherwise search the other half."],
    whyItWorks: "Each step reliably eliminates half of the search space despite the rotation pivot.",
    mistake: "Using < instead of <= when checking nums[l] <= nums[mid] (fails when l == mid).",
    edgeCases: ["Not rotated", "Target missing → -1", "Single element"],
    followUpQ: "What if duplicates are allowed?", followUpA: "When nums[l] == nums[mid] == nums[r], shrink both ends (LeetCode 81, worst case O(n)).",
    javaCode: `class Solution {
    public int search(int[] nums, int target) {
        int l = 0, r = nums.length - 1;
        while (l <= r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] == target) return mid;
            if (nums[l] <= nums[mid]) {
                if (nums[l] <= target && target < nums[mid]) r = mid - 1;
                else l = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[r]) l = mid + 1;
                else r = mid - 1;
            }
        }
        return -1;
    }
}`,
    pythonCode: `class Solution:
    def search(self, nums: list[int], target: int) -> int:
        l, r = 0, len(nums) - 1
        while l <= r:
            mid = (l + r) // 2
            if nums[mid] == target:
                return mid
            if nums[l] <= nums[mid]:
                if nums[l] <= target < nums[mid]:
                    r = mid - 1
                else:
                    l = mid + 1
            else:
                if nums[mid] < target <= nums[r]:
                    l = mid + 1
                else:
                    r = mid - 1
        return -1`,
    sampleInput: { nums: [4, 5, 6, 7, 0, 1, 2], target: 0 }, sampleLabel: "[4,5,6,7,0,1,2], target=0", expectedOutput: 4,
  }),
  buildProblem({
    id: 34, slug: "find-first-and-last-position-of-element-in-sorted-array", title: "Find First and Last Position of Element in Sorted Array",
    difficulty: "Medium", category: "binary-search", pattern: "Dual Binary Search Bounds", visualizer: "binary-search",
    time: "O(log n)", space: "O(1)",
    summary: "Find the starting and ending indices of target in a sorted array in O(log n) time.",
    intuition: ["Run one binary search biased left (first index >= target).", "Run a second biased right (first index > target minus 1)."],
    whyItWorks: "Two lower-bound searches find exact range endpoints without linear expansion.",
    mistake: "Expanding linearly from mid degrades to O(n) when all elements equal target.",
    edgeCases: ["Empty array → [-1,-1]", "Target missing → [-1,-1]"],
    followUpQ: "Can we reuse one helper function?", followUpA: "Yes, lowerBound(nums, target) and lowerBound(nums, target + 1) - 1.",
    javaCode: `class Solution {
    public int[] searchRange(int[] nums, int target) {
        int left = lowerBound(nums, target);
        if (left == nums.length || nums[left] != target) return new int[]{-1, -1};
        return new int[]{left, lowerBound(nums, target + 1) - 1};
    }
    private int lowerBound(int[] nums, int t) {
        int l = 0, r = nums.length;
        while (l < r) {
            int m = l + (r - l) / 2;
            if (nums[m] < t) l = m + 1;
            else r = m;
        }
        return l;
    }
}`,
    pythonCode: `from bisect import bisect_left, bisect_right

class Solution:
    def searchRange(self, nums: list[int], target: int) -> list[int]:
        l = bisect_left(nums, target)
        if l == len(nums) or nums[l] != target:
            return [-1, -1]
        return [l, bisect_right(nums, target) - 1]`,
    sampleInput: { nums: [5, 7, 7, 8, 8, 10], target: 8 }, sampleLabel: "[5,7,7,8,8,10], target=8", expectedOutput: [3, 4],
  }),
  buildProblem({
    id: 153, slug: "find-minimum-in-rotated-sorted-array", title: "Find Minimum in Rotated Sorted Array",
    difficulty: "Medium", category: "binary-search", pattern: "Pivot Binary Search", visualizer: "binary-search",
    time: "O(log n)", space: "O(1)",
    summary: "Find the minimum element in a rotated sorted array of unique elements in O(log n) time.",
    intuition: ["Compare nums[mid] with nums[r].", "If nums[mid] > nums[r], pivot lies strictly to the right (l = mid + 1).", "Else pivot is at mid or left (r = mid)."],
    whyItWorks: "Comparing with the rightmost element unambiguously determines which side holds the drop.",
    mistake: "Setting r = mid - 1 can skip over the minimum itself.",
    edgeCases: ["Already sorted (0 rotations)", "Single element"],
    followUpQ: "How to return the rotation count?", followUpA: "The index l where the loop terminates equals the number of right rotations.",
    javaCode: `class Solution {
    public int findMin(int[] nums) {
        int l = 0, r = nums.length - 1;
        while (l < r) {
            int mid = l + (r - l) / 2;
            if (nums[mid] > nums[r]) l = mid + 1;
            else r = mid;
        }
        return nums[l];
    }
}`,
    pythonCode: `class Solution:
    def findMin(self, nums: list[int]) -> int:
        l, r = 0, len(nums) - 1
        while l < r:
            mid = (l + r) // 2
            if nums[mid] > nums[r]:
                l = mid + 1
            else:
                r = mid
        return nums[l]`,
    sampleInput: { nums: [3, 4, 5, 1, 2] }, sampleLabel: "[3,4,5,1,2]", expectedOutput: 1,
  }),
  buildProblem({
    id: 4, slug: "median-of-two-sorted-arrays", title: "Median of Two Sorted Arrays", difficulty: "Hard",
    category: "binary-search", pattern: "Partition Binary Search", visualizer: "binary-search",
    time: "O(log(min(m, n)))", space: "O(1)",
    summary: "Find the median of two sorted arrays in logarithmic time.",
    intuition: ["Binary search the partition index i on the shorter array.", "Set j = (m + n + 1) / 2 - i.", "Valid partition when maxLeftA <= minRightB and maxLeftB <= minRightA."],
    whyItWorks: "Splits the combined elements into two equal halves without merging them.",
    mistake: "Not swapping arrays so binary search always runs on the shorter one.",
    edgeCases: ["One array empty", "Even vs odd combined length"],
    followUpQ: "Why use Integer.MIN_VALUE / MAX_VALUE sentinels?", followUpA: "Handles partitions at the extreme left (0) or right (m/n) boundaries cleanly.",
    javaCode: `class Solution {
    public double findMedianSortedArrays(int[] a, int[] b) {
        if (a.length > b.length) return findMedianSortedArrays(b, a);
        int m = a.length, n = b.length, l = 0, r = m, half = (m + n + 1) / 2;
        while (l <= r) {
            int i = (l + r) / 2, j = half - i;
            int aL = (i == 0) ? Integer.MIN_VALUE : a[i - 1];
            int aR = (i == m) ? Integer.MAX_VALUE : a[i];
            int bL = (j == 0) ? Integer.MIN_VALUE : b[j - 1];
            int bR = (j == n) ? Integer.MAX_VALUE : b[j];
            if (aL <= bR && bL <= aR) {
                if ((m + n) % 2 == 1) return Math.max(aL, bL);
                return (Math.max(aL, bL) + Math.min(aR, bR)) / 2.0;
            } else if (aL > bR) r = i - 1;
            else l = i + 1;
        }
        return 0.0;
    }
}`,
    pythonCode: `class Solution:
    def findMedianSortedArrays(self, a: list[int], b: list[int]) -> float:
        if len(a) > len(b):
            a, b = b, a
        m, n = len(a), len(b)
        l, r, half = 0, m, (m + n + 1) // 2
        while l <= r:
            i = (l + r) // 2
            j = half - i
            aL = float("-inf") if i == 0 else a[i - 1]
            aR = float("inf") if i == m else a[i]
            bL = float("-inf") if j == 0 else b[j - 1]
            bR = float("inf") if j == n else b[j]
            if aL <= bR and bL <= aR:
                if (m + n) % 2:
                    return float(max(aL, bL))
                return (max(aL, bL) + min(aR, bR)) / 2.0
            elif aL > bR:
                r = i - 1
            else:
                l = i + 1
        return 0.0`,
    sampleInput: { nums1: [1, 3], nums2: [2] }, sampleLabel: "[1,3] & [2]", expectedOutput: 2.0,
  }),

  // Heap (4: 215, 502, 373, 295)
  buildProblem({
    id: 215, slug: "kth-largest-element-in-an-array", title: "Kth Largest Element in an Array", difficulty: "Medium",
    category: "heap", pattern: "Size-K Min Heap", visualizer: "array",
    time: "O(n log k)", space: "O(k)",
    summary: "Return the kth largest element in an unsorted array without fully sorting it.",
    intuition: ["Maintain a min-heap of size k.", "Pop whenever heap size exceeds k.", "The top holds the kth largest element."],
    whyItWorks: "Evicting the smallest elements leaves only the k largest values in the heap.",
    mistake: "Using a max-heap of size n takes O(n) extra space instead of O(k).",
    edgeCases: ["k = 1 (maximum)", "k = n (minimum)", "Duplicate values"],
    followUpQ: "What is the average O(n) alternative?", followUpA: "Quickselect (Hoare partition), though worst case is O(n²) without random pivot.",
    javaCode: `class Solution {
    public int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> pq = new PriorityQueue<>();
        for (int x : nums) {
            pq.offer(x);
            if (pq.size() > k) pq.poll();
        }
        return pq.peek();
    }
}`,
    pythonCode: `import heapq

class Solution:
    def findKthLargest(self, nums: list[int], k: int) -> int:
        heap: list[int] = []
        for x in nums:
            heapq.heappush(heap, x)
            if len(heap) > k:
                heapq.heappop(heap)
        return heap[0]`,
    sampleInput: { nums: [3, 2, 1, 5, 6, 4], k: 2 }, sampleLabel: "[3,2,1,5,6,4], k=2", expectedOutput: 5,
  }),
  buildProblem({
    id: 502, slug: "ipo", title: "IPO", difficulty: "Hard",
    category: "heap", pattern: "Sort Capital + Max Heap Profit", visualizer: "array",
    time: "O(n log n)", space: "O(n)",
    summary: "Maximize final capital after completing at most k projects given initial capital w, profits[], and capital[].",
    intuition: ["Sort projects by required capital ascending.", "Push all currently affordable projects into a max-heap by profit.", "Greedily pick the highest profit up to k times."],
    whyItWorks: "Capital only increases, so affordable projects remain affordable forever.",
    mistake: "Stopping without checking if the max-heap is empty (no affordable projects left).",
    edgeCases: ["Initial capital w smaller than all projects → return w"],
    followUpQ: "Why is greedy optimal here?", followUpA: "Picking the highest available profit maximizes future unlocked projects.",
    javaCode: `class Solution {
    public int findMaximizedCapital(int k, int w, int[] profits, int[] capital) {
        int n = profits.length;
        int[][] proj = new int[n][2];
        for (int i = 0; i < n; i++) { proj[i][0] = capital[i]; proj[i][1] = profits[i]; }
        Arrays.sort(proj, (a, b) -> Integer.compare(a[0], b[0]));
        PriorityQueue<Integer> pq = new PriorityQueue<>(Collections.reverseOrder());
        int i = 0;
        while (k-- > 0) {
            while (i < n && proj[i][0] <= w) pq.offer(proj[i++][1]);
            if (pq.isEmpty()) break;
            w += pq.poll();
        }
        return w;
    }
}`,
    pythonCode: `import heapq

class Solution:
    def findMaximizedCapital(self, k: int, w: int, profits: list[int], capital: list[int]) -> int:
        proj = sorted(zip(capital, profits))
        pq: list[int] = []
        i, n = 0, len(proj)
        for _ in range(k):
            while i < n and proj[i][0] <= w:
                heapq.heappush(pq, -proj[i][1])
                i += 1
            if not pq:
                break
            w -= heapq.heappop(pq)
        return w`,
    sampleInput: { k: 2, w: 0, profits: [1, 2, 3], capital: [0, 1, 1] }, sampleLabel: "k=2, w=0, p=[1,2,3], c=[0,1,1]", expectedOutput: 4,
  }),
  buildProblem({
    id: 373, slug: "find-k-pairs-with-smallest-sums", title: "Find K Pairs with Smallest Sums", difficulty: "Medium",
    category: "heap", pattern: "K-Way Min Heap", visualizer: "array",
    time: "O(k log k)", space: "O(k)",
    summary: "Return the k pairs (u, v) from two sorted arrays with the smallest sums.",
    intuition: ["Seed min-heap with (nums1[i], nums2[0]) for i < min(n1, k).", "Pop smallest sum pair (i, j) and push (i, j + 1)."],
    whyItWorks: "Both arrays are sorted, so the next candidate after (i, j) is (i, j + 1).",
    mistake: "Generating all m × n pairs when k is much smaller.",
    edgeCases: ["k larger than total pairs"],
    followUpQ: "How do we avoid duplicate pairs?", followUpA: "Seed column j = 0 only and only ever advance j.",
    javaCode: `class Solution {
    public List<List<Integer>> kSmallestPairs(int[] nums1, int[] nums2, int k) {
        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
        for (int i = 0; i < Math.min(nums1.length, k); i++) {
            pq.offer(new int[]{nums1[i] + nums2[0], i, 0});
        }
        List<List<Integer>> res = new ArrayList<>();
        while (k-- > 0 && !pq.isEmpty()) {
            int[] cur = pq.poll();
            int i = cur[1], j = cur[2];
            res.add(Arrays.asList(nums1[i], nums2[j]));
            if (j + 1 < nums2.length) pq.offer(new int[]{nums1[i] + nums2[j + 1], i, j + 1});
        }
        return res;
    }
}`,
    pythonCode: `import heapq

class Solution:
    def kSmallestPairs(self, nums1: list[int], nums2: list[int], k: int) -> list[list[int]]:
        pq = [(nums1[i] + nums2[0], i, 0) for i in range(min(len(nums1), k))]
        heapq.heapify(pq)
        res: list[list[int]] = []
        while pq and len(res) < k:
            _, i, j = heapq.heappop(pq)
            res.append([nums1[i], nums2[j]])
            if j + 1 < len(nums2):
                heapq.heappush(pq, (nums1[i] + nums2[j + 1], i, j + 1))
        return res`,
    sampleInput: { nums1: [1, 7, 11], nums2: [2, 4, 6], k: 3 }, sampleLabel: "[1,7,11], [2,4,6], k=3", expectedOutput: [[1, 2], [1, 4], [1, 6]],
  }),
  buildProblem({
    id: 295, slug: "find-median-from-data-stream", title: "Find Median from Data Stream", difficulty: "Hard",
    category: "heap", pattern: "Two Balanced Heaps", visualizer: "array",
    time: "O(log n) add / O(1) find", space: "O(n)",
    summary: "Design a data structure supporting addNum and findMedian over a growing number stream.",
    intuition: ["Keep max-heap `low` for the smaller half and min-heap `high` for the larger half.", "Rebalance so low.size() is equal to or 1 larger than high.size()."],
    whyItWorks: "The median is always right at the tops of the two heaps.",
    mistake: "Forgetting to route new numbers through low → high before rebalancing.",
    edgeCases: ["Single element → low.peek()"],
    followUpQ: "What if all numbers are in range [0, 100]?", followUpA: "Use a fixed 101-bucket frequency array for O(1) add and O(1) median.",
    javaCode: `class MedianFinder {
    private final PriorityQueue<Integer> low = new PriorityQueue<>(Collections.reverseOrder());
    private final PriorityQueue<Integer> high = new PriorityQueue<>();
    public void addNum(int num) {
        low.offer(num);
        high.offer(low.poll());
        if (high.size() > low.size()) low.offer(high.poll());
    }
    public double findMedian() {
        return low.size() > high.size() ? low.peek() : (low.peek() + high.peek()) / 2.0;
    }
}`,
    pythonCode: `import heapq

class MedianFinder:
    def __init__(self) -> None:
        self.low: list[int] = []   # max-heap via negation
        self.high: list[int] = []  # min-heap

    def addNum(self, num: int) -> None:
        heapq.heappush(self.low, -num)
        heapq.heappush(self.high, -heapq.heappop(self.low))
        if len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def findMedian(self) -> float:
        if len(self.low) > len(self.high):
            return float(-self.low[0])
        return (-self.low[0] + self.high[0]) / 2.0`,
    sampleInput: { stream: [1, 2, 3] }, sampleLabel: "add 1, 2, 3 → median", expectedOutput: 2.0,
  }),

  // Bit Manipulation (6: 67, 190, 191, 136, 137, 201)
  buildProblem({
    id: 67, slug: "add-binary", title: "Add Binary", difficulty: "Easy",
    category: "bit-manipulation", pattern: "Right-to-Left Carry", visualizer: "array",
    time: "O(max(n, m))", space: "O(max(n, m))",
    summary: "Given two binary strings a and b, return their sum as a binary string.",
    intuition: ["Walk both strings from the right.", "Sum bits + carry, append sum % 2, update carry = sum / 2.", "Reverse the built string."],
    whyItWorks: "Works for arbitrarily long binary strings with zero integer overflow.",
    mistake: "Parsing with Integer.parseInt fails on long binary inputs.",
    edgeCases: ["'0' + '0' → '0'", "Final carry adds leading '1'"],
    followUpQ: "How to add binary without using + operator?", followUpA: "Use XOR for sum bits and (a & b) << 1 for carry.",
    javaCode: `class Solution {
    public String addBinary(String a, String b) {
        StringBuilder sb = new StringBuilder();
        int i = a.length() - 1, j = b.length() - 1, carry = 0;
        while (i >= 0 || j >= 0 || carry > 0) {
            int sum = carry;
            if (i >= 0) sum += a.charAt(i--) - '0';
            if (j >= 0) sum += b.charAt(j--) - '0';
            sb.append(sum % 2);
            carry = sum / 2;
        }
        return sb.reverse().toString();
    }
}`,
    pythonCode: `class Solution:
    def addBinary(self, a: str, b: str) -> str:
        i, j, carry = len(a) - 1, len(b) - 1, 0
        res: list[str] = []
        while i >= 0 or j >= 0 or carry:
            total = carry
            if i >= 0: total += int(a[i]); i -= 1
            if j >= 0: total += int(b[j]); j -= 1
            carry, bit = divmod(total, 2)
            res.append(str(bit))
        return "".join(reversed(res))`,
    sampleInput: { a: "1010", b: "1011" }, sampleLabel: '"1010" + "1011"', expectedOutput: "10101",
  }),
  buildProblem({
    id: 190, slug: "reverse-bits", title: "Reverse Bits", difficulty: "Easy",
    category: "bit-manipulation", pattern: "32-Bit Shift Loop", visualizer: "array",
    time: "O(1)", space: "O(1)",
    summary: "Reverse the bits of a given 32-bit unsigned integer.",
    intuition: ["Repeat 32 times: shift res left, append n & 1, shift n right."],
    whyItWorks: "Transfers least-significant bit of n to most-significant side of res.",
    mistake: "Using signed right shift instead of >>> in Java for negative values.",
    edgeCases: ["All 0s → 0", "Sign bit set"],
    followUpQ: "How to optimize if called millions of times?", followUpA: "Use a 256-entry lookup table to reverse 1 byte at a time.",
    javaCode: `class Solution {
    public int reverseBits(int n) {
        int res = 0;
        for (int i = 0; i < 32; i++) {
            res = (res << 1) | (n & 1);
            n >>>= 1;
        }
        return res;
    }
}`,
    pythonCode: `class Solution:
    def reverseBits(self, n: int) -> int:
        res = 0
        for _ in range(32):
            res = (res << 1) | (n & 1)
            n >>= 1
        return res`,
    sampleInput: { n: 43261596 }, sampleLabel: "n = 43261596", expectedOutput: 964176192,
  }),
  buildProblem({
    id: 191, slug: "number-of-1-bits", title: "Number of 1 Bits", difficulty: "Easy",
    category: "bit-manipulation", pattern: "Brian Kernighan Trick", visualizer: "array",
    time: "O(set bits)", space: "O(1)",
    summary: "Return the number of set (1) bits (Hamming weight) in a positive integer.",
    intuition: ["n &= (n - 1) clears the lowest set bit.", "Count how many iterations until n == 0."],
    whyItWorks: "Loops only as many times as there are 1-bits, skipping all 0-bits.",
    mistake: "Checking all 32 bits even when only 1 bit is set.",
    edgeCases: ["n = 0 → 0", "Power of 2 → 1"],
    followUpQ: "What built-in exists in Java/Python?", followUpA: "Integer.bitCount(n) in Java and n.bit_count() in Python 3.10+.",
    javaCode: `class Solution {
    public int hammingWeight(int n) {
        int count = 0;
        while (n != 0) {
            n &= (n - 1);
            count++;
        }
        return count;
    }
}`,
    pythonCode: `class Solution:
    def hammingWeight(self, n: int) -> int:
        count = 0
        while n:
            n &= n - 1
            count += 1
        return count`,
    sampleInput: { n: 11 }, sampleLabel: "n = 11 (1011₂)", expectedOutput: 3,
  }),
  buildProblem({
    id: 136, slug: "single-number", title: "Single Number", difficulty: "Easy",
    category: "bit-manipulation", pattern: "XOR Cancellation", visualizer: "array",
    time: "O(n)", space: "O(1)",
    summary: "Every element appears twice except one. Find the unique element in O(n) time and O(1) space.",
    intuition: ["XOR has a ^ a = 0 and a ^ 0 = a.", "XOR all numbers together; all pairs cancel out."],
    whyItWorks: "XOR is commutative and associative, so ordering doesn't matter.",
    mistake: "Using a HashSet uses O(n) extra space.",
    edgeCases: ["Single element", "Negative numbers"],
    followUpQ: "What if every other element appears THREE times?", followUpA: "Count each bit mod 3 (LeetCode 137).",
    javaCode: `class Solution {
    public int singleNumber(int[] nums) {
        int xor = 0;
        for (int x : nums) xor ^= x;
        return xor;
    }
}`,
    pythonCode: `class Solution:
    def singleNumber(self, nums: list[int]) -> int:
        xor = 0
        for x in nums:
            xor ^= x
        return xor`,
    sampleInput: { nums: [4, 1, 2, 1, 2] }, sampleLabel: "[4,1,2,1,2]", expectedOutput: 4,
  }),
  buildProblem({
    id: 137, slug: "single-number-ii", title: "Single Number II", difficulty: "Medium",
    category: "bit-manipulation", pattern: "Ones / Twos Bit State", visualizer: "array",
    time: "O(n)", space: "O(1)",
    summary: "Every element appears three times except one. Find the unique element in O(n) time and O(1) space.",
    intuition: ["Track bits seen once in `ones` and twice in `twos`.", "When a bit is seen a third time, clear it from both."],
    whyItWorks: "Implements a parallel mod-3 bit counter across all 32 bit positions simultaneously.",
    mistake: "Standard XOR fails because a ^ a ^ a = a.",
    edgeCases: ["Negative numbers in Python require 32-bit sign handling if using bit-counting loop"],
    followUpQ: "What is the easier-to-explain interview alternative?", followUpA: "Sum bit i across all nums mod 3 for each of 32 bit positions.",
    javaCode: `class Solution {
    public int singleNumber(int[] nums) {
        int ones = 0, twos = 0;
        for (int x : nums) {
            ones = (ones ^ x) & ~twos;
            twos = (twos ^ x) & ~ones;
        }
        return ones;
    }
}`,
    pythonCode: `class Solution:
    def singleNumber(self, nums: list[int]) -> int:
        ones = twos = 0
        for x in nums:
            ones = (ones ^ x) & ~twos
            twos = (twos ^ x) & ~ones
        return ones`,
    sampleInput: { nums: [0, 1, 0, 1, 0, 1, 99] }, sampleLabel: "[0,1,0,1,0,1,99]", expectedOutput: 99,
  }),
  buildProblem({
    id: 201, slug: "bitwise-and-of-numbers-range", title: "Bitwise AND of Numbers Range", difficulty: "Medium",
    category: "bit-manipulation", pattern: "Common Binary Prefix", visualizer: "array",
    time: "O(1)", space: "O(1)",
    summary: "Return the bitwise AND of all integers in the inclusive range [left, right].",
    intuition: ["Any bit that flips anywhere in [left..right] becomes 0.", "Right-shift both left and right until they are equal, counting shifts.", "Left-shift back."],
    whyItWorks: "Only the common leading binary prefix stays constant across the entire range.",
    mistake: "Iterating from left to right times out for large ranges.",
    edgeCases: ["left == right → return left", "Different highest bit → 0"],
    followUpQ: "Can Brian Kernighan do this too?", followUpA: "Yes: while (right > left) right &= right - 1; return right.",
    javaCode: `class Solution {
    public int rangeBitwiseAnd(int left, int right) {
        int shift = 0;
        while (left < right) {
            left >>= 1;
            right >>= 1;
            shift++;
        }
        return left << shift;
    }
}`,
    pythonCode: `class Solution:
    def rangeBitwiseAnd(self, left: int, right: int) -> int:
        shift = 0
        while left < right:
            left >>= 1
            right >>= 1
            shift += 1
        return left << shift`,
    sampleInput: { left: 5, right: 7 }, sampleLabel: "left=5, right=7", expectedOutput: 4,
  }),

  // Math (6: 9, 66, 172, 69, 50, 149)
  buildProblem({
    id: 9, slug: "palindrome-number", title: "Palindrome Number", difficulty: "Easy",
    category: "math", pattern: "Half Integer Reversal", visualizer: "array",
    time: "O(log x)", space: "O(1)",
    summary: "Return true if integer x reads the same forward and backward without converting to a string.",
    intuition: ["Reject negative numbers and non-zero multiples of 10.", "Reverse only the second half of digits until rev >= x.", "Compare x == rev (even) or x == rev / 10 (odd)."],
    whyItWorks: "Reversing half the number avoids integer overflow and uses O(1) space.",
    mistake: "Forgetting to reject x % 10 == 0 when x != 0 (fails on 10).",
    edgeCases: ["0 → true", "Negative → false", "10 → false"],
    followUpQ: "Why only reverse half?", followUpA: "Prevents overflow and halves the number of iterations.",
    javaCode: `class Solution {
    public boolean isPalindrome(int x) {
        if (x < 0 || (x % 10 == 0 && x != 0)) return false;
        int rev = 0;
        while (x > rev) {
            rev = rev * 10 + x % 10;
            x /= 10;
        }
        return x == rev || x == rev / 10;
    }
}`,
    pythonCode: `class Solution:
    def isPalindrome(self, x: int) -> bool:
        if x < 0 or (x % 10 == 0 and x != 0):
            return False
        rev = 0
        while x > rev:
            rev = rev * 10 + x % 10
            x //= 10
        return x == rev or x == rev // 10`,
    sampleInput: { x: 121 }, sampleLabel: "x = 121", expectedOutput: true,
  }),
  buildProblem({
    id: 66, slug: "plus-one", title: "Plus One", difficulty: "Easy",
    category: "math", pattern: "Right-to-Left Carry", visualizer: "array",
    time: "O(n)", space: "O(1) extra",
    summary: "Increment a large integer represented as an array of decimal digits by one.",
    intuition: ["Walk from the last digit backward.", "If digit < 9, increment and return immediately.", "Otherwise set digit = 0 and continue; if all were 9, prepend 1."],
    whyItWorks: "Early exit handles every case except all-9s in one pass.",
    mistake: "Converting to int/long overflows for large digit arrays.",
    edgeCases: ["[9, 9, 9] → [1, 0, 0, 0]"],
    followUpQ: "How to handle adding arbitrary k?", followUpA: "Generalize carry loop with k as initial carry (LeetCode 989).",
    javaCode: `class Solution {
    public int[] plusOne(int[] digits) {
        for (int i = digits.length - 1; i >= 0; i--) {
            if (digits[i] < 9) { digits[i]++; return digits; }
            digits[i] = 0;
        }
        int[] res = new int[digits.length + 1];
        res[0] = 1;
        return res;
    }
}`,
    pythonCode: `class Solution:
    def plusOne(self, digits: list[int]) -> list[int]:
        for i in range(len(digits) - 1, -1, -1):
            if digits[i] < 9:
                digits[i] += 1
                return digits
            digits[i] = 0
        return [1] + digits`,
    sampleInput: { digits: [9, 9] }, sampleLabel: "[9, 9]", expectedOutput: [1, 0, 0],
  }),
  buildProblem({
    id: 172, slug: "factorial-trailing-zeroes", title: "Factorial Trailing Zeroes", difficulty: "Medium",
    category: "math", pattern: "Count Factors of 5", visualizer: "array",
    time: "O(log₅ n)", space: "O(1)",
    summary: "Return the number of trailing zeroes in n! without computing n!.",
    intuition: ["Each trailing zero comes from a factor pair 2 × 5.", "There are always far more 2s than 5s, so just count factors of 5.", "Sum n/5 + n/25 + n/125 + ..."],
    whyItWorks: "Multiples of 25 contribute an extra factor of 5, multiples of 125 contribute another, etc.",
    mistake: "Only dividing n by 5 once misses powers of 5 like 25, 125.",
    edgeCases: ["n = 0..4 → 0", "n = 25 → 6"],
    followUpQ: "Why not compute n! first?", followUpA: "n! overflows even 64-bit integers at n = 21.",
    javaCode: `class Solution {
    public int trailingZeroes(int n) {
        int count = 0;
        while (n > 0) {
            n /= 5;
            count += n;
        }
        return count;
    }
}`,
    pythonCode: `class Solution:
    def trailingZeroes(self, n: int) -> int:
        count = 0
        while n > 0:
            n //= 5
            count += n
        return count`,
    sampleInput: { n: 25 }, sampleLabel: "n = 25", expectedOutput: 6,
  }),
  buildProblem({
    id: 69, slug: "sqrtx", title: "Sqrt(x)", difficulty: "Easy",
    category: "math", pattern: "Binary Search", visualizer: "binary-search",
    time: "O(log x)", space: "O(1)",
    summary: "Compute the integer square root of non-negative x (rounded down) without built-in sqrt.",
    intuition: ["Binary search in range [0, x].", "Compare mid with x / mid to prevent overflow.", "Return r when loop ends."],
    whyItWorks: "f(k) = k² is monotonically increasing for k >= 0.",
    mistake: "Computing mid * mid overflows 32-bit int when x is large.",
    edgeCases: ["x = 0 → 0", "x = 1 → 1", "x = 2147395599"],
    followUpQ: "What is an even faster numerical method?", followUpA: "Newton's method converges quadratically.",
    javaCode: `class Solution {
    public int mySqrt(int x) {
        if (x < 2) return x;
        int l = 1, r = x / 2;
        while (l <= r) {
            int mid = l + (r - l) / 2;
            if (mid <= x / mid) l = mid + 1;
            else r = mid - 1;
        }
        return r;
    }
}`,
    pythonCode: `class Solution:
    def mySqrt(self, x: int) -> int:
        if x < 2:
            return x
        l, r = 1, x // 2
        while l <= r:
            mid = (l + r) // 2
            if mid * mid <= x:
                l = mid + 1
            else:
                r = mid - 1
        return r`,
    sampleInput: { x: 8 }, sampleLabel: "x = 8", expectedOutput: 2,
  }),
  buildProblem({
    id: 50, slug: "powx-n", title: "Pow(x, n)", difficulty: "Medium",
    category: "math", pattern: "Binary Exponentiation", visualizer: "array",
    time: "O(log |n|)", space: "O(1)",
    summary: "Calculate x raised to the integer power n in O(log |n|) time.",
    intuition: ["Convert n to long to handle n = Integer.MIN_VALUE safely.", "Square base and halve exponent each step, multiplying into res when exponent is odd."],
    whyItWorks: "Binary decomposition of n computes x^n in at most 32 multiplications.",
    mistake: "Negating Integer.MIN_VALUE as 32-bit int overflows.",
    edgeCases: ["n = 0 → 1", "n = -2147483648"],
    followUpQ: "How to handle negative exponents?", followUpA: "Invert x = 1 / x and negate exp as a 64-bit long.",
    javaCode: `class Solution {
    public double myPow(double x, int n) {
        long exp = n;
        if (exp < 0) { x = 1 / x; exp = -exp; }
        double res = 1.0;
        while (exp > 0) {
            if ((exp & 1) == 1) res *= x;
            x *= x;
            exp >>= 1;
        }
        return res;
    }
}`,
    pythonCode: `class Solution:
    def myPow(self, x: float, n: int) -> float:
        exp = n
        if exp < 0:
            x = 1 / x
            exp = -exp
        res = 1.0
        while exp:
            if exp & 1:
                res *= x
            x *= x
            exp >>= 1
        return res`,
    sampleInput: { x: 2.0, n: 10 }, sampleLabel: "x=2.0, n=10", expectedOutput: 1024.0,
  }),
  buildProblem({
    id: 149, slug: "max-points-on-a-line", title: "Max Points on a Line", difficulty: "Hard",
    category: "math", pattern: "GCD Slope HashMap", visualizer: "hashmap",
    time: "O(n²)", space: "O(n)",
    summary: "Return the maximum number of 2D points that lie on the exact same straight line.",
    intuition: ["Fix each anchor point i.", "Reduce (dx, dy) by gcd(dx, dy) to represent slopes exactly without floating-point errors.", "Count matching slopes in a HashMap."],
    whyItWorks: "Irreducible integer fractions uniquely identify line directions with zero precision loss.",
    mistake: "Using double division (dy / dx) suffers floating-point rounding bugs.",
    edgeCases: ["Vertical lines (dx == 0)", "1 or 2 points"],
    followUpQ: "How to canonicalize negative slope signs?", followUpA: "Divide both dx and dy by gcd (Java gcd keeps consistent sign when normalized).",
    javaCode: `class Solution {
    public int maxPoints(int[][] points) {
        int n = points.length, best = 1;
        for (int i = 0; i < n; i++) {
            Map<String, Integer> map = new HashMap<>();
            for (int j = i + 1; j < n; j++) {
                int dx = points[j][0] - points[i][0];
                int dy = points[j][1] - points[i][1];
                int g = gcd(dx, dy);
                String key = (dx / g) + "," + (dy / g);
                int cnt = map.merge(key, 1, Integer::sum);
                best = Math.max(best, cnt + 1);
            }
        }
        return best;
    }
    private int gcd(int a, int b) { return b == 0 ? a : gcd(b, a % b); }
}`,
    pythonCode: `from collections import Counter
from math import gcd

class Solution:
    def maxPoints(self, points: list[list[int]]) -> int:
        n = len(points)
        best = 1
        for i in range(n):
            slopes: Counter[tuple[int, int]] = Counter()
            for j in range(i + 1, n):
                dx = points[j][0] - points[i][0]
                dy = points[j][1] - points[i][1]
                g = gcd(dx, dy)
                slopes[(dx // g, dy // g)] += 1
            if slopes:
                best = max(best, max(slopes.values()) + 1)
        return best`,
    sampleInput: { points: [[1, 1], [2, 2], [3, 3]] }, sampleLabel: "[[1,1],[2,2],[3,3]]", expectedOutput: 3,
  }),

  // 1D Dynamic Programming (rest: 198, 139, 322, 300) — #70 handcrafted
  buildProblem({
    id: 198, slug: "house-robber", title: "House Robber", difficulty: "Medium",
    category: "1d-dp", pattern: "Take / Skip Rolling DP", visualizer: "dp",
    time: "O(n)", space: "O(1)",
    summary: "Return the maximum money you can rob without robbing two adjacent houses.",
    intuition: ["At house i, either skip (prev1) or rob (prev2 + nums[i]).", "Keep only the last two DP values."],
    whyItWorks: "Optimal substructure depends only on the previous two states.",
    mistake: "Assuming greedy alternating indices (even vs odd) works — it fails on [2, 1, 1, 2].",
    edgeCases: ["Single house", "[2, 1, 1, 2] → 4"],
    followUpQ: "What if the houses form a circle?", followUpA: "Take max(rob(0..n-2), rob(1..n-1)) (LeetCode 213).",
    javaCode: `class Solution {
    public int rob(int[] nums) {
        int prev2 = 0, prev1 = 0;
        for (int x : nums) {
            int cur = Math.max(prev1, prev2 + x);
            prev2 = prev1;
            prev1 = cur;
        }
        return prev1;
    }
}`,
    pythonCode: `class Solution:
    def rob(self, nums: list[int]) -> int:
        prev2 = prev1 = 0
        for x in nums:
            prev2, prev1 = prev1, max(prev1, prev2 + x)
        return prev1`,
    sampleInput: { nums: [2, 7, 9, 3, 1] }, sampleLabel: "[2,7,9,3,1]", expectedOutput: 12,
  }),
  buildProblem({
    id: 139, slug: "word-break", title: "Word Break", difficulty: "Medium",
    category: "1d-dp", pattern: "Prefix Boolean DP", visualizer: "dp",
    time: "O(n²)", space: "O(n + dict)",
    summary: "Return true if string s can be segmented into a space-separated sequence of dictionary words.",
    intuition: ["dp[i] is true if s[0..i) can be segmented.", "Base case dp[0] = true.", "dp[i] = true if some j < i has dp[j] == true and s[j..i) is in dict."],
    whyItWorks: "Reuses valid prefix decompositions instead of re-exploring exponential splits.",
    mistake: "Greedy matching fails on inputs like s='cars', dict=['car','ca','rs'].",
    edgeCases: ["Reusing dictionary words multiple times"],
    followUpQ: "How to return all valid sentences?", followUpA: "Use memoized DFS / DP backtracking (LeetCode 140).",
    javaCode: `class Solution {
    public boolean wordBreak(String s, List<String> wordDict) {
        Set<String> dict = new HashSet<>(wordDict);
        boolean[] dp = new boolean[s.length() + 1];
        dp[0] = true;
        for (int i = 1; i <= s.length(); i++) {
            for (int j = 0; j < i; j++) {
                if (dp[j] && dict.contains(s.substring(j, i))) {
                    dp[i] = true;
                    break;
                }
            }
        }
        return dp[s.length()];
    }
}`,
    pythonCode: `class Solution:
    def wordBreak(self, s: str, wordDict: list[str]) -> bool:
        words = set(wordDict)
        dp = [False] * (len(s) + 1)
        dp[0] = True
        for i in range(1, len(s) + 1):
            for j in range(i):
                if dp[j] and s[j:i] in words:
                    dp[i] = True
                    break
        return dp[-1]`,
    sampleInput: { s: "leetcode", wordDict: ["leet", "code"] }, sampleLabel: '"leetcode", ["leet","code"]', expectedOutput: true,
  }),
  buildProblem({
    id: 322, slug: "coin-change", title: "Coin Change", difficulty: "Medium",
    category: "1d-dp", pattern: "Unbounded Knapsack DP", visualizer: "dp",
    time: "O(amount × coins)", space: "O(amount)",
    summary: "Return the fewest coins needed to make up amount, or -1 if impossible.",
    intuition: ["dp[a] = min coins to form amount a.", "Initialize dp with amount + 1 (infinity sentinel) and dp[0] = 0.", "Transition: dp[a] = min(dp[a], dp[a - coin] + 1)."],
    whyItWorks: "Every optimal solution for amount a equals 1 coin plus an optimal solution for a - coin.",
    mistake: "Using greedy (largest coin first) fails on coins = [1, 3, 4], amount = 6.",
    edgeCases: ["amount = 0 → 0", "Impossible amount → -1"],
    followUpQ: "How to count total number of combinations instead?", followUpA: "Loop coins in the outer loop and sum dp[a] += dp[a - coin] (LeetCode 518).",
    javaCode: `class Solution {
    public int coinChange(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++) {
            for (int c : coins) {
                if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }
}`,
    pythonCode: `class Solution:
    def coinChange(self, coins: list[int], amount: int) -> int:
        dp = [amount + 1] * (amount + 1)
        dp[0] = 0
        for a in range(1, amount + 1):
            for c in coins:
                if c <= a:
                    dp[a] = min(dp[a], dp[a - c] + 1)
        return -1 if dp[amount] > amount else dp[amount]`,
    sampleInput: { coins: [1, 2, 5], amount: 11 }, sampleLabel: "coins=[1,2,5], amount=11", expectedOutput: 3,
  }),
  buildProblem({
    id: 300, slug: "longest-increasing-subsequence", title: "Longest Increasing Subsequence", difficulty: "Medium",
    category: "1d-dp", pattern: "Patience Sorting (Binary Search)", visualizer: "dp",
    time: "O(n log n)", space: "O(n)",
    summary: "Return the length of the longest strictly increasing subsequence in nums.",
    intuition: ["Maintain tails[k] = smallest possible tail of an increasing subsequence of length k + 1.", "Binary search each num's position in tails and replace or append."],
    whyItWorks: "Smaller tail values always leave more room to extend subsequences later.",
    mistake: "Confusing tails[] itself with an actual subsequence (only its length is exact).",
    edgeCases: ["All equal elements → 1", "Strictly decreasing → 1"],
    followUpQ: "What is the simpler O(n²) DP?", followUpA: "dp[i] = max(dp[j] + 1) for all j < i with nums[j] < nums[i].",
    javaCode: `class Solution {
    public int lengthOfLIS(int[] nums) {
        List<Integer> tails = new ArrayList<>();
        for (int x : nums) {
            int l = 0, r = tails.size();
            while (l < r) {
                int m = l + (r - l) / 2;
                if (tails.get(m) < x) l = m + 1;
                else r = m;
            }
            if (l == tails.size()) tails.add(x);
            else tails.set(l, x);
        }
        return tails.size();
    }
}`,
    pythonCode: `from bisect import bisect_left

class Solution:
    def lengthOfLIS(self, nums: list[int]) -> int:
        tails: list[int] = []
        for x in nums:
            i = bisect_left(tails, x)
            if i == len(tails):
                tails.append(x)
            else:
                tails[i] = x
        return len(tails)`,
    sampleInput: { nums: [10, 9, 2, 5, 3, 7, 101, 18] }, sampleLabel: "[10,9,2,5,3,7,101,18]", expectedOutput: 4,
  }),

  // Multidimensional DP (9: 120, 64, 63, 5, 97, 72, 123, 188, 221)
  buildProblem({
    id: 120, slug: "triangle", title: "Triangle", difficulty: "Medium",
    category: "multidimensional-dp", pattern: "Bottom-Up Triangle DP", visualizer: "dp",
    time: "O(n²)", space: "O(n)",
    summary: "Find the minimum path sum from top to bottom of a number triangle moving to adjacent indices below.",
    intuition: ["Start from the bottom row.", "Update dp[c] = row[c] + min(dp[c], dp[c + 1]) moving upward."],
    whyItWorks: "Bottom-up eliminates boundary checks and collapses memory to a single 1D row.",
    mistake: "Greedy top-down fails when a slightly larger step leads to much smaller numbers below.",
    edgeCases: ["Single row triangle", "Negative numbers"],
    followUpQ: "Can we modify the input triangle for O(1) extra space?", followUpA: "Yes, write directly into triangle rows from bottom-1 to 0.",
    javaCode: `class Solution {
    public int minimumTotal(List<List<Integer>> tri) {
        int n = tri.size();
        int[] dp = new int[n + 1];
        for (int r = n - 1; r >= 0; r--) {
            for (int c = 0; c <= r; c++) {
                dp[c] = tri.get(r).get(c) + Math.min(dp[c], dp[c + 1]);
            }
        }
        return dp[0];
    }
}`,
    pythonCode: `class Solution:
    def minimumTotal(self, triangle: list[list[int]]) -> int:
        dp = triangle[-1][:]
        for r in range(len(triangle) - 2, -1, -1):
            for c in range(len(triangle[r])):
                dp[c] = triangle[r][c] + min(dp[c], dp[c + 1])
        return dp[0]`,
    sampleInput: { triangle: [[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]] }, sampleLabel: "4-row triangle", expectedOutput: 11,
  }),
  buildProblem({
    id: 64, slug: "minimum-path-sum", title: "Minimum Path Sum", difficulty: "Medium",
    category: "multidimensional-dp", pattern: "2D Grid DP", visualizer: "matrix",
    time: "O(m × n)", space: "O(n)",
    summary: "Find a path from top-left to bottom-right moving only right or down that minimizes the sum of numbers.",
    intuition: ["Each cell depends only on top and left neighbors.", "dp[r][c] = grid[r][c] + min(dp[r-1][c], dp[r][c-1])."],
    whyItWorks: "Moving only right/down forms a DAG with optimal substructure.",
    mistake: "Incorrectly initializing the first row/column prefix sums.",
    edgeCases: ["1×1 grid"],
    followUpQ: "How to optimize space to O(n)?", followUpA: "Maintain a single 1D row array updated left-to-right.",
    javaCode: `class Solution {
    public int minPathSum(int[][] grid) {
        int m = grid.length, n = grid[0].length;
        int[] dp = new int[n];
        for (int r = 0; r < m; r++) {
            for (int c = 0; c < n; c++) {
                if (r == 0 && c == 0) dp[c] = grid[0][0];
                else if (r == 0) dp[c] = dp[c - 1] + grid[r][c];
                else if (c == 0) dp[c] = dp[c] + grid[r][c];
                else dp[c] = Math.min(dp[c], dp[c - 1]) + grid[r][c];
            }
        }
        return dp[n - 1];
    }
}`,
    pythonCode: `class Solution:
    def minPathSum(self, grid: list[list[int]]) -> int:
        m, n = len(grid), len(grid[0])
        dp = [0] * n
        for r in range(m):
            for c in range(n):
                if r == 0 and c == 0: dp[c] = grid[0][0]
                elif r == 0: dp[c] = dp[c - 1] + grid[r][c]
                elif c == 0: dp[c] += grid[r][c]
                else: dp[c] = min(dp[c], dp[c - 1]) + grid[r][c]
        return dp[-1]`,
    sampleInput: { grid: [[1, 3, 1], [1, 5, 1], [4, 2, 1]] }, sampleLabel: "3×3 grid", expectedOutput: 7,
  }),
  buildProblem({
    id: 63, slug: "unique-paths-ii", title: "Unique Paths II", difficulty: "Medium",
    category: "multidimensional-dp", pattern: "Obstacle Grid DP", visualizer: "matrix",
    time: "O(m × n)", space: "O(n)",
    summary: "Count unique paths from top-left to bottom-right moving right/down while avoiding obstacles marked 1.",
    intuition: ["If a cell is an obstacle (1), set dp[c] = 0.", "Otherwise add paths from left (dp[c-1]) and top (dp[c])."],
    whyItWorks: "Zeroing blocked cells stops all paths passing through them automatically.",
    mistake: "Not handling an obstacle at the starting cell (0,0).",
    edgeCases: ["Obstacle at start or end → 0"],
    followUpQ: "Space complexity?", followUpA: "O(n) using a single rolling 1D DP row.",
    javaCode: `class Solution {
    public int uniquePathsWithObstacles(int[][] grid) {
        int n = grid[0].length;
        int[] dp = new int[n];
        dp[0] = grid[0][0] == 1 ? 0 : 1;
        for (int[] row : grid) {
            for (int c = 0; c < n; c++) {
                if (row[c] == 1) dp[c] = 0;
                else if (c > 0) dp[c] += dp[c - 1];
            }
        }
        return dp[n - 1];
    }
}`,
    pythonCode: `class Solution:
    def uniquePathsWithObstacles(self, grid: list[list[int]]) -> int:
        n = len(grid[0])
        dp = [0] * n
        dp[0] = 0 if grid[0][0] == 1 else 1
        for row in grid:
            for c in range(n):
                if row[c] == 1:
                    dp[c] = 0
                elif c > 0:
                    dp[c] += dp[c - 1]
        return dp[-1]`,
    sampleInput: { grid: [[0, 0, 0], [0, 1, 0], [0, 0, 0]] }, sampleLabel: "3×3 with center obstacle", expectedOutput: 2,
  }),
  buildProblem({
    id: 5, slug: "longest-palindromic-substring", title: "Longest Palindromic Substring", difficulty: "Medium",
    category: "multidimensional-dp", pattern: "Expand Around Center", visualizer: "two-pointers",
    time: "O(n²)", space: "O(1)",
    summary: "Return the longest palindromic substring inside s.",
    intuition: ["Every palindrome expands from a center: either (i, i) odd or (i, i+1) even.", "Track the longest [start, end] found."],
    whyItWorks: "Checking all 2n - 1 centers covers every possible substring symmetry in O(1) space.",
    mistake: "Forgetting even-length centers like 'bb' in 'cbbd'.",
    edgeCases: ["Single char", "All identical chars"],
    followUpQ: "Is there an O(n) algorithm?", followUpA: "Yes, Manacher's algorithm.",
    javaCode: `class Solution {
    public String longestPalindrome(String s) {
        int start = 0, bestLen = 0;
        for (int i = 0; i < s.length(); i++) {
            int l1 = expand(s, i, i), l2 = expand(s, i, i + 1);
            int len = Math.max(l1, l2);
            if (len > bestLen) { bestLen = len; start = i - (len - 1) / 2; }
        }
        return s.substring(start, start + bestLen);
    }
    private int expand(String s, int l, int r) {
        while (l >= 0 && r < s.length() && s.charAt(l) == s.charAt(r)) { l--; r++; }
        return r - l - 1;
    }
}`,
    pythonCode: `class Solution:
    def longestPalindrome(self, s: str) -> str:
        def expand(l: int, r: int) -> tuple[int, int]:
            while l >= 0 and r < len(s) and s[l] == s[r]:
                l -= 1; r += 1
            return l + 1, r
        best_l = best_r = 0
        for i in range(len(s)):
            for a, b in (expand(i, i), expand(i, i + 1)):
                if b - a > best_r - best_l:
                    best_l, best_r = a, b
        return s[best_l:best_r]`,
    sampleInput: { s: "babad" }, sampleLabel: 's = "babad"', expectedOutput: "bab",
  }),
  buildProblem({
    id: 97, slug: "interleaving-string", title: "Interleaving String", difficulty: "Medium",
    category: "multidimensional-dp", pattern: "2D Prefix String DP", visualizer: "dp",
    time: "O(m × n)", space: "O(n)",
    summary: "Check if s3 is formed by interleaving characters of s1 and s2 while preserving relative order.",
    intuition: ["Check len(s1) + len(s2) == len(s3) first.", "dp[i][j] is true if s3[0..i+j) can be built from s1[0..i) and s2[0..j)."],
    whyItWorks: "Next character s3[i+j-1] must come from either s1[i-1] or s2[j-1].",
    mistake: "Forgetting the quick length mismatch guard.",
    edgeCases: ["Empty strings"],
    followUpQ: "How to optimize space?", followUpA: "Collapse 2D table into a 1D boolean array of length n + 1.",
    javaCode: `class Solution {
    public boolean isInterleave(String s1, String s2, String s3) {
        int m = s1.length(), n = s2.length();
        if (m + n != s3.length()) return false;
        boolean[] dp = new boolean[n + 1];
        dp[0] = true;
        for (int j = 1; j <= n; j++) dp[j] = dp[j - 1] && s2.charAt(j - 1) == s3.charAt(j - 1);
        for (int i = 1; i <= m; i++) {
            dp[0] = dp[0] && s1.charAt(i - 1) == s3.charAt(i - 1);
            for (int j = 1; j <= n; j++) {
                char target = s3.charAt(i + j - 1);
                dp[j] = (dp[j] && s1.charAt(i - 1) == target) || (dp[j - 1] && s2.charAt(j - 1) == target);
            }
        }
        return dp[n];
    }
}`,
    pythonCode: `class Solution:
    def isInterleave(self, s1: str, s2: str, s3: str) -> bool:
        m, n = len(s1), len(s2)
        if m + n != len(s3):
            return False
        dp = [False] * (n + 1)
        dp[0] = True
        for j in range(1, n + 1):
            dp[j] = dp[j - 1] and s2[j - 1] == s3[j - 1]
        for i in range(1, m + 1):
            dp[0] = dp[0] and s1[i - 1] == s3[i - 1]
            for j in range(1, n + 1):
                t = s3[i + j - 1]
                dp[j] = (dp[j] and s1[i - 1] == t) or (dp[j - 1] and s2[j - 1] == t)
        return dp[n]`,
    sampleInput: { s1: "aabcc", s2: "dbbca", s3: "aadbbcbcac" }, sampleLabel: "s1=aabcc, s2=dbbca", expectedOutput: true,
  }),
  buildProblem({
    id: 72, slug: "edit-distance", title: "Edit Distance", difficulty: "Medium",
    category: "multidimensional-dp", pattern: "Levenshtein 2D DP", visualizer: "matrix",
    time: "O(m × n)", space: "O(m × n)",
    summary: "Find minimum insert, delete, or replace operations to convert word1 into word2.",
    intuition: ["If chars match: dp[i][j] = dp[i-1][j-1].", "Else: 1 + min(insert, delete, replace)."],
    whyItWorks: "Covers every valid alignment operation between prefixes of both strings.",
    mistake: "Missing base cases dp[i][0] = i and dp[0][j] = j.",
    edgeCases: ["One or both strings empty"],
    followUpQ: "Can we reduce space to O(min(m, n))?", followUpA: "Yes, keep only the previous row and diagonal variable.",
    javaCode: `class Solution {
    public int minDistance(String w1, String w2) {
        int m = w1.length(), n = w2.length();
        int[][] dp = new int[m + 1][n + 1];
        for (int i = 0; i <= m; i++) dp[i][0] = i;
        for (int j = 0; j <= n; j++) dp[0][j] = j;
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                if (w1.charAt(i - 1) == w2.charAt(j - 1)) dp[i][j] = dp[i - 1][j - 1];
                else dp[i][j] = 1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]));
            }
        }
        return dp[m][n];
    }
}`,
    pythonCode: `class Solution:
    def minDistance(self, word1: str, word2: str) -> int:
        m, n = len(word1), len(word2)
        dp = [[0] * (n + 1) for _ in range(m + 1)]
        for i in range(m + 1): dp[i][0] = i
        for j in range(n + 1): dp[0][j] = j
        for i in range(1, m + 1):
            for j in range(1, n + 1):
                if word1[i - 1] == word2[j - 1]:
                    dp[i][j] = dp[i - 1][j - 1]
                else:
                    dp[i][j] = 1 + min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])
        return dp[m][n]`,
    sampleInput: { word1: "horse", word2: "ros" }, sampleLabel: '"horse" → "ros"', expectedOutput: 3,
  }),
  buildProblem({
    id: 123, slug: "best-time-to-buy-and-sell-stock-iii", title: "Best Time to Buy and Sell Stock III", difficulty: "Hard",
    category: "multidimensional-dp", pattern: "4-State Transaction DP", visualizer: "dp",
    time: "O(n)", space: "O(1)",
    summary: "Find maximum stock profit completing at most 2 non-overlapping transactions.",
    intuition: ["Track 4 states: buy1, sell1, buy2, sell2.", "Each state updates from the previous state at today's price."],
    whyItWorks: "Encodes best profit after each phase of up to 2 buy-sell cycles in O(1) space.",
    mistake: "Initializing buy1/buy2 to 0 instead of negative infinity.",
    edgeCases: ["Decreasing prices → 0", "Single day → 0"],
    followUpQ: "How to generalize to k transactions?", followUpA: "Use buy[k] and sell[k] arrays (LeetCode 188).",
    javaCode: `class Solution {
    public int maxProfit(int[] prices) {
        int buy1 = Integer.MIN_VALUE, sell1 = 0;
        int buy2 = Integer.MIN_VALUE, sell2 = 0;
        for (int p : prices) {
            buy1 = Math.max(buy1, -p);
            sell1 = Math.max(sell1, buy1 + p);
            buy2 = Math.max(buy2, sell1 - p);
            sell2 = Math.max(sell2, buy2 + p);
        }
        return sell2;
    }
}`,
    pythonCode: `class Solution:
    def maxProfit(self, prices: list[int]) -> int:
        buy1 = buy2 = float("-inf")
        sell1 = sell2 = 0
        for p in prices:
            buy1 = max(buy1, -p)
            sell1 = max(sell1, buy1 + p)
            buy2 = max(buy2, sell1 - p)
            sell2 = max(sell2, buy2 + p)
        return int(sell2)`,
    sampleInput: { prices: [3, 3, 5, 0, 0, 3, 1, 4] }, sampleLabel: "[3,3,5,0,0,3,1,4]", expectedOutput: 6,
  }),
  buildProblem({
    id: 188, slug: "best-time-to-buy-and-sell-stock-iv", title: "Best Time to Buy and Sell Stock IV", difficulty: "Hard",
    category: "multidimensional-dp", pattern: "K-Transaction State DP", visualizer: "dp",
    time: "O(n × k)", space: "O(k)",
    summary: "Find maximum stock profit completing at most k transactions.",
    intuition: ["If k >= n / 2, sum every positive daily increase (unlimited mode).", "Otherwise generalize buy[t], sell[t] for t = 1..k."],
    whyItWorks: "Short-circuiting large k prevents redundant O(n × k) work.",
    mistake: "Allocating massive DP arrays when k is huge.",
    edgeCases: ["k = 0 → 0", "k >= n / 2"],
    followUpQ: "How does this relate to Stock III?", followUpA: "Stock III is simply the special case k = 2.",
    javaCode: `class Solution {
    public int maxProfit(int k, int[] prices) {
        int n = prices.length;
        if (k == 0 || n < 2) return 0;
        if (k >= n / 2) {
            int profit = 0;
            for (int i = 1; i < n; i++) profit += Math.max(0, prices[i] - prices[i - 1]);
            return profit;
        }
        int[] buy = new int[k + 1], sell = new int[k + 1];
        Arrays.fill(buy, Integer.MIN_VALUE);
        for (int p : prices) {
            for (int t = 1; t <= k; t++) {
                buy[t] = Math.max(buy[t], sell[t - 1] - p);
                sell[t] = Math.max(sell[t], buy[t] + p);
            }
        }
        return sell[k];
    }
}`,
    pythonCode: `class Solution:
    def maxProfit(self, k: int, prices: list[int]) -> int:
        n = len(prices)
        if k == 0 or n < 2:
            return 0
        if k >= n // 2:
            return sum(max(0, prices[i] - prices[i - 1]) for i in range(1, n))
        buy = [float("-inf")] * (k + 1)
        sell = [0.0] * (k + 1)
        for p in prices:
            for t in range(1, k + 1):
                buy[t] = max(buy[t], sell[t - 1] - p)
                sell[t] = max(sell[t], buy[t] + p)
        return int(sell[k])`,
    sampleInput: { k: 2, prices: [2, 4, 1] }, sampleLabel: "k=2, [2,4,1]", expectedOutput: 2,
  }),
  buildProblem({
    id: 221, slug: "maximal-square", title: "Maximal Square", difficulty: "Medium",
    category: "multidimensional-dp", pattern: "Min-Neighbor Square DP", visualizer: "matrix",
    time: "O(m × n)", space: "O(n)",
    summary: "Find the largest square containing only '1's in a binary matrix and return its area.",
    intuition: ["dp[r][c] = side length of largest all-1 square ending at (r, c).", "If cell is '1': 1 + min(top, left, top-left).", "Return maxSide * maxSide."],
    whyItWorks: "A square of side k ending at (r, c) requires squares of side k-1 ending at all three adjacent preceding corners.",
    mistake: "Returning maxSide instead of area (maxSide * maxSide).",
    edgeCases: ["All '0' matrix → 0", "1×1 matrix of '1' → 1"],
    followUpQ: "How to optimize space to O(n)?", followUpA: "Keep a 1D row plus one `prevDiag` variable.",
    javaCode: `class Solution {
    public int maximalSquare(char[][] matrix) {
        int m = matrix.length, n = matrix[0].length, maxSide = 0;
        int[][] dp = new int[m + 1][n + 1];
        for (int r = 1; r <= m; r++) {
            for (int c = 1; c <= n; c++) {
                if (matrix[r - 1][c - 1] == '1') {
                    dp[r][c] = 1 + Math.min(dp[r - 1][c - 1], Math.min(dp[r - 1][c], dp[r][c - 1]));
                    maxSide = Math.max(maxSide, dp[r][c]);
                }
            }
        }
        return maxSide * maxSide;
    }
}`,
    pythonCode: `class Solution:
    def maximalSquare(self, matrix: list[list[str]]) -> int:
        m, n = len(matrix), len(matrix[0])
        dp = [[0] * (n + 1) for _ in range(m + 1)]
        best = 0
        for r in range(1, m + 1):
            for c in range(1, n + 1):
                if matrix[r - 1][c - 1] == "1":
                    dp[r][c] = 1 + min(dp[r - 1][c - 1], dp[r - 1][c], dp[r][c - 1])
                    best = max(best, dp[r][c])
        return best * best`,
    sampleInput: { matrix: [["1", "0", "1", "0", "0"], ["1", "0", "1", "1", "1"], ["1", "1", "1", "1", "1"], ["1", "0", "0", "1", "0"]] }, sampleLabel: "4×5 binary grid", expectedOutput: 4,
  }),
];
