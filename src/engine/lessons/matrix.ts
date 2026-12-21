import type { Lesson, Point } from "./core";
import { Grid, axis, type From } from "./table";

export const minPath: Lesson = {
  source: `method~public int minPathSum(int[][] grid) {~def minPathSum(self, grid):
  size~int m=grid.length, n=grid[0].length~m, n = len(grid), len(grid[0])
  init~int[][] dp = new int[m][n]~dp = [[0]*n for _ in range(m)]
  base~dp[0][0] = grid[0][0]~dp[0][0] = grid[0][0]
  *firstCol~for (int r=1; r<m; r++) {~for r in range(1,m):
    vertical~dp[r][0] = grid[r][0]+dp[r-1][0]~dp[r][0] = grid[r][0]+dp[r-1][0]
  *firstRow~for (int c=1; c<n; c++) {~for c in range(1,n):
    horizontal~dp[0][c] = grid[0][c]+dp[0][c-1]~dp[0][c] = grid[0][c]+dp[0][c-1]
  *row~for (int r=1; r<m; r++) {~for r in range(1,m):
    *col~for (int c=1; c<n; c++) {~for c in range(1,n):
      relax~dp[r][c] = grid[r][c]+Math.min(dp[r-1][c], dp[r][c-1])~dp[r][c] = grid[r][c]+min(dp[r-1][c], dp[r][c-1])
  end~return dp[m-1][n-1]~return dp[m-1][n-1]`,
  *run({ grid }) {
    const m = grid.length,
      n = grid[0].length,
      d = new Grid("Minimum cost to reach (r, c), including its own cost.", axis(m), axis(n));
    yield d.loop("size", { m, n });
    yield d.init();
    d.inputAt = [0, 0];
    d.layer = "Start";
    yield* d.set("base", 0, 0, grid[0][0], "Start with cost " + grid[0][0] + ".");
    for (let r = 1; r < m; r++) {
      d.inputAt = [r, 0];
      yield d.loop("firstCol", { r }, "First column");
      const a = d.num(r - 1, 0),
        x = grid[r][0];
      yield* d.set("vertical", r, 0, x + a, x + " + " + a + " = " + (x + a), [[r - 1, 0, "above"]]);
    }
    for (let c = 1; c < n; c++) {
      d.inputAt = [0, c];
      yield d.loop("firstRow", { c }, "First row");
      const a = d.num(0, c - 1),
        x = grid[0][c];
      yield* d.set("horizontal", 0, c, x + a, x + " + " + a + " = " + (x + a), [[0, c - 1, "left"]]);
    }
    for (let r = 1; r < m; r++) {
      yield d.loop("row", { r }, "Row " + r);
      for (let c = 1; c < n; c++) {
        d.inputAt = [r, c];
        yield d.loop("col", { r, c });
        const a = d.num(r - 1, c),
          b = d.num(r, c - 1),
          x = grid[r][c],
          v = x + Math.min(a, b);
        yield* d.set("relax", r, c, v, x + " + min(" + a + ", " + b + ") = " + v, [
          [r - 1, c, "above", a <= b],
          [r, c - 1, "left", b <= a],
        ]);
      }
    }
    yield d.finish(d.num(m - 1, n - 1), undefined, [m - 1, n - 1]);
  },
};

export const uniquePaths: Lesson = {
  source: `method~public int uniquePathsWithObstacles(int[][] grid) {~def uniquePathsWithObstacles(self, grid):
  size~int m=grid.length, n=grid[0].length~m, n = len(grid), len(grid[0])
  start~if (grid[0][0] == 1) {~if grid[0][0] == 1:
    none~return 0~return 0
  init~int[][] dp = new int[m][n]~dp = [[0]*n for _ in range(m)]
  base~dp[0][0] = 1~dp[0][0] = 1
  *row~for (int r=0; r<m; r++) {~for r in range(m):
    *col~for (int c=(r==0 ? 1 : 0); c<n; c++) {~for c in range(1 if r==0 else 0,n):
      blocked~if (grid[r][c] == 1) {~if grid[r][c] == 1:
        clear~dp[r][c] = 0~dp[r][c] = 0
        skip~continue~continue
      sum~dp[r][c] = (r>0 ? dp[r-1][c] : 0) + (c>0 ? dp[r][c-1] : 0)~dp[r][c] = (dp[r-1][c] if r else 0) + (dp[r][c-1] if c else 0)
  end~return dp[m-1][n-1]~return dp[m-1][n-1]`,
  *run({ grid }) {
    const m = grid.length,
      n = grid[0].length,
      d = new Grid("Number of paths to each open cell. A wall contributes 0.", axis(m), axis(n));
    yield d.loop("size", { m, n });
    d.inputAt = [0, 0];
    yield d.guard("start", !!grid[0][0], "Start blocked");
    if (grid[0][0]) {
      yield d.finish(0, "Start is blocked. No table writes.", undefined, "none");
      return;
    }
    yield d.init();
    yield* d.set("base", 0, 0, 1, "One way to start.");
    for (let r = 0; r < m; r++) {
      yield d.loop("row", { r }, "Row " + r);
      for (let c = r === 0 ? 1 : 0; c < n; c++) {
        d.inputAt = [r, c];
        yield d.loop("col", { r, c });
        yield d.guard("blocked", !!grid[r][c], "Wall at this cell", [r, c]);
        if (grid[r][c]) {
          yield* d.set("clear", r, c, 0, "Blocked cell. Write 0.");
          yield d.event("skip", "test", "Skip both incoming paths.");
          continue;
        }
        const from: From[] = [];
        if (r) from.push([r - 1, c, "above"]);
        if (c) from.push([r, c - 1, "left"]);
        const values = from.map(([i, j]) => d.num(i, j)),
          sum = values.reduce((a, b) => a + b, 0);
        yield* d.set("sum", r, c, sum, values.join(" + ") + " = " + sum, from);
      }
    }
    yield d.finish(d.num(m - 1, n - 1), undefined, [m - 1, n - 1]);
  },
};

