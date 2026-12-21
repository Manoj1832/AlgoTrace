import type { Lesson } from "./core";
import { Grid, axis, prefix } from "./table";

export const stairs: Lesson = {
  source: `method~public int climbStairs(int n) {~def climbStairs(self, n):
  init~int[] dp = new int[n+1]~dp = [0]*(n+1)
  zero~dp[0] = 1~dp[0] = 1
  check~if (n > 0) {~if n > 0:
    one~dp[1] = 1~dp[1] = 1
  *step~for (int i=2; i<=n; i++) {~for i in range(2,n+1):
    add~dp[i] = dp[i-1] + dp[i-2]~dp[i] = dp[i-1] + dp[i-2]
  end~return dp[n]~return dp[n]`,
  *run({ n }) {
    const d = new Grid("dp[i] counts the ways to reach stair i.", ["dp"], axis(n + 1));
    yield d.init();
    yield* d.set("zero", 0, 0, 1, "One way to stay at stair 0.");
    yield d.guard("check", n > 0, "There is a first stair");
    if (n > 0) yield* d.set("one", 0, 1, 1, "Only a single step reaches stair 1.");
    for (let i = 2; i <= n; i++) {
      yield d.loop("step", { i }, "Step " + i);
      const a = d.num(0, i - 1),
        b = d.num(0, i - 2);
      yield* d.set("add", 0, i, a + b, a + " + " + b + " = " + (a + b), [
        [0, i - 1, "one step"],
        [0, i - 2, "two steps"],
      ]);
    }
    yield d.finish(d.num(0, n), undefined, [0, n]);
  },
};

export const robber: Lesson = {
  source: `method~public int rob(int[] nums) {~def rob(self, nums):
  init~int prev2 = 0~prev2 = 0
  init1~int prev1 = 0~prev1 = 0
  *house~for (int i=0; i<nums.length; i++) {~for i in range(len(nums)):
    choose~int cur = Math.max(prev1, prev2+nums[i])~cur = max(prev1, prev2+nums[i])
    shift~prev2 = prev1~prev2 = prev1
    update~prev1 = cur~prev1 = cur
  end~return prev1~return prev1`,
  *run({ nums }) {
    const d = new Grid(
      "Take this house plus prev2, or keep prev1 and skip it.",
      ["best"],
      ["prev2", "prev1", "cur"],
    );
    yield* d.set("init", 0, 0, 0, "No houses two steps back.");
    yield* d.set("init1", 0, 1, 0, "No houses selected yet.");
    for (let i = 0; i < nums.length; i++) {
      d.inputAt = [0, i];
      yield d.loop("house", { i, x: nums[i] }, "House " + i);
      const a = d.num(0, 1),
        b = d.num(0, 0) + nums[i],
        cur = Math.max(a, b);
      yield* d.set(
        "choose",
        0,
        2,
        cur,
        "max(skip " + a + ", take " + d.num(0, 0) + " + " + nums[i] + ") = " + cur,
        [
          [0, 1, "skip", a >= b],
          [0, 0, "take", b >= a],
        ],
      );
      yield* d.set("shift", 0, 0, a, "Previous best becomes prev2.", [[0, 1, "prev1"]]);
      yield* d.set("update", 0, 1, cur, "Save the new best " + cur + ".", [[0, 2, "cur"]], true);
    }
    yield d.finish(d.num(0, 1), undefined, [0, 1]);
  },
};

export const wordBreak: Lesson = {
  source: `method~public boolean wordBreak(String s, List<String> wordDict) {~def wordBreak(self, s, wordDict):
  dict~Set<String> words = new HashSet<>(wordDict)~words = set(wordDict)
  init~boolean[] dp = new boolean[s.length()+1]~dp = [False]*(len(s)+1)
  base~dp[0] = true~dp[0] = True
  *endAt~for (int i=1; i<=s.length(); i++) {~for i in range(1,len(s)+1):
    reset~dp[i] = false~dp[i] = False
    *split~for (int j=0; j<i; j++) {~for j in range(i):
      reachable~if (dp[j]) {~if dp[j]:
        word~String word = s.substring(j,i)~word = s[j:i]
        has~if (words.contains(word)) {~if word in words:
          yes~dp[i] = true~dp[i] = True
          stop~break~break
  end~return dp[s.length()]~return dp[len(s)]`,
  *run({ s, wordDict }) {
    const d = new Grid(
      "dp[i] says whether the first i characters can be split into words.",
      ["dp"],
      prefix(s),
    );
    const words = new Set(wordDict);
    yield d.event("dict", "init", "Prepare " + words.size + " distinct dictionary words.");
    yield d.init();
    yield* d.set("base", 0, 0, true, "The empty prefix needs no words.");
    for (let i = 1; i <= s.length; i++) {
      d.inputAt = [0, i - 1];
      yield d.loop("endAt", { i }, "Prefix " + i);
      yield* d.set("reset", 0, i, false, "No split has worked yet.");
      for (let j = 0; j < i; j++) {
        yield d.loop("split", { i, j });
        const reachable = d.memory[0][j] === true;
        yield d.guard("reachable", reachable, "Can split prefix " + j + "?", [0, i], [[0, j, "prefix"]]);
        if (!reachable) continue;
        const word = s.slice(j, i);
        d.vars = { i, j, word };
        yield d.event("word", "read", "Read s[" + j + ", " + i + ") = " + JSON.stringify(word) + ".", {
          target: [0, i],
        });
        yield d.guard("has", words.has(word), JSON.stringify(word) + " in dictionary", [0, i]);
        if (words.has(word)) {
          yield* d.set(
            "yes",
            0,
            i,
            true,
            "Reachable prefix + " + JSON.stringify(word) + " covers " + i + " characters.",
            [[0, j, "prefix"]],
          );
          yield d.event("stop", "test", "This prefix is reachable. Skip later splits.");
          break;
        }
      }
    }
    yield d.finish(!!d.memory[0][s.length], undefined, [0, s.length]);
  },
};

