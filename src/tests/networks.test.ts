import { it, expect } from "vitest";
import { handshake, flight, bdp, routes, linkDelay, subnet, slide } from "../components/study/network-models";
import lessons from "../components/study/cn.json";
it("includes every networking question with a unique practice scenario and three steps", () => {
  expect(lessons).toHaveLength(72);
  expect(new Set(lessons.map((l) => l.question)).size).toBe(72);
  expect(new Set(lessons.map((l) => l.example)).size).toBe(72);
  lessons.forEach((l, i) => {
    expect(l.number).toEqual(i + 1);
    expect(l.steps).toHaveLength(3);
    expect(
      [l.answer, l.example, l.how, l.followUp, l.reply, ...l.steps.flatMap((s) => [s.label, s.text])].every(
        (v) => v.trim(),
      ),
    ).toBe(true);
  });
});
it("counts the client and server SYN independently", () => {
  expect(handshake(100, 500).map((x) => [x.seq, x.ack])).toEqual([
    [100, null],
    [500, 101],
    [101, 501],
  ]);
  expect(handshake(30, 0)[2].ack).toBe(1);
});
it("respects both windows and clamps spare capacity after a window shrinks", () => {
  expect(flight(18, 12, 8).remaining).toBe(4);
  expect(flight(16, 64, 0).cause).toBe("Network limit");
  expect(flight(1, 16, 2).remaining).toBe(0);
  expect(flight(10, 0, 0).remaining).toBe(0);
  expect(slide(4000, 2001)).toEqual({ confirmed: 2000, outstanding: 2000, lastAllowed: 6000 });
});
it("compares the available routes and computes conventional IPv4 subnet sizes", () => {
  expect(routes(2, 3, 9).minimum).toBe(5);
  expect(routes(2, 3, 5).route).toBe("Equal cost");
  expect(routes(10, 8, 1).minimum).toBe(1);
  expect(subnet(25)).toEqual({ addresses: 128, hosts: 126, last: 127 });
  expect(subnet(26).hosts).toBe(62);
});
it("distinguishes bytes from bits and propagation from serialization", () => {
  expect(bdp(100, 40)).toBe(500);
  expect(linkDelay(1500, 100, 200).total).toBeCloseTo(1.12);
  expect(linkDelay(1500, 200, 200).total).toBeCloseTo(1.06);
});
