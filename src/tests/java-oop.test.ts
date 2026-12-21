import { it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import lessons from "@/components/study/oop.json";

it("provides all 40 questions, examples and diagrams", () => {
  expect(lessons).toHaveLength(40);
  expect(new Set(lessons.map((l) => l.question)).size).toBe(40);
  for (const l of lessons) {
    expect(l.steps).toHaveLength(3);
    expect(l.labels).toHaveLength(3);
    expect(
      [l.answer, l.code, l.example, l.output, ...l.steps, ...l.labels].every((value) => value.trim()),
    ).toBe(true);
  }
});

if (process.env.CHECK_NATIVE === "1") {
  it("executes the Java examples and checks every displayed result", () => {
    const dir = mkdtempSync(join(tmpdir(), "oop-examples-"));
    try {
      const code = lessons.map((l) => '{\nSystem.out.println("---");\n' + l.code + "\n}").join("\n");
      writeFileSync(
        join(dir, "Examples.java"),
        "class Examples { public static void main(String[] args) {\n" + code + "\n}}",
      );
      const output = execFileSync("java", ["Examples.java"], { cwd: dir, encoding: "utf8", timeout: 90000 });
      expect(
        output
          .replaceAll("\r", "")
          .split("---\n")
          .slice(1)
          .map((s) => s.trim()),
      ).toEqual(lessons.map((l) => l.output));
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 100000);
}
