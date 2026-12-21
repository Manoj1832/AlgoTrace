import { buildProblem } from "@/engine/simulation/builders";
import type { ProblemDefinition } from "@/engine/types";

export const PACK_HASH_INTERVALS_STACK: ProblemDefinition[] = [
  // Hashmap (rest: 383, 205, 290, 242, 49, 202, 219, 128) — #1 handcrafted
  buildProblem({
    id: 383, slug: "ransom-note", title: "Ransom Note", difficulty: "Easy",
    category: "hashmap", pattern: "Frequency Count Array", visualizer: "hashmap",
    time: "O(n + m)", space: "O(1)",
    summary: "Return true if ransomNote can be constructed using letters from magazine (each used at most once).",
    intuition: ["Count available letters in magazine.", "Decrement count for each char in ransomNote; fail if negative."],
    whyItWorks: "A fixed int[26] array tracks supply and demand in linear time.",
    mistake: "Checking set membership without counting duplicate characters.",
    edgeCases: ["Empty ransomNote → true", "ransomNote longer than magazine → false"],
    followUpQ: "What if Unicode characters are allowed?", followUpA: "Swap int[26] for a HashMap<Character, Integer>.",
    javaCode: `class Solution {
    public boolean canConstruct(String ransomNote, String magazine) {
        int[] freq = new int[26];
        for (char c : magazine.toCharArray()) freq[c - 'a']++;
        for (char c : ransomNote.toCharArray()) {
            if (--freq[c - 'a'] < 0) return false;
        }
        return true;
    }
}`,
    pythonCode: `from collections import Counter

class Solution:
    def canConstruct(self, ransomNote: str, magazine: str) -> bool:
        freq = Counter(magazine)
        for c in ransomNote:
            freq[c] -= 1
            if freq[c] < 0:
                return False
        return True`,
    sampleInput: { ransomNote: "aa", magazine: "aab" }, sampleLabel: 'note="aa", mag="aab"', expectedOutput: true,
  }),
  buildProblem({
    id: 205, slug: "isomorphic-strings", title: "Isomorphic Strings", difficulty: "Easy",
    category: "hashmap", pattern: "Bijection Map", visualizer: "hashmap",
    time: "O(n)", space: "O(Σ)",
    summary: "Determine if characters in s can be one-to-one replaced to form t while preserving order.",
    intuition: ["Maintain two maps: s→t and t→s.", "Reject if either char is already mapped to a different partner."],
    whyItWorks: "Two maps enforce a strict bijection (no two chars map to the same target).",
    mistake: "Only checking s→t allows 'ab'→'aa'.",
    edgeCases: ["Single char → true", "Repeated pattern 'egg' vs 'add'"],
    followUpQ: "Can we use two int[256] arrays instead?", followUpA: "Yes, storing the last seen index + 1 of each ASCII character.",
    javaCode: `class Solution {
    public boolean isIsomorphic(String s, String t) {
        int[] m1 = new int[256], m2 = new int[256];
        for (int i = 0; i < s.length(); i++) {
            char a = s.charAt(i), b = t.charAt(i);
            if (m1[a] != m2[b]) return false;
            m1[a] = m2[b] = i + 1;
        }
        return true;
    }
}`,
    pythonCode: `class Solution:
    def isIsomorphic(self, s: str, t: str) -> bool:
        s_to_t: dict[str, str] = {}
        t_to_s: dict[str, str] = {}
        for a, b in zip(s, t):
            if s_to_t.get(a, b) != b or t_to_s.get(b, a) != a:
                return False
            s_to_t[a] = b
            t_to_s[b] = a
        return True`,
    sampleInput: { s: "egg", t: "add" }, sampleLabel: 's="egg", t="add"', expectedOutput: true,
  }),
  buildProblem({
    id: 290, slug: "word-pattern", title: "Word Pattern", difficulty: "Easy",
    category: "hashmap", pattern: "Bijection Map", visualizer: "hashmap",
    time: "O(n)", space: "O(n)",
    summary: "Check if string s follows the same one-to-one pattern as characters in pattern.",
    intuition: ["Split s into words and check length matches pattern.", "Use bidirectional maps between pattern chars and words."],
    whyItWorks: "Enforces a strict bijection between characters and space-delimited words.",
    mistake: "Forgetting to verify pattern.length() == words.length.",
    edgeCases: ["Different lengths → false", "Same word mapped to two different chars → false"],
    followUpQ: "How does this relate to Isomorphic Strings?", followUpA: "Identical logic, mapping chars to words instead of chars to chars.",
    javaCode: `class Solution {
    public boolean wordPattern(String pattern, String s) {
        String[] words = s.split(" ");
        if (words.length != pattern.length()) return false;
        Map<Character, String> p2w = new HashMap<>();
        Map<String, Character> w2p = new HashMap<>();
        for (int i = 0; i < words.length; i++) {
            char c = pattern.charAt(i);
            String w = words[i];
            if (p2w.containsKey(c) && !p2w.get(c).equals(w)) return false;
            if (w2p.containsKey(w) && w2p.get(w) != c) return false;
            p2w.put(c, w);
            w2p.put(w, c);
        }
        return true;
    }
}`,
    pythonCode: `class Solution:
    def wordPattern(self, pattern: str, s: str) -> bool:
        words = s.split()
        if len(words) != len(pattern):
            return False
        p2w: dict[str, str] = {}
        w2p: dict[str, str] = {}
        for c, w in zip(pattern, words):
            if p2w.get(c, w) != w or w2p.get(w, c) != c:
                return False
            p2w[c] = w
            w2p[w] = c
        return True`,
    sampleInput: { pattern: "abba", s: "dog cat cat dog" }, sampleLabel: 'pattern="abba", s="dog cat cat dog"', expectedOutput: true,
  }),
  buildProblem({
    id: 242, slug: "valid-anagram", title: "Valid Anagram", difficulty: "Easy",
    category: "hashmap", pattern: "Frequency Balance Array", visualizer: "hashmap",
    time: "O(n)", space: "O(1)",
    summary: "Return true if string t is an anagram of string s.",
    intuition: ["Check lengths match first.", "Increment count for s[i] and decrement for t[i].", "Verify every bucket ends at 0."],
    whyItWorks: "Two strings are anagrams iff every character has identical multiplicity.",
    mistake: "Sorting in O(n log n) when counting is O(n).",
    edgeCases: ["Different lengths → false", "Single char"],
    followUpQ: "How to handle arbitrary Unicode?", followUpA: "Use a HashMap instead of a fixed 26-slot array.",
    javaCode: `class Solution {
    public boolean isAnagram(String s, String t) {
        if (s.length() != t.length()) return false;
        int[] count = new int[26];
        for (int i = 0; i < s.length(); i++) {
            count[s.charAt(i) - 'a']++;
            count[t.charAt(i) - 'a']--;
        }
        for (int c : count) if (c != 0) return false;
        return true;
    }
}`,
    pythonCode: `from collections import Counter

class Solution:
    def isAnagram(self, s: str, t: str) -> bool:
        return Counter(s) == Counter(t)`,
    sampleInput: { s: "anagram", t: "nagaram" }, sampleLabel: 's="anagram", t="nagaram"', expectedOutput: true,
  }),
  buildProblem({
    id: 49, slug: "group-anagrams", title: "Group Anagrams", difficulty: "Medium",
    category: "hashmap", pattern: "Canonical Key HashMap", visualizer: "hashmap",
    time: "O(n × k)", space: "O(n × k)",
    summary: "Group strings that are anagrams of each other into sublists.",
    intuition: ["Every anagram shares the same sorted string (or 26-char count signature).", "Use that signature as the HashMap key."],
    whyItWorks: "Canonical grouping places all permutations into the exact same bucket in O(1) lookup.",
    mistake: "Sorting each word when counting takes O(k) instead of O(k log k).",
    edgeCases: ["Empty strings", "Single word"],
    followUpQ: "How to build an O(k) key?", followUpA: "Use a 26-integer frequency tuple (or delimited count string).",
    javaCode: `class Solution {
    public List<List<String>> groupAnagrams(String[] strs) {
        Map<String, List<String>> map = new HashMap<>();
        for (String s : strs) {
            int[] cnt = new int[26];
            for (char c : s.toCharArray()) cnt[c - 'a']++;
            String key = Arrays.toString(cnt);
            map.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
        }
        return new ArrayList<>(map.values());
    }
}`,
    pythonCode: `from collections import defaultdict

class Solution:
    def groupAnagrams(self, strs: list[str]) -> list[list[str]]:
        groups: dict[tuple[int, ...], list[str]] = defaultdict(list)
        for s in strs:
            cnt = [0] * 26
            for c in s:
                cnt[ord(c) - ord("a")] += 1
            groups[tuple(cnt)].append(s)
        return list(groups.values())`,
    sampleInput: { strs: ["eat", "tea", "tan", "ate", "nat", "bat"] }, sampleLabel: '["eat","tea","tan","ate","nat","bat"]', expectedOutput: [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]],
  }),
  buildProblem({
    id: 202, slug: "happy-number", title: "Happy Number", difficulty: "Easy",
    category: "hashmap", pattern: "Cycle Detection (Set / Floyd)", visualizer: "hashmap",
    time: "O(log n)", space: "O(1)",
    summary: "Return true if repeatedly replacing n with the sum of squares of its digits eventually reaches 1.",
    intuition: ["Non-happy numbers enter a repeating cycle.", "Use Floyd's slow/fast pointers to detect either 1 or a cycle in O(1) space."],
    whyItWorks: "Digit-square sums are strictly bounded, so every trajectory either hits 1 or cycles.",
    mistake: "Infinite loop when forgetting cycle detection.",
    edgeCases: ["n = 1 → true", "n = 2 → false (enters cycle containing 4)"],
    followUpQ: "Can we also use a HashSet?", followUpA: "Yes, storing visited numbers until reaching 1 or a duplicate.",
    javaCode: `class Solution {
    public boolean isHappy(int n) {
        int slow = n, fast = next(n);
        while (fast != 1 && slow != fast) {
            slow = next(slow);
            fast = next(next(fast));
        }
        return fast == 1;
    }
    private int next(int n) {
        int sum = 0;
        while (n > 0) {
            int d = n % 10;
            sum += d * d;
            n /= 10;
        }
        return sum;
    }
}`,
    pythonCode: `class Solution:
    def isHappy(self, n: int) -> bool:
        def nxt(x: int) -> int:
            return sum(int(d) ** 2 for d in str(x))
        slow, fast = n, nxt(n)
        while fast != 1 and slow != fast:
            slow = nxt(slow)
            fast = nxt(nxt(fast))
        return fast == 1`,
    sampleInput: { n: 19 }, sampleLabel: "n = 19", expectedOutput: true,
  }),
  buildProblem({
    id: 219, slug: "contains-duplicate-ii", title: "Contains Duplicate II", difficulty: "Easy",
    category: "hashmap", pattern: "Last Seen Index Map", visualizer: "hashmap",
    time: "O(n)", space: "O(n)",
    summary: "Return true if there are two distinct indices i and j with nums[i] == nums[j] and |i - j| <= k.",
    intuition: ["Store each number's most recent index in a map.", "If seen within distance k, return true immediately."],
    whyItWorks: "Checking against the latest occurrence always gives the smallest possible distance.",
    mistake: "Comparing against the first occurrence instead of updating to the latest index.",
    edgeCases: ["k = 0 → always false", "Duplicates further than k apart"],
    followUpQ: "How to cap space at O(k)?", followUpA: "Maintain a sliding-window HashSet of size at most k.",
    javaCode: `class Solution {
    public boolean containsNearbyDuplicate(int[] nums, int k) {
        Map<Integer, Integer> last = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            if (last.containsKey(nums[i]) && i - last.get(nums[i]) <= k) return true;
            last.put(nums[i], i);
        }
        return false;
    }
}`,
    pythonCode: `class Solution:
    def containsNearbyDuplicate(self, nums: list[int], k: int) -> bool:
        last: dict[int, int] = {}
        for i, x in enumerate(nums):
            if x in last and i - last[x] <= k:
                return True
            last[x] = i
        return False`,
    sampleInput: { nums: [1, 2, 3, 1], k: 3 }, sampleLabel: "nums=[1,2,3,1], k=3", expectedOutput: true,
  }),
  buildProblem({
    id: 128, slug: "longest-consecutive-sequence", title: "Longest Consecutive Sequence", difficulty: "Medium",
    category: "hashmap", pattern: "HashSet Sequence Starts", visualizer: "hashmap",
    time: "O(n)", space: "O(n)",
    summary: "Find the length of the longest consecutive elements sequence in an unsorted array in O(n) time.",
    intuition: ["Put all numbers in a HashSet.", "Only start counting from num if (num - 1) is NOT in the set.", "Walk num + 1, num + 2, ... and track max streak."],
    whyItWorks: "Starting only at sequence roots ensures every element is visited at most twice total.",
    mistake: "Counting forward from every element causes O(n²) worst case.",
    edgeCases: ["Empty array → 0", "Duplicates inside nums"],
    followUpQ: "Why is sorting not allowed?", followUpA: "Sorting takes O(n log n); HashSet root filtering achieves O(n).",
    javaCode: `class Solution {
    public int longestConsecutive(int[] nums) {
        Set<Integer> set = new HashSet<>();
        for (int x : nums) set.add(x);
        int best = 0;
        for (int x : set) {
            if (!set.contains(x - 1)) {
                int len = 1;
                while (set.contains(x + len)) len++;
                best = Math.max(best, len);
            }
        }
        return best;
    }
}`,
    pythonCode: `class Solution:
    def longestConsecutive(self, nums: list[int]) -> int:
        s = set(nums)
        best = 0
        for x in s:
            if x - 1 not in s:
                length = 1
                while x + length in s:
                    length += 1
                best = max(best, length)
        return best`,
    sampleInput: { nums: [100, 4, 200, 1, 3, 2] }, sampleLabel: "[100,4,200,1,3,2]", expectedOutput: 4,
  }),

  // Intervals (4: 228, 56, 57, 452)
  buildProblem({
    id: 228, slug: "summary-ranges", title: "Summary Ranges", difficulty: "Easy",
    category: "intervals", pattern: "Single-Pass Range Grouping", visualizer: "array",
    time: "O(n)", space: "O(1) extra",
    summary: "Summarize a sorted unique integer array into the smallest list of consecutive range strings.",
    intuition: ["Mark start of current range.", "Extend while next number equals current + 1.", "Emit 'a' if single or 'a->b' if multi-element."],
    whyItWorks: "One linear sweep groups every maximal contiguous run.",
    mistake: "Checking nums[i] - nums[i-1] == 1 can overflow; prefer nums[i] == nums[i-1] + 1.",
    edgeCases: ["Empty array → []", "Single element → ['x']"],
    followUpQ: "What if duplicates exist?", followUpA: "Deduplicate or skip equal consecutive values.",
    javaCode: `class Solution {
    public List<String> summaryRanges(int[] nums) {
        List<String> res = new ArrayList<>();
        for (int i = 0; i < nums.length; i++) {
            int start = nums[i];
            while (i + 1 < nums.length && nums[i + 1] == nums[i] + 1) i++;
            res.add(start == nums[i] ? String.valueOf(start) : start + "->" + nums[i]);
        }
        return res;
    }
}`,
    pythonCode: `class Solution:
    def summaryRanges(self, nums: list[int]) -> list[str]:
        res: list[str] = []
        i = 0
        while i < len(nums):
            start = nums[i]
            while i + 1 < len(nums) and nums[i + 1] == nums[i] + 1:
                i += 1
            res.append(str(start) if start == nums[i] else f"{start}->{nums[i]}")
            i += 1
        return res`,
    sampleInput: { nums: [0, 1, 2, 4, 5, 7] }, sampleLabel: "[0,1,2,4,5,7]", expectedOutput: ["0->2", "4->5", "7"],
  }),
  buildProblem({
    id: 56, slug: "merge-intervals", title: "Merge Intervals", difficulty: "Medium",
    category: "intervals", pattern: "Sort by Start + Merge", visualizer: "array",
    time: "O(n log n)", space: "O(n)",
    summary: "Merge all overlapping intervals and return an array of non-overlapping intervals covering the input.",
    intuition: ["Sort intervals by start time.", "If current overlaps the last merged interval, extend its end.", "Otherwise append it as a new interval."],
    whyItWorks: "Sorting guarantees any overlapping interval must be adjacent to the latest merged interval.",
    mistake: "Forgetting to take Math.max(lastEnd, curEnd) when one interval is completely inside another.",
    edgeCases: ["Touching endpoints [1,4],[4,5] merge to [1,5]", "Nested interval [1,10],[2,3]"],
    followUpQ: "How to handle streaming intervals online?", followUpA: "Maintain a balanced BST (TreeMap) keyed by start time.",
    javaCode: `class Solution {
    public int[][] merge(int[][] intervals) {
        Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
        List<int[]> res = new ArrayList<>();
        for (int[] iv : intervals) {
            if (res.isEmpty() || res.get(res.size() - 1)[1] < iv[0]) res.add(iv);
            else res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], iv[1]);
        }
        return res.toArray(new int[0][]);
    }
}`,
    pythonCode: `class Solution:
    def merge(self, intervals: list[list[int]]) -> list[list[int]]:
        intervals.sort(key=lambda x: x[0])
        res: list[list[int]] = []
        for s, e in intervals:
            if not res or res[-1][1] < s:
                res.append([s, e])
            else:
                res[-1][1] = max(res[-1][1], e)
        return res`,
    sampleInput: { intervals: [[1, 3], [2, 6], [8, 10], [15, 18]] }, sampleLabel: "[[1,3],[2,6],[8,10],[15,18]]", expectedOutput: [[1, 6], [8, 10], [15, 18]],
  }),
  buildProblem({
    id: 57, slug: "insert-interval", title: "Insert Interval", difficulty: "Medium",
    category: "intervals", pattern: "Three-Phase Linear Scan", visualizer: "array",
    time: "O(n)", space: "O(n)",
    summary: "Insert a new interval into a sorted non-overlapping list of intervals and merge if necessary.",
    intuition: ["Add all intervals strictly before newInterval.", "Merge all overlapping intervals into newInterval.", "Append remaining intervals strictly after."],
    whyItWorks: "Because input is already sorted and disjoint, three clean phases avoid re-sorting.",
    mistake: "Missing the equality check when endpoints touch.",
    edgeCases: ["Empty list", "Insert at very beginning or end"],
    followUpQ: "Can we locate the overlap with binary search?", followUpA: "Yes for lookup, though output assembly still takes O(n).",
    javaCode: `class Solution {
    public int[][] insert(int[][] intervals, int[] newInterval) {
        List<int[]> res = new ArrayList<>();
        int i = 0, n = intervals.length;
        while (i < n && intervals[i][1] < newInterval[0]) res.add(intervals[i++]);
        while (i < n && intervals[i][0] <= newInterval[1]) {
            newInterval[0] = Math.min(newInterval[0], intervals[i][0]);
            newInterval[1] = Math.max(newInterval[1], intervals[i][1]);
            i++;
        }
        res.add(newInterval);
        while (i < n) res.add(intervals[i++]);
        return res.toArray(new int[0][]);
    }
}`,
    pythonCode: `class Solution:
    def insert(self, intervals: list[list[int]], newInterval: list[int]) -> list[list[int]]:
        res: list[list[int]] = []
        i, n = 0, len(intervals)
        while i < n and intervals[i][1] < newInterval[0]:
            res.append(intervals[i]); i += 1
        while i < n and intervals[i][0] <= newInterval[1]:
            newInterval[0] = min(newInterval[0], intervals[i][0])
            newInterval[1] = max(newInterval[1], intervals[i][1])
            i += 1
        res.append(newInterval)
        res.extend(intervals[i:])
        return res`,
    sampleInput: { intervals: [[1, 3], [6, 9]], newInterval: [2, 5] }, sampleLabel: "[[1,3],[6,9]] + [2,5]", expectedOutput: [[1, 5], [6, 9]],
  }),
  buildProblem({
    id: 452, slug: "minimum-number-of-arrows-to-burst-balloons", title: "Minimum Number of Arrows to Burst Balloons",
    difficulty: "Medium", category: "intervals", pattern: "Greedy Sort by End", visualizer: "array",
    time: "O(n log n)", space: "O(1) extra",
    summary: "Find the minimum number of vertical arrows needed to burst all horizontal balloon intervals.",
    intuition: ["Sort balloons by end coordinate.", "Shoot at the first balloon's end — hits every balloon starting at or before it.", "Shoot a new arrow whenever the next balloon starts after the last arrow."],
    whyItWorks: "Always shooting at the earliest end maximizes overlap with future balloons.",
    mistake: "Using (a[1] - b[1]) comparator overflows for large negative/positive ints; use Integer.compare.",
    edgeCases: ["Extreme coordinates near INT_MIN/INT_MAX", "Touching endpoints count as burst"],
    followUpQ: "How does this relate to Non-overlapping Intervals?", followUpA: "Same greedy end-sorting principle (LeetCode 435).",
    javaCode: `class Solution {
    public int findMinArrowShots(int[][] points) {
        Arrays.sort(points, (a, b) -> Integer.compare(a[1], b[1]));
        int arrows = 1, end = points[0][1];
        for (int i = 1; i < points.length; i++) {
            if (points[i][0] > end) {
                arrows++;
                end = points[i][1];
            }
        }
        return arrows;
    }
}`,
    pythonCode: `class Solution:
    def findMinArrowShots(self, points: list[list[int]]) -> int:
        points.sort(key=lambda p: p[1])
        arrows, end = 1, points[0][1]
        for s, e in points[1:]:
            if s > end:
                arrows += 1
                end = e
        return arrows`,
    sampleInput: { points: [[10, 16], [2, 8], [1, 6], [7, 12]] }, sampleLabel: "[[10,16],[2,8],[1,6],[7,12]]", expectedOutput: 2,
  }),

  // Stack (rest: 71, 155, 150, 224) — #20 handcrafted
  buildProblem({
    id: 71, slug: "simplify-path", title: "Simplify Path", difficulty: "Medium",
    category: "stack", pattern: "Directory Stack", visualizer: "stack",
    time: "O(n)", space: "O(n)",
    summary: "Convert a Unix absolute file path into its simplified canonical path.",
    intuition: ["Split path on '/'.", "Skip empty tokens and '.', pop on '..', push directory names."],
    whyItWorks: "Stack naturally mirrors entering and leaving nested directories.",
    mistake: "Popping from an empty stack on '/..'.",
    edgeCases: ["'/../' → '/'", "'/home//foo/' → '/home/foo'"],
    followUpQ: "What if '...' is a valid directory name?", followUpA: "Only treat exact '.' and '..' specially; '...' is pushed normally.",
    javaCode: `class Solution {
    public String simplifyPath(String path) {
        Deque<String> stack = new ArrayDeque<>();
        for (String part : path.split("/")) {
            if (part.isEmpty() || part.equals(".")) continue;
            if (part.equals("..")) {
                if (!stack.isEmpty()) stack.pop();
            } else {
                stack.push(part);
            }
        }
        if (stack.isEmpty()) return "/";
        StringBuilder sb = new StringBuilder();
        while (!stack.isEmpty()) sb.append('/').append(stack.removeLast());
        return sb.toString();
    }
}`,
    pythonCode: `class Solution:
    def simplifyPath(self, path: str) -> str:
        stack: list[str] = []
        for part in path.split("/"):
            if part == "" or part == ".":
                continue
            elif part == "..":
                if stack:
                    stack.pop()
            else:
                stack.append(part)
        return "/" + "/".join(stack)`,
    sampleInput: { path: "/home//foo/../bar" }, sampleLabel: '"/home//foo/../bar"', expectedOutput: "/home/bar",
  }),
  buildProblem({
    id: 155, slug: "min-stack", title: "Min Stack", difficulty: "Medium",
    category: "stack", pattern: "Auxiliary Min Stack", visualizer: "stack",
    time: "O(1) all ops", space: "O(n)",
    summary: "Design a stack supporting push, pop, top, and retrieving the minimum element all in O(1) time.",
    intuition: ["Keep a parallel minStack storing the minimum at each depth.", "Pop both stacks together so minStack.peek() always matches current minimum."],
    whyItWorks: "Each stack height snapshots the exact minimum of all elements below or at that level.",
    mistake: "Using strict < instead of <= when pushing to minStack drops duplicate minimums on pop.",
    edgeCases: ["Duplicate minimum values", "Negative numbers"],
    followUpQ: "Can we store only one stack?", followUpA: "Yes, push pairs (val, currentMin) into a single stack.",
    javaCode: `class MinStack {
    private final Deque<Integer> st = new ArrayDeque<>();
    private final Deque<Integer> minSt = new ArrayDeque<>();
    public void push(int val) {
        st.push(val);
        minSt.push(minSt.isEmpty() ? val : Math.min(val, minSt.peek()));
    }
    public void pop() { st.pop(); minSt.pop(); }
    public int top() { return st.peek(); }
    public int getMin() { return minSt.peek(); }
}`,
    pythonCode: `class MinStack:
    def __init__(self) -> None:
        self.st: list[int] = []
        self.min_st: list[int] = []

    def push(self, val: int) -> None:
        self.st.append(val)
        cur_min = val if not self.min_st else min(val, self.min_st[-1])
        self.min_st.append(cur_min)

    def pop(self) -> None:
        self.st.pop()
        self.min_st.pop()

    def top(self) -> int:
        return self.st[-1]

    def getMin(self) -> int:
        return self.min_st[-1]`,
    sampleInput: { pushes: [-2, 0, -3] }, sampleLabel: "push -2, 0, -3 → getMin()", expectedOutput: -3,
  }),
  buildProblem({
    id: 150, slug: "evaluate-reverse-polish-notation", title: "Evaluate Reverse Polish Notation",
    difficulty: "Medium", category: "stack", pattern: "Operand Stack", visualizer: "stack",
    time: "O(n)", space: "O(n)",
    summary: "Evaluate an arithmetic expression given in Reverse Polish Notation (postfix).",
    intuition: ["Push numbers onto a stack.", "On an operator, pop b then a, compute a op b, and push the result."],
    whyItWorks: "Postfix notation eliminates operator precedence and parentheses — operands always precede their operator.",
    mistake: "Reversing operand order on subtraction/division (b - a instead of a - b).",
    edgeCases: ["Division truncates toward zero (Python int(a / b) instead of //)"],
    followUpQ: "Why use int(a / b) in Python instead of a // b?", followUpA: "Python's // floors negative numbers (-3 // 2 == -2), whereas truncation toward zero gives -1.",
    javaCode: `class Solution {
    public int evalRPN(String[] tokens) {
        Deque<Integer> st = new ArrayDeque<>();
        for (String t : tokens) {
            if ("+-*/".contains(t)) {
                int b = st.pop(), a = st.pop();
                switch (t) {
                    case "+" -> st.push(a + b);
                    case "-" -> st.push(a - b);
                    case "*" -> st.push(a * b);
                    case "/" -> st.push(a / b);
                }
            } else {
                st.push(Integer.parseInt(t));
            }
        }
        return st.pop();
    }
}`,
    pythonCode: `class Solution:
    def evalRPN(self, tokens: list[str]) -> int:
        st: list[int] = []
        for t in tokens:
            if t in "+-*/":
                b, a = st.pop(), st.pop()
                if t == "+": st.append(a + b)
                elif t == "-": st.append(a - b)
                elif t == "*": st.append(a * b)
                else: st.append(int(a / b))
            else:
                st.append(int(t))
        return st[-1]`,
    sampleInput: { tokens: ["2", "1", "+", "3", "*"] }, sampleLabel: '["2","1","+","3","*"]', expectedOutput: 9,
  }),
  buildProblem({
    id: 224, slug: "basic-calculator", title: "Basic Calculator", difficulty: "Hard",
    category: "stack", pattern: "Sign & Result Context Stack", visualizer: "stack",
    time: "O(n)", space: "O(n)",
    summary: "Evaluate a basic arithmetic expression string with +, -, (, ), spaces, and non-negative integers.",
    intuition: ["Track running result and current sign (+1 / -1).", "On '(', push result and sign onto stack and reset.", "On ')', finish number, multiply by popped sign, add popped result."],
    whyItWorks: "Stack saves outer expression context so nested parentheses evaluate independently.",
    mistake: "Forgetting to flush the last number at the end of the string.",
    edgeCases: ["Unary minus like '-(2+3)'", "Spaces everywhere"],
    followUpQ: "How to add * and / without parentheses?", followUpA: "Track lastTerm separately so multiplication/division modify lastTerm directly (LeetCode 227).",
    javaCode: `class Solution {
    public int calculate(String s) {
        Deque<Integer> st = new ArrayDeque<>();
        int res = 0, num = 0, sign = 1;
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (Character.isDigit(c)) num = num * 10 + (c - '0');
            else if (c == '+') { res += sign * num; num = 0; sign = 1; }
            else if (c == '-') { res += sign * num; num = 0; sign = -1; }
            else if (c == '(') {
                st.push(res); st.push(sign);
                res = 0; sign = 1;
            } else if (c == ')') {
                res += sign * num; num = 0;
                res = res * st.pop() + st.pop();
            }
        }
        return res + sign * num;
    }
}`,
    pythonCode: `class Solution:
    def calculate(self, s: str) -> int:
        st: list[int] = []
        res = num = 0
        sign = 1
        for c in s:
            if c.isdigit():
                num = num * 10 + int(c)
            elif c in "+-":
                res += sign * num
                num = 0
                sign = 1 if c == "+" else -1
            elif c == "(":
                st.append(res)
                st.append(sign)
                res, sign = 0, 1
            elif c == ")":
                res += sign * num
                num = 0
                res = res * st.pop() + st.pop()
        return res + sign * num`,
    sampleInput: { s: "(1+(4+5+2)-3)+(6+8)" }, sampleLabel: '"(1+(4+5+2)-3)+(6+8)"', expectedOutput: 23,
  }),
];
