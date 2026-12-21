import type { Lesson } from "./core";
import { axis, Grid } from "./table";

export const stockIII: Lesson = {
  source: `method~public int maxProfit(int[] prices) {~def maxProfit(self, prices):
  init~int b1=Integer.MIN_VALUE, s1=0, b2=Integer.MIN_VALUE, s2=0~b1, s1, b2, s2 = float("-inf"), 0, float("-inf"), 0
  *day~for (int i=0; i<prices.length; i++) {~for i in range(len(prices)):
    price~int p = prices[i]~p = prices[i]
    buy1~b1 = Math.max(b1, -p)~b1 = max(b1, -p)
    sell1~s1 = Math.max(s1, b1+p)~s1 = max(s1, b1+p)
    buy2~b2 = Math.max(b2, s1-p)~b2 = max(b2, s1-p)
    sell2~s2 = Math.max(s2, b2+p)~s2 = max(s2, b2+p)
  end~return s2~return s2`,
  *run({ prices }) {
    const d = new Grid(
      "Best balance in each state. Updates are possibilities, not executed trades.",
      ["Buy 1", "Sell 1", "Buy 2", "Sell 2"],
      ["Balance"],
    );
    d.memory = [["−∞"], [0], ["−∞"], [0]];
    yield d.init("Start with zero cash. Holding states are initially unreachable.");
    for (let i = 0; i < prices.length; i++) {
      d.inputAt = [0, i];
      yield d.loop("day", { i }, "Day " + i);
      const p = prices[i];
      d.vars = { i, p };
      yield d.event("price", "read", "Price on day " + i + " is " + p + ".");
      for (let r = 0; r < 4; r++) {
        const prev = d.memory[r][0],
          old = typeof prev === "number" ? prev : -Infinity;
        const source = r ? d.num(r - 1, 0) : 0,
          candidate = source + (r % 2 ? p : -p);
        const next = Math.max(old, candidate);
        yield* d.set(
          ["buy1", "sell1", "buy2", "sell2"][r],
          r,
          0,
          next,
          "max(" + prev + ", " + source + (r % 2 ? " + " : " − ") + p + ") = " + next,
          r
            ? [
                [r, 0, "keep", old >= candidate],
                [r - 1, 0, "updated today", candidate >= old],
              ]
            : [[r, 0, "keep", old >= candidate]],
          r === 3,
        );
      }
    }
    yield d.finish(d.num(3, 0), undefined, [3, 0]);
  },
};

export const stockIV: Lesson = {
  source: `method~public int maxProfit(int k, int[] prices) {~def maxProfit(self, k, prices):
  check~if (k >= prices.length/2) {~if k >= len(prices)//2:
    profit~int profit = 0~profit = 0
    *pair~for (int i=1; i<prices.length; i++) {~for i in range(1,len(prices)):
      gain~profit += Math.max(0, prices[i]-prices[i-1])~profit += max(0, prices[i]-prices[i-1])
    greedy~return profit~return profit
  buy~int[] buy = new int[k+1]~buy = [0]*(k+1)
  sell~int[] sell = new int[k+1]~sell = [0]*(k+1)
  fill~Arrays.fill(buy, Integer.MIN_VALUE)~buy[:] = [float("-inf")]*(k+1)
  *day~for (int i=0; i<prices.length; i++) {~for i in range(len(prices)):
    price~int p = prices[i]~p = prices[i]
    *slot~for (int t=1; t<=k; t++) {~for t in range(1,k+1):
      hold~buy[t] = Math.max(buy[t], sell[t-1]-p)~buy[t] = max(buy[t], sell[t-1]-p)
      cash~sell[t] = Math.max(sell[t], buy[t]+p)~sell[t] = max(sell[t], buy[t]+p)
  end~return sell[k]~return sell[k]`,
  *run({ prices, k }) {
    const free = k >= Math.floor(prices.length / 2);
    const d = free
      ? new Grid("Unlimited trades. Sum only positive changes.", ["Profit"], ["Total"])
      : new Grid(
          "Column t permits up to t sales. Buy t uses the preceding cash state.",
          ["Buy", "Sell"],
          axis(k + 1),
        );
    yield d.guard("check", free, "Unlimited trades? " + k + " ≥ " + Math.floor(prices.length / 2));
    if (free) {
      yield* d.set("profit", 0, 0, 0, "No profit before the first pair.");
      for (let i = 1; i < prices.length; i++) {
        d.inputAt = [0, i];
        yield d.loop("pair", { i }, "Day " + i);
        const old = d.num(0, 0),
          next = old + Math.max(0, prices[i] - prices[i - 1]);
        yield* d.set(
          "gain",
          0,
          0,
          next,
          old + " + max(0, " + prices[i] + " − " + prices[i - 1] + ") = " + next,
          [[0, 0, "profit"]],
          true,
        );
      }
      yield d.finish(d.num(0, 0), "Return the accumulated gains.", [0, 0], "greedy");
      return;
    }
    d.memory = [Array(k + 1).fill(0), d.memory[1]];
    yield d.event("buy", "init", "Allocate buying states.");
    d.memory = [d.memory[0], Array(k + 1).fill(0)];
    yield d.event("sell", "init", "Initialize cash states to 0.");
    d.memory = [Array(k + 1).fill("−∞"), d.memory[1]];
    yield d.event("fill", "write", "Mark all holding states unreachable.");
    for (let i = 0; i < prices.length; i++) {
      d.inputAt = [0, i];
      yield d.loop("day", { i }, "Day " + i);
      const p = prices[i];
      d.vars = { i, p };
      yield d.event("price", "read", "Today’s price is " + p + ".");
      for (let t = 1; t <= k; t++) {
        yield d.loop("slot", { i, p, t });
        const prev = d.memory[0][t],
          old = typeof prev === "number" ? prev : -Infinity;
        const a = d.num(1, t - 1),
          v = a - p,
          buy = Math.max(old, v);
        yield* d.set("hold", 0, t, buy, "max(" + prev + ", " + a + " − " + p + ") = " + buy, [
          [0, t, "keep", old >= v],
          [1, t - 1, t === 1 ? "initial cash" : "updated today", v >= old],
        ]);
        const b = d.num(1, t),
          sell = Math.max(b, buy + p);
        yield* d.set(
          "cash",
          1,
          t,
          sell,
          "max(" + b + ", " + buy + " + " + p + ") = " + sell,
          [
            [1, t, "keep", b >= buy + p],
            [0, t, "updated today", buy + p >= b],
          ],
          t === k,
        );
      }
    }
    yield d.finish(d.num(1, k), undefined, [1, k]);
  },
};
