import type {
  CategoryId,
  Difficulty,
  InputFieldSpec,
  ProblemDefinition,
  ProblemExample,
  SimulationStep,
  VisualizerType,
} from "@/engine/types";
import { StepBuilder } from "@/engine/simulation/helpers";

export interface NCProblemSpec {
  id: number;
  slug: string;
  title: string;
  difficulty: Difficulty;
  category: CategoryId;
  pattern: string;
  visualizer: VisualizerType;
  approachId: string;
  approachName: string;
  timeComplexity: string;
  spaceComplexity: string;
  problem: string;
  intuition: string[];
  whyItWorks: string;
  commonMistake: string[];
  edgeCases: string[];
  followUp: [string, string];
  hint: string;
  javaCode: string;
  pythonCode: string;
  inputFields: InputFieldSpec[];
  validateInput?: (input: Record<string, unknown>) => string | null;
  examples: ProblemExample[];
  dryRunColumns: string[];
  stream?: import("@/engine/types").ApproachDefinition["stream"];
  simulate: (input: Record<string, unknown>) => SimulationStep[];
}

export function clampLines(lines: number[], code: string): number[] {
  const max = Math.max(1, code.split("\n").length);
  return lines.map((l) => Math.max(1, Math.min(max, l)));
}

export function ncRefs(id: number, slug: string, title: string) {
  const pad = String(id).padStart(4, "0");
  const blockStart = Math.floor(id / 100) * 100;
  const block = `${String(blockStart).padStart(4, "0")}-${String(blockStart + 99).padStart(4, "0")}`;
  return [
    { label: "LeetCode", url: `https://leetcode.com/problems/${slug}/` },
    {
      label: "doocs/leetcode",
      url: `https://github.com/doocs/leetcode/tree/main/solution/${block}/${pad}.${encodeURIComponent(title)}`,
    },
    { label: "walkccc/LeetCode", url: `https://walkccc.me/LeetCode/problems/${id}/` },
    { label: "NeetCode", url: `https://neetcode.io/problems/${slug}` },
  ];
}

export function makeNCProblem(spec: NCProblemSpec): ProblemDefinition {
  return {
    id: spec.id,
    slug: spec.slug,
    title: spec.title,
    difficulty: spec.difficulty,
    category: spec.category,
    pattern: spec.pattern,
    visualizer: spec.visualizer,
    leetcodeUrl: `https://leetcode.com/problems/${spec.slug}/`,
    references: ncRefs(spec.id, spec.slug, spec.title),
    explanation: {
      problem: spec.problem,
      intuition: spec.intuition,
      whyItWorks: spec.whyItWorks,
      commonMistake: spec.commonMistake,
      edgeCases: spec.edgeCases,
      followUps: [{ question: spec.followUp[0], answer: spec.followUp[1] }],
      hints: [spec.hint],
    },
    inputFields: spec.inputFields,
    validateInput: spec.validateInput ?? (() => null),
    examples: spec.examples,
    approaches: [
      {
        id: spec.approachId,
        name: spec.approachName,
        isOptimal: true,
        timeComplexity: spec.timeComplexity,
        spaceComplexity: spec.spaceComplexity,
        intuition: spec.intuition.slice(0, 2),
        steps: spec.intuition,
        javaCode: spec.javaCode,
        pythonCode: spec.pythonCode,
        dryRunColumns: spec.dryRunColumns,
        stream: spec.stream,
        simulate: (input) =>
          spec.simulate(input).map((s) => ({
            ...s,
            javaLines: clampLines(s.javaLines, spec.javaCode),
            pythonLines: clampLines(s.pythonLines, spec.pythonCode),
          })),
      },
    ],
  };
}

export function arrOfNum(val: unknown, fallback: number[]): number[] {
  return Array.isArray(val) ? val.map(Number) : fallback;
}

export function arrOfStr(val: unknown, fallback: string[]): string[] {
  return Array.isArray(val) ? val.map(String) : fallback;
}

export function strVal(val: unknown, fallback: string): string {
  return typeof val === "string" ? val : fallback;
}

export function numVal(val: unknown, fallback: number): number {
  return typeof val === "number" && !Number.isNaN(val) ? val : fallback;
}

export { StepBuilder };