export const triangle: Lesson = {
  source: `method~public int minimumTotal(List<List<Integer>> triangle) {~def minimumTotal(self, triangle):
  size~int n = triangle.size()~n = len(triangle)
  init~int[] dp = new int[n]~dp = [0]*n
  *baseCol~for (int c=0; c<n; c++) {~for c in range(n):
    base~dp[c] = triangle.get(n-1).get(c)~dp[c] = triangle[n-1][c]
  *row~for (int r=n-2; r>=0; r--) {~for r in range(n-2,-1,-1):
    *col~for (int c=0; c<=r; c++) {~for c in range(r+1):
      fold~dp[c] = triangle.get(r).get(c)+Math.min(dp[c], dp[c+1])~dp[c] = triangle[r][c]+min(dp[c], dp[c+1])
  end~return dp[0]~return dp[0]`,
  *run({ triangle }) {
    const n = triangle.length,
      d = new Grid("One rolling row. Read both children before replacing the left slot.", ["dp"], axis(n));
    yield d.loop("size", { n });
    yield d.init();
    for (let c = 0; c < n; c++) {
      d.inputAt = [n - 1, c];
      yield d.loop("baseCol", { c }, "Bottom row");
      yield* d.set("base", 0, c, triangle[n - 1][c], "Copy bottom value " + triangle[n - 1][c] + ".");
    }
    for (let r = n - 2; r >= 0; r--) {
      yield d.loop("row", { r }, "Row " + r);
      for (let c = 0; c <= r; c++) {
        d.inputAt = [r, c];
        yield d.loop("col", { r, c });
        const a = d.num(0, c),
          b = d.num(0, c + 1),
          x = triangle[r][c],
          v = x + Math.min(a, b);
        yield* d.set("fold", 0, c, v, x + " + min(" + a + ", " + b + ") = " + v, [
          [0, c, "lower left", a <= b],
          [0, c + 1, "lower right", b <= a],
        ]);
      }
    }
    yield d.finish(d.num(0, 0), undefined, [0, 0]);
  },
};

export const square: Lesson = {
  source: `method~public int maximalSquare(char[][] matrix) {~def maximalSquare(self, matrix):
  size~int m=matrix.length, n=matrix[0].length~m, n = len(matrix), len(matrix[0])
  init~int[][] dp = new int[m+1][n+1]~dp = [[0]*(n+1) for _ in range(m+1)]
  start~int best = 0~best = 0
  *row~for (int r=1; r<=m; r++) {~for r in range(1,m+1):
    *col~for (int c=1; c<=n; c++) {~for c in range(1,n+1):
      zero~if (matrix[r-1][c-1] == '0') {~if matrix[r-1][c-1] == "0":
        clear~dp[r][c] = 0~dp[r][c] = 0
        skip~continue~continue
      side~dp[r][c] = 1+Math.min(dp[r-1][c], Math.min(dp[r][c-1], dp[r-1][c-1]))~dp[r][c] = 1+min(dp[r-1][c], dp[r][c-1], dp[r-1][c-1])
      update~best = Math.max(best, dp[r][c])~best = max(best, dp[r][c])
  end~return best*best~return best*best`,
  *run({ matrix }) {
    const m = matrix.length,
      n = matrix[0].length,
      d = new Grid("dp[r][c] is the square side ending at input (r−1, c−1).", axis(m + 1), axis(n + 1));
    yield d.loop("size", { m, n });
    d.memory = d.memory.map((row, r) => row.map((_, c) => (r === 0 || c === 0 ? 0 : null)));
    yield d.init("Allocate zero padding along the top and left.");
    d.best = 0;
    yield d.event("start", "write", "Largest side so far is 0.");
    for (let r = 1; r <= m; r++) {
      yield d.loop("row", { r }, "Row " + r);
      for (let c = 1; c <= n; c++) {
        d.inputAt = [r - 1, c - 1];
        yield d.loop("col", { r, c });
        const zero = String(matrix[r - 1][c - 1]) === "0";
        yield d.guard("zero", zero, "Input is zero", [r, c]);
        if (zero) {
          yield* d.set("clear", r, c, 0, "A square cannot end at zero.");
          yield d.event("skip", "test", "No square to compare.");
          continue;
        }
        const points: Point[] = [
            [r - 1, c],
            [r, c - 1],
            [r - 1, c - 1],
          ],
          values = points.map(([i, j]) => d.num(i, j)),
          v = 1 + Math.min(...values);
        yield* d.set(
          "side",
          r,
          c,
          v,
          "1 + min(" + values.join(", ") + ") = " + v,
          points.map(([i, j], k) => [i, j, ["top", "left", "diagonal"][k], values[k] === v - 1]),
        );
        const old = Number(d.best);
        d.best = Math.max(old, v);
        yield d.event("update", "output", "Best side = max(" + old + ", " + v + ") = " + d.best + ".", {
          target: [r, c],
        });
      }
    }
    const side = Number(d.best);
    yield d.finish(side * side, "Return area " + side + " × " + side + " = " + side * side + ".");
  },
};
