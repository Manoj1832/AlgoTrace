import { describe, it, expect } from "vitest";
import { CATALOG } from "@/problems/catalog";
import { loadProblem } from "@/problems/registry";
import type { SimulationStep } from "@/engine/types";
import { listTrace, listValidation } from "@/engine/lists";
import { nil, type ListView, type Input } from "@/engine/lists/model";

const snapshot = (s: SimulationStep) => s.dataStructures.listView as ListView;
const output = (id: number, x: Input) => listTrace(id).simulate(x).at(-1)!.output;
const entries = CATALOG.filter((p) => p.category === "linked-list" || [23, 114, 148, 2807].includes(p.id));
describe("Linked-list diagrams", () => {
  it.each(entries)("executes #$id using the same source for streamed and direct playback", async ({ id }) => {
    const p = (await loadProblem(id))!;
    const a = p.approaches[0];
    for (const ex of p.examples) {
      const original = JSON.stringify(ex.input);
      const steps = Array.from(a.stream!(ex.input));
      expect(steps).toEqual(a.simulate(ex.input));
      expect(JSON.stringify(ex.input)).toBe(original);
      expect(steps.at(-1)?.output).toEqual(ex.expectedOutput);
      expect(steps.filter((s) => s.isOutputStep)).toHaveLength(1);
      for (const [i, step] of steps.entries()) {
        const { cells, change, refs } = snapshot(step);
        expect(step.id).toBe(i);
        for (const target of Object.values(refs)) expect(target === nil || !!cells[target]).toBe(true);
        for (const cell of cells) {
          for (const target of [cell.next, cell.random, cell.prev, cell.left]) {
            if (target !== undefined && target !== nil) expect(cells[target].id).toBe(target);
          }
        }
        if (change) {
          const { id, field, from, to } = change;
          expect(snapshot(steps[i - 1]).cells[id][field] ?? nil).toBe(from);
          expect(cells[id][field]).toBe(to);
        }
      }
    }
  });
  it("retains the saved suffix and the original snapshot when rewinding equal values", () => {
    const it = listTrace(206).stream({ head: [7, 7, 7] });
    const start = it.next().value as SimulationStep;
    const before = JSON.stringify(start);
    const steps = Array.from(it);
    expect(JSON.stringify(start)).toBe(before);
    const writes = steps.map(snapshot).filter((v) => v.change);
    expect(writes.map((v) => [v.change!.id, v.change!.from, v.change!.to, v.refs.nxt])).toEqual([
      [0, 1, nil, 1],
      [1, 2, 0, 2],
      [2, nil, 1, nil],
    ]);
    expect(snapshot(steps.at(-1)!).root).toBe(2);
  });
  it("creates a temporary ring then breaks it at the new tail", () => {
    const writes = listTrace(61)
      .simulate({ values: [1, 2, 3, 4], k: 9 })
      .map(snapshot)
      .filter((s) => s.change);
    expect(writes[0].cells[3].next).toBe(0);
    expect(writes[1].cells[2].next).toBe(nil);
    expect(output(61, { values: [1, 2, 3, 4], k: 8 })).toEqual([1, 2, 3, 4]);
  });
  it("copies every random edge into the copy lane including self and null", () => {
    const steps = listTrace(138).simulate({ values: [4, 4, 4], random: [1, 1, -1] });
    const cells = snapshot(steps.at(-1)!).cells;
    expect(cells.map((c) => c.random)).toEqual([1, 1, nil, 4, 4, nil]);
    expect(cells.slice(3).map((c) => c.next)).toEqual([4, 5, nil]);
    expect(steps.filter((s) => snapshot(s).change?.field === "random")).toHaveLength(3);
  });
  it("handles partial groups, sparse trees and empty lists", () => {
    expect(output(25, { values: [1, 2, 3, 4, 5], k: 3 })).toEqual([3, 2, 1, 4, 5]);
    expect(output(25, { values: [1, 2], k: 3 })).toEqual([1, 2]);
    expect(output(114, { tree: [1, null, 2, 3, null, 4] })).toEqual([1, 2, 3, 4]);
    expect(output(143, { head: [] })).toEqual([]);
    expect(output(141, { values: [], pos: -1 })).toBe(false);
    expect(output(141, { values: [3, 3, 3, 3], pos: -1 })).toBe(false);
    expect(output(287, { nums: [2, 2, 2, 2, 2] })).toBe(2);
    expect(output(82, { values: [1, 1, 2, 2] })).toEqual([]);
  });
  it("validates positions, ordering and operations before emitting any graph", () => {
    for (const [id, input] of [
      [19, { values: [2], n: 0 }],
      [92, { values: [1], left: 0, right: 2 }],
      [25, { values: [1], k: 0 }],
      [138, { values: [2], random: [1] }],
      [23, { lists: [[4, 2]] }],
      [146, { capacity: 2, ops: ["oops"] }],
      [114, { tree: [null, 3] }],
      [287, { nums: [1, 4] }],
      [141, { values: [3], pos: 1 }],
    ] as [number, Input][]) {
      expect(listValidation(id)(input)).toBeTruthy();
      expect(() => listTrace(id).stream(input).next()).toThrow();
    }
  });
  it("tracks cache recency, LFU ties, misses and queue wraparound", () => {
    const ops = ["put 1 5", "put 2 3", "get 2", "get 1", "put 3 1", "get 2", "get 1"];
    const result = listTrace(146).simulate({ capacity: 2, ops }).at(-1)!;
    expect(snapshot(result).notes.Reads).toBe("[3,5,-1,5]");
    expect(output(460, { cap: 2, ops })).toEqual([3, 5, -1, 5]);
    expect(output(460, { cap: 0, ops })).toEqual([-1, -1, -1, -1]);
    expect(
      output(622, {
        k: 1,
        ops: ["deQueue", "enQueue 9", "isFull", "en 3", "Front", "de", "isEmpty", "Rear", "en 5", "Rear"],
      }),
    ).toEqual([false, true, true, false, 9, true, true, -1, true, 5]);
  });
  it("returns the whole chain beyond the old step cap", () => {
    const head = Array.from({ length: 250 }, (_, i) => i);
    const steps = listTrace(206).simulate({ head });
    expect(steps.length).toBeGreaterThan(1000);
    expect(steps.at(-1)?.output).toEqual([...head].reverse());
  });
  it("preserves all nodes through recursive sorts, partition and heap merges", () => {
    for (let len = 0; len < 20; len++) {
      const values = Array.from({ length: len }, (_, i) => ((i * 13 + len) % 9) - 3);
      const asc = [...values].sort((a, b) => a - b);
      expect(output(148, { values })).toEqual(asc);
      expect(
        output(23, { lists: [[], asc.filter((_, i) => i % 2), asc.filter((_, i) => !(i % 2))] }),
      ).toEqual(asc);
      expect(output(86, { values, x: 1 })).toEqual([
        ...values.filter((n) => n < 1),
        ...values.filter((n) => n >= 1),
      ]);
    }
  });
});
