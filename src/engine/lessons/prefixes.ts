import type { Lesson, Point } from "./core";
import { Grid, prefix, type From } from "./table";

export const edit: Lesson = {
  source: `method~public int minDistance(String word1, String word2) {~def minDistance(self, word1, word2):
  size~int m=word1.length(), n=word2.length()~m, n = len(word1), len(word2)
  init~int[][] dp = new int[m+1][n+1]~dp = [[0]*(n+1) for _ in range(m+1)]
  *del~for (int i=0; i<=m; i++) {~for i in range(m+1):
    empty2~dp[i][0] = i~dp[i][0] = i
  *ins~for (int j=1; j<=n; j++) {~for j in range(1,n+1):
    empty1~dp[0][j] = j~dp[0][j] = j
  *row~for (int i=1; i<=m; i++) {~for i in range(1,m+1):
    *col~for (int j=1; j<=n; j++) {~for j in range(1,n+1):
      match~if (word1.charAt(i-1) == word2.charAt(j-1)) {~if word1[i-1] == word2[j-1]:
        same~dp[i][j] = dp[i-1][j-1]~dp[i][j] = dp[i-1][j-1]
        skip~continue~continue
      cost~dp[i][j] = 1+Math.min(dp[i-1][j], Math.min(dp[i][j-1], dp[i-1][j-1]))~dp[i][j] = 1+min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])
  end~return dp[m][n]~return dp[m][n]`,
  *run({ word1: a, word2: b }) {
    const m = a.length,
      n = b.length,
      d = new Grid("Edits from word1’s first i letters to word2’s first j letters.", prefix(a), prefix(b));
    yield d.loop("size", { m, n });
    yield d.init();
    for (let i = 0; i <= m; i++) {
      yield d.loop("del", { i }, "Column 0");
      yield* d.set("empty2", i, 0, i, "Delete " + i + " characters.");
    }
    for (let j = 1; j <= n; j++) {
      yield d.loop("ins", { j }, "Row 0");
      yield* d.set("empty1", 0, j, j, "Insert " + j + " characters.");
    }
    for (let i = 1; i <= m; i++) {
      yield d.loop("row", { i }, "Row " + i);
      for (let j = 1; j <= n; j++) {
        d.inputAt = [i - 1, j - 1];
        yield d.loop("col", { i, j });
        const same = a[i - 1] === b[j - 1];
        yield d.guard("match", same, a[i - 1] + " = " + b[j - 1], [i, j]);
        if (same) {
          yield* d.set("same", i, j, d.num(i - 1, j - 1), "Match for free. Copy the diagonal.", [
            [i - 1, j - 1, "match"],
          ]);
          yield d.event("skip", "test", "Skip all paid edits.");
          continue;
        }
        const points: Point[] = [
            [i - 1, j],
            [i, j - 1],
            [i - 1, j - 1],
          ],
          names = ["delete", "insert", "replace"];
        const costs = points.map(([r, c]) => d.num(r, c) + 1),
          v = Math.min(...costs);
        yield* d.set(
          "cost",
          i,
          j,
          v,
          "min(" + costs.map((cost, k) => names[k] + " " + cost).join(", ") + ") = " + v,
          points.map(([r, c], k) => [r, c, names[k], costs[k] === v]),
        );
      }
    }
    yield d.finish(d.num(m, n), undefined, [m, n]);
  },
};

