const integer = (v: unknown, lo: number, hi: number) =>
  typeof v === "number" && Number.isInteger(v) && lo <= v && v <= hi;
const vector = (v: unknown, lo: number, max = 40): v is number[] =>
  Array.isArray(v) && v.length <= max && v.every((x) => integer(x, lo, 100000));
const text = (v: unknown, n = 40): v is string =>
  typeof v === "string" && v.length <= n && !/[\ud800-\udfff]/.test(v);
const distinct = (v: number[]) => new Set(v).size === v.length;
export function validateLesson(id: number, x: Record<string, unknown>): string | null {
  const { n, k, nums, candidates, coins, prices, wordDict } = x;
  switch (id) {
    case 17:
      return typeof x.digits === "string" && /^[2-9]{0,4}$/.test(x.digits)
        ? null
        : "Enter up to four digits from 2 through 9.";
    case 77:
      return integer(n, 1, 10) && integer(k, 0, Number(n)) ? null : "Use 1 ≤ n ≤ 10 and 0 ≤ k ≤ n.";
    case 46:
      return vector(nums, -100000, 6) && nums.length && distinct(nums) ? null : "Use 1–6 distinct integers.";
    case 39:
      return vector(candidates, 1, 10) &&
        candidates.length &&
        distinct(candidates) &&
        integer(x.target, 0, 24)
        ? null
        : "Use 1–10 distinct positive candidates and a target from 0 to 24.";
    case 22:
    case 52:
      return integer(n, 1, 6) ? null : "Use an integer from 1 to 6.";
    case 70:
      return integer(n, 0, 45) ? null : "Use 0–45 stairs.";
    case 198:
    case 300:
      return vector(nums, id === 198 ? 0 : -100000)
        ? null
        : "Use up to 40 integers within ±100000. House values must be nonnegative.";
    case 139:
      return text(x.s) &&
        Array.isArray(wordDict) &&
        wordDict.length <= 40 &&
        wordDict.every((w) => text(w) && w.length)
        ? null
        : "Use a string up to 40 characters and up to 40 nonempty words of at most 40 characters.";
    case 322:
      return vector(coins, 1, 16) && integer(x.amount, 0, 80)
        ? null
        : "Use up to 16 positive coins and an amount from 0 to 80.";
    case 5:
      return text(x.s, 64) ? null : "Use up to 64 characters for the interval table.";
    case 72:
      return text(x.word1, 24) && text(x.word2, 24) ? null : "Use two strings up to 24 characters each.";
    case 97:
      return text(x.s1, 24) && text(x.s2, 24) && text(x.s3, 48)
        ? null
        : "Use up to 24 characters per input and 48 in the target.";
    case 123:
    case 188:
      return vector(prices, 0) && (id === 123 || integer(k, 0, 100))
        ? null
        : "Use up to 40 nonnegative prices and k from 0 to 100.";
    case 120:
      return Array.isArray(x.triangle) &&
        x.triangle.length &&
        x.triangle.length <= 18 &&
        x.triangle.every((row, i) => vector(row, -100000) && row.length === i + 1)
        ? null
        : "Use 1–18 rows of integers with lengths 1, 2, 3, …";
    case 64:
    case 63:
    case 79:
    case 221: {
      const grid = id === 79 ? x.board : id === 221 ? x.matrix : x.grid;
      const limit = id === 79 ? 6 : id === 63 ? 17 : 20;
      if (
        !Array.isArray(grid) ||
        !grid.length ||
        grid.length > limit ||
        !Array.isArray(grid[0]) ||
        !grid[0].length ||
        grid[0].length > limit ||
        !grid.every((row) => Array.isArray(row) && row.length === grid[0].length)
      )
        return "Use a nonempty rectangular matrix up to " + limit + " × " + limit + ".";
      const cells = grid.flat();
      if (id === 79)
        return cells.every((c) => typeof c === "string" && /^[a-zA-Z]$/.test(c)) &&
          typeof x.word === "string" &&
          /^[a-zA-Z]{1,8}$/.test(x.word)
          ? null
          : "Use single letters in the board and a word of 1–8 letters.";
      if (id === 221)
        return cells.every((c) => c === "0" || c === "1" || c === 0 || c === 1)
          ? null
          : "Use a matrix of zeros and ones.";
      return cells.every((c) => integer(c, 0, id === 63 ? 1 : 100000))
        ? null
        : id === 63
          ? "Use numeric 0 or 1 for each cell."
          : "Use grid costs between 0 and 100000.";
    }
    default:
      return "Unsupported lesson.";
  }
}
