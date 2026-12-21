export type Range = [number, number];

export interface StringRow {
  label: string;
  text: string;
  marks: Record<string, number | undefined>;
  span: Range | null;
  hot: Range | null;
  offset: number;
  selected?: number[];
}

export interface StringFrame {
  seq: number;
  wordCount: number;
  layout: "columns" | "words" | "tracks";
  anchor: string;
  kind: "init" | "test" | "read" | "move" | "write" | "output" | "finish";
  why: string;
  vars: Record<string, number | string | undefined>;
  rows: StringRow[];
  aux: {
    title: string;
    cols: string[];
    items: (number | string)[][];
    active: number;
  } | null;
  working?: unknown;
  result?: unknown;
}

export const programs: Record<
  number,
  {
    lines: { id: string; loop: boolean; java: string; python: string }[];
  }
>;
export function readInput(id: number, input: Record<string, unknown>): Record<string, string | string[]>;
export function trace(id: number, input: Record<string, unknown>): StringFrame[];
