import { it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import lessons from "../components/study/os.json";
import { schedule, locking, sequence, pages } from "../components/study/os-models";
it("includes all 44 OS questions, guided examples and interview tips", () => {
  expect(lessons).toHaveLength(44);
  expect(new Set(lessons.map((q) => q.question)).size).toBe(44);
  for (const q of lessons) {
    expect(q.steps).toHaveLength(3);
    expect(q.labels).toHaveLength(3);
    expect([q.title, q.answer, q.example, q.tip, ...q.steps, ...q.labels].every((s) => s.trim())).toBe(true);
  }
});
it("reproduces the two scheduling comparisons in Q19 and Q21", () => {
  expect(schedule([24, 3, 3], "FCFS").map((job) => job.start)).toEqual([0, 24, 27]);
  expect(schedule([24, 3, 3], "Rotate").at(-1)?.average).toBe(3);
  expect(schedule([6, 8, 7, 3], "FCFS").at(-1)?.average).toBe(10.25);
  const shortest = schedule([6, 8, 7, 3], "SJF");
  expect(shortest.map((job) => job.name)).toEqual(["P4", "P1", "P3", "P2"]);
  expect(shortest.at(-1)?.average).toBe(7);
});
it("preserves FIFO order across hits and refreshes LRU order", () => {
  expect([3, 4].map((n) => pages(sequence, n, "FIFO").at(-1)?.faults)).toEqual([9, 10]);
  expect([3, 4].map((n) => pages(sequence, n, "LRU").at(-1)?.faults)).toEqual([10, 8]);
  const refs = [1, 2, 1, 3];
  expect(pages(refs, 2, "FIFO").at(-1)?.evicted).toBe(1);
  expect(pages(refs, 2, "LRU").at(-1)?.evicted).toBe(2);
  expect(pages(refs, 2, "FIFO")[0].frames).toEqual([1, null]);
});
it("detects a circular wait and demonstrates ordered completion", () => {
  expect(locking(false).at(-1)?.cycle).toBe(true);
  const ordered = locking(true);
  expect(ordered.some((s) => s.cycle)).toBe(false);
  expect(ordered.at(-1)?.pc).toEqual([3, 3]);
  expect(ordered.at(-1)?.owner).toEqual({});
});
it.runIf(process.env.CHECK_NATIVE === "1" && process.platform === "linux")(
  "checks all displayed C outputs with GCC",
  () => {
    const dir = mkdtempSync(join(tmpdir(), "os-lessons-"));
    const file = join(dir, "example");
    try {
      const samples = lessons.filter((q) => q.code);
      expect(samples).toHaveLength(17);
      for (const q of samples) {
        execFileSync("gcc", ["-std=gnu11", "-Wall", "-Werror", "-pthread", "-x", "c", "-", "-o", file], {
          input: q.code,
          timeout: 10000,
        });
        expect(execFileSync(file, [], { timeout: 4000, encoding: "utf8" }).trim()).toEqual(q.output);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  },
  60000,
);
