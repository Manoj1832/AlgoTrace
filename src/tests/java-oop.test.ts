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

it("pairs each Java walkthrough with a spoken answer, explanation, interview follow-up and reading", () => {
  for (const lesson of lessons) {
    for (const text of [
      lesson.answer,
      lesson.explanation,
      lesson.reason,
      lesson.followUp,
      lesson.followAnswer,
    ]) {
      expect(text.trim()).not.toBe("");
      expect(text.split(String.fromCharCode(96)).length % 2).toBe(1);
    }
    expect(lesson.prompt.trim()).not.toBe("");
    expect(lesson.followUp.endsWith("?")).toBe(true);
    expect(new URL(lesson.reading.url).origin).toBe("https://www.geeksforgeeks.org");
    expect(lesson.reading.label).toBeTruthy();
  }
  expect(lessons[31].points).toHaveLength(5);
  expect(lessons[37].quick).toHaveLength(14);
});
