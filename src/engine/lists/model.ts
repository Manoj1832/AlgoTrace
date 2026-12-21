import type { SimulationStep } from "../types";

// Index in the allocation table, never a node's value or current list position.
export const nil = -1;
export type Edge = "next" | "random" | "left" | "prev";
export type Cell = {
  id: number;
  key?: number;
  name: string;
  lane: string;
  value: number | string;
  next: number;
  random?: number;
  left?: number;
  prev?: number;
  dummy?: boolean;
  retired?: boolean;
};
export type LinkChange = { id: number; field: Edge; from: number; to: number };
export type Pointers = Record<string, number>;
export interface ListView {
  cells: readonly Cell[];
  refs: Pointers;
  change?: LinkChange;
  focus: number;
  root: number;
  rootName: string;
  notes: Record<string, string>;
  mode: "list" | "tree" | "index" | "cache" | "ring";
}
export type Input = Record<string, unknown>;
type Kind = NonNullable<SimulationStep["traceKind"]>;
type Lines = number | number[];
export class Run {
  cells: Cell[] = [];
  refs: Pointers = {};
  vars: Record<string, number | string | boolean> = {};
  notes: Record<string, string> = {};
  mode: ListView["mode"] = "list";
  root = nil;
  rootName = "From head";
  private counter = 0;
  private prior: Record<string, unknown> = {};
  private dirty = true;
  private lastFocus = nil;
  private serial = new Map<string, number>();
  private edit() {
    if (!this.dirty) {
      this.cells = this.cells.slice();
      this.dirty = true;
    }
  }
  alloc(value: Cell["value"], lane = "List", prefix = "N", next = nil, dummy = false) {
    this.edit();
    const id = this.cells.length,
      serial = this.serial.get(prefix) ?? 0;
    this.serial.set(prefix, serial + 1);
    this.cells.push({ id, value, lane, name: prefix + serial, next, dummy });
    return id;
  }
  list(values: number[], lane = "List", prefix = "N") {
    let head = nil,
      tail = nil;
    for (const v of values) {
      const i = this.alloc(v, lane, prefix);
      if (tail !== nil) this.patch(tail, { next: i });
      else head = i;
      tail = i;
    }
    return head;
  }
  patch(i: number, data: Partial<Cell>) {
    if (!this.cells[i]) throw Error("Tried to update a null node");
    this.edit();
    this.cells[i] = { ...this.cells[i], ...data };
  }
  next(i: number) {
    return this.cells[i].next;
  }
  value(i: number) {
    return this.cells[i].value as number;
  }
  name(i: number) {
    return i === nil ? "null" : this.cells[i].name;
  }
  describe(i: number) {
    return i === nil ? "null" : this.name(i) + " (" + this.cells[i].value + ")";
  }
  walk(i: number) {
    const path: number[] = [],
      seen = new Set<number>();
    while (i !== nil) {
      if (seen.has(i)) throw Error("Unexpected cycle in the result");
      seen.add(i);
      path.push(i);
      i = this.next(i);
    }
    return path;
  }
  step(
    j: Lines,
    p: Lines,
    operation: string,
    explanation: string,
    refs: Pointers = {},
    kind: Kind = "write",
    change?: LinkChange,
    output?: unknown,
  ): SimulationStep {
    this.refs = { ...this.refs, ...refs };
    const pointers = Object.fromEntries(Object.entries(this.refs).map(([k, i]) => [k, this.name(i)]));
    const variables = { ...this.vars, ...pointers };
    const changedKeys = Object.keys(variables).filter((k) => this.prior[k] !== variables[k]);
    this.prior = variables;
    const priorFocus =
      this.cells[this.lastFocus] && !this.cells[this.lastFocus].retired ? this.lastFocus : this.root;
    const focus =
      change?.id ??
      Object.values(refs)
        .filter((i) => i !== nil)
        .at(-1) ??
      (kind === "finish" && this.root !== nil ? this.root : priorFocus);
    this.lastFocus = focus;
    this.dirty = false;
    const view: ListView = {
      cells: this.cells,
      refs: this.refs,
      change,
      focus,
      root: this.root,
      rootName: this.rootName,
      notes: { ...this.notes },
      mode: this.mode,
    };
    const moves = Object.entries(refs)
      .map(([k, i]) => k + "=" + this.name(i))
      .join("  ");
    return {
      id: this.counter++,
      javaLines: [j].flat(),
      pythonLines: [p].flat(),
      operation,
      explanation,
      variables,
      pointers,
      changedKeys,
      highlights: [],
      dataStructures: { listView: view },
      traceKind: kind,
      isIterationBoundary: !!change || kind === "output" || kind === "finish",
      isOutputStep: kind === "finish",
      ...(kind === "finish" ? { output } : {}),
      dryRun: {
        action: operation,
        pointers: moves || "—",
        link: change
          ? this.name(change.id) +
            "." +
            (this.mode === "tree" && change.field === "next" ? "right" : change.field) +
            " " +
            this.name(change.from) +
            " → " +
            this.name(change.to)
          : "—",
      },
    };
  }
  test(j: Lines, p: Lines, condition: string, ok: boolean, why: string) {
    return { ...this.step(j, p, condition, why, {}, "test"), condition, conditionResult: ok };
  }
  link(j: Lines, p: Lines, i: number, to: number, why: string, field: Edge = "next", kind: Kind = "write") {
    const from = this.cells[i][field] ?? nil;
    this.patch(i, { [field]: to });
    const name = field === "next" && this.mode === "tree" ? "right" : field;
    return this.step(j, p, this.name(i) + "." + name + " = " + this.name(to), why, {}, kind, {
      id: i,
      field,
      from,
      to,
    });
  }
  finish(j: Lines, p: Lines, output: unknown, why: string) {
    return this.step(j, p, "Result", why, {}, "finish", undefined, output);
  }
  result(j: Lines, p: Lines, head: number, why = "Follow the returned head until null.") {
    this.root = head;
    this.rootName = "Result";
    return this.finish(
      j,
      p,
      this.walk(head).map((i) => this.value(i)),
      why,
    );
  }
}