export const coins: Lesson = {
  source: `method~public int coinChange(int[] coins, int amount) {~def coinChange(self, coins, amount):
  init~int[] dp = new int[amount+1]~dp = [0]*(amount+1)
  base~dp[0] = 0~dp[0] = 0
  *next~for (int a=1; a<=amount; a++) {~for a in range(1,amount+1):
    inf~dp[a] = amount+1~dp[a] = amount+1
    *coin~for (int coin : coins) {~for coin in coins:
      fits~if (coin <= a) {~if coin <= a:
        update~dp[a] = Math.min(dp[a], 1+dp[a-coin])~dp[a] = min(dp[a], 1+dp[a-coin])
  end~return dp[amount] > amount ? -1 : dp[amount]~return -1 if dp[amount] > amount else dp[amount]`,
  *run({ amount, coins }) {
    const d = new Grid(
      "dp[a] is the fewest coins for amount a. " + (amount + 1) + " means unreachable.",
      ["dp"],
      axis(amount + 1),
    );
    yield d.init();
    yield* d.set("base", 0, 0, 0, "Zero coins make 0.");
    for (let a = 1; a <= amount; a++) {
      yield d.loop("next", { a }, "Amount " + a);
      yield* d.set("inf", 0, a, amount + 1, "Start with unreachable sentinel " + (amount + 1) + ".");
      for (const coin of coins) {
        yield d.loop("coin", { a, coin });
        yield d.guard("fits", coin <= a, coin + " ≤ " + a, [0, a]);
        if (coin <= a) {
          const old = d.num(0, a),
            v = d.num(0, a - coin) + 1;
          yield* d.set(
            "update",
            0,
            a,
            Math.min(old, v),
            "min(" + old + ", 1 + " + (v - 1) + ") = " + Math.min(old, v),
            [
              [0, a, "keep", old <= v],
              [0, a - coin, "use " + coin, v <= old],
            ],
          );
        }
      }
    }
    const v = d.num(0, amount);
    yield d.finish(
      v > amount ? -1 : v,
      v > amount ? "The sentinel is still present. Return −1." : undefined,
      [0, amount],
    );
  },
};

export const lis: Lesson = {
  source: `method~public int lengthOfLIS(int[] nums) {~def lengthOfLIS(self, nums):
  init~int[] dp = new int[nums.length]~dp = [0]*len(nums)
  start~int best = 0~best = 0
  *index~for (int i=0; i<nums.length; i++) {~for i in range(len(nums)):
    base~dp[i] = 1~dp[i] = 1
    *prior~for (int j=0; j<i; j++) {~for j in range(i):
      less~if (nums[j] < nums[i]) {~if nums[j] < nums[i]:
        extend~dp[i] = Math.max(dp[i], dp[j]+1)~dp[i] = max(dp[i], dp[j]+1)
    update~best = Math.max(best, dp[i])~best = max(best, dp[i])
  end~return best~return best`,
  *run({ nums }) {
    const d = new Grid(
      "dp[i] is the longest increasing subsequence ending at i.",
      ["dp"],
      nums.map((x, i) => i + "·" + x),
    );
    yield d.init();
    d.best = 0;
    yield d.event("start", "write", "Start with length 0.");
    for (let i = 0; i < nums.length; i++) {
      d.inputAt = [0, i];
      yield d.loop("index", { i }, "Index " + i);
      yield* d.set("base", 0, i, 1, "The element alone has length 1.");
      for (let j = 0; j < i; j++) {
        yield d.loop("prior", { i, j });
        yield d.guard("less", nums[j] < nums[i], nums[j] + " < " + nums[i], [0, i]);
        if (nums[j] < nums[i]) {
          const a = d.num(0, i),
            b = d.num(0, j) + 1;
          yield* d.set(
            "extend",
            0,
            i,
            Math.max(a, b),
            "max(" + a + ", " + (b - 1) + " + 1) = " + Math.max(a, b),
            [
              [0, i, "keep", a >= b],
              [0, j, "extend", b >= a],
            ],
          );
        }
      }
      const prev = Number(d.best);
      d.best = Math.max(prev, d.num(0, i));
      d.vars = { i, best: d.best };
      yield d.event("update", "output", "best = max(" + prev + ", " + d.num(0, i) + ") = " + d.best + ".", {
        target: [0, i],
      });
    }
    yield d.finish(d.best);
  },
};