export const interleave: Lesson = {
  source: `method~public boolean isInterleave(String s1, String s2, String s3) {~def isInterleave(self, s1, s2, s3):
  size~int m=s1.length(), n=s2.length()~m, n = len(s1), len(s2)
  length~if (m+n != s3.length()) {~if m+n != len(s3):
    reject~return false~return False
  init~boolean[][] dp = new boolean[m+1][n+1]~dp = [[False]*(n+1) for _ in range(m+1)]
  base~dp[0][0] = true~dp[0][0] = True
  *row~for (int i=0; i<=m; i++) {~for i in range(m+1):
    *col~for (int j=(i==0 ? 1 : 0); j<=n; j++) {~for j in range(1 if i==0 else 0,n+1):
      char~char ch = s3.charAt(i+j-1)~ch = s3[i+j-1]
      top~if (i>0 && dp[i-1][j] && s1.charAt(i-1)==ch) {~if i>0 and dp[i-1][j] and s1[i-1]==ch:
        take~dp[i][j] = true~dp[i][j] = True
        skip~continue~continue
      left~dp[i][j] = j>0 && dp[i][j-1] && s2.charAt(j-1)==ch~dp[i][j] = j>0 and dp[i][j-1] and s2[j-1]==ch
  end~return dp[m][n]~return dp[m][n]`,
  *run({ s1, s2, s3 }) {
    const m = s1.length,
      n = s2.length,
      d = new Grid(
        "Can prefixes of lengths i and j form the first i+j target letters?",
        prefix(s1),
        prefix(s2),
      );
    yield d.loop("size", { m, n });
    yield d.guard("length", m + n !== s3.length, m + " + " + n + " ≠ " + s3.length);
    if (m + n !== s3.length) {
      yield d.finish(false, "Lengths disagree.", undefined, "reject");
      return;
    }
    yield d.init();
    yield* d.set("base", 0, 0, true, "Two empty prefixes make the empty string.");
    for (let i = 0; i <= m; i++) {
      yield d.loop("row", { i }, "Row " + i);
      for (let j = i === 0 ? 1 : 0; j <= n; j++) {
        d.inputAt = [i - 1, j - 1];
        yield d.loop("col", { i, j });
        const ch = s3[i + j - 1];
        d.vars = { i, j, ch };
        yield d.event("char", "read", "Need s3[" + (i + j - 1) + "] = " + ch + ".", { target: [i, j] });
        const top = i > 0 && !!d.memory[i - 1][j] && s1[i - 1] === ch;
        const from: From[] = i ? [[i - 1, j, "top", top]] : [];
        yield d.guard(
          "top",
          top,
          !i
            ? "No upper prefix"
            : !d.memory[i - 1][j]
              ? "Upper prefix unreachable. Skip s1"
              : s1[i - 1] + " = " + ch,
          [i, j],
          from,
        );
        if (top) {
          yield* d.set("take", i, j, true, "Extend the upper prefix with " + ch + ".");
          yield d.event("skip", "test", "Top succeeded. Skip the left check.");
          continue;
        }
        const left = j > 0 && !!d.memory[i][j - 1] && s2[j - 1] === ch;
        yield* d.set(
          "left",
          i,
          j,
          left,
          !j
            ? "No left prefix → false"
            : !d.memory[i][j - 1]
              ? "Left unreachable. Skip s2 → false"
              : s2[j - 1] + " = " + ch + " → " + left,
          j ? [[i, j - 1, "left", left]] : [],
        );
      }
    }
    yield d.finish(!!d.memory[m][n], undefined, [m, n]);
  },
};

export const interval: Lesson = {
  source: `method~public String longestPalindrome(String s) {~def longestPalindrome(self, s):
  size~int n = s.length()~n = len(s)
  init~boolean[][] dp = new boolean[n][n]~dp = [[False]*n for _ in range(n)]
  start~int start=0, best=0~start, best = 0, 0
  *span~for (int length=1; length<=n; length++) {~for length in range(1,n+1):
    *row~for (int i=0; i+length<=n; i++) {~for i in range(n-length+1):
      endAt~int j = i+length-1~j = i+length-1
      pal~dp[i][j] = s.charAt(i)==s.charAt(j) && (length<=2 || dp[i+1][j-1])~dp[i][j] = s[i]==s[j] and (length<=2 or dp[i+1][j-1])
      longer~if (dp[i][j] && length>best) {~if dp[i][j] and length>best:
        index~start = i~start = i
        save~best = length~best = length
  end~return s.substring(start,start+best)~return s[start:start+best]`,
  *run({ s }) {
    const n = s.length,
      labels = Array.from(s, (c, i) => i + "·" + c),
      d = new Grid("dp[i][j] tests the inclusive substring from i through j.", labels, labels);
    yield d.loop("size", { n });
    yield d.init();
    let start = 0,
      best = 0;
    d.best = "";
    yield d.event("start", "init", "No saved substring yet.");
    for (let length = 1; length <= n; length++) {
      yield d.loop("span", { length, start, best }, "Length " + length);
      for (let i = 0; i + length <= n; i++) {
        yield d.loop("row", { i, length, start, best });
        const j = i + length - 1;
        d.vars = { i, j, length, start, best };
        d.inputAt = [i, j];
        yield d.event("endAt", "write", "Right endpoint j = " + j + ".", { target: [i, j] });
        const match = s[i] === s[j],
          inner = match && length > 2,
          ok = match && (!inner || !!d.memory[i + 1][j - 1]);
        yield* d.set(
          "pal",
          i,
          j,
          ok,
          !match
            ? "Endpoints differ. Skip the interior."
            : !inner
              ? "Equal endpoints and length ≤ 2."
              : "Equal endpoints. Inner palindrome = " + ok + ".",
          inner ? [[i + 1, j - 1, "inner"]] : [],
        );
        yield d.guard(
          "longer",
          ok && length > best,
          ok ? length + " > " + best : "No palindrome",
          [i, j],
          [[i, j, "palindrome"]],
        );
        if (ok && length > best) {
          start = i;
          d.vars = { ...d.vars, start };
          yield d.event("index", "write", "Move best start to " + start + ".", { target: [i, j] });
          best = length;
          d.best = s.slice(start, start + best);
          d.vars = { ...d.vars, best };
          yield d.event("save", "output", "Keep " + JSON.stringify(d.best) + ".", { target: [i, j] });
        }
      }
    }
    yield d.finish(s.slice(start, start + best));
  },
};
