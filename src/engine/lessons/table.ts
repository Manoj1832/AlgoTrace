import type { Kind } from "../core/TraceEngine";
import type { Event, Memory, Point, Read, Table, Value, Vars } from "./core";

export const axis = (n: number) => Array.from({ length: n }, (_, i) => String(i));
export const prefix = (s: string) => ["ε", ...Array.from(s, (c, i) => i + 1 + "·" + c)];
export type From = [number, number, string, boolean?];

export class Grid {
  memory: Memory;
  versions: number[][];
  vars: Vars = {};
  layer = "";
  inputAt?: Point;
  best?: Value;
  constructor(
    public meaning: string,
    public rows: string[],
    public columns: string[],
  ) {
    this.memory = rows.map(() => columns.map(() => null));
    this.versions = rows.map(() => columns.map(() => 0));
  }
  state(): Table {
    return {
      type: "dp",
      meaning: this.meaning,
      rows: this.rows,
      columns: this.columns,
      memory: this.memory,
      reads: [],
      formula: "",
      stage: "other",
      layer: this.layer,
      inputAt: this.inputAt,
      best: this.best,
    };
  }
  event(tag: string, kind: Kind, why: string, fields: Partial<Table> = {}, primary = true): Event {
    return { tag, kind, why, vars: { ...this.vars }, view: { ...this.state(), ...fields }, primary };
  }
  init(why = "Allocate the table. Dots mark states not yet evaluated.") {
    return this.event("init", "init", why);
  }
  loop(tag: string, vars: Vars, layer?: string) {
    if (layer !== undefined) this.layer = layer;
    this.vars = vars;
    return this.event(
      tag,
      "read",
      "Visit " +
        Object.entries(vars)
          .map(([k, v]) => k + " = " + v)
          .join(", ") +
        ".",
    );
  }
  guard(tag: string, truth: boolean, why: string, target?: Point, from: From[] = []) {
    return this.event(tag, "test", why + " → " + truth, { target, reads: from.map((x) => this.read(x)) });
  }
  read([r, c, label, winner = true]: From): Read {
    const value = this.memory[r]?.[c];
    if (value == null) throw Error("Read before write at " + r + "," + c);
    return { at: [r, c], label, winner, value, version: this.versions[r][c] };
  }
  // Only the commit swaps a row. A read or a comparison keeps the old table by identity.
  *set(
    tag: string,
    r: number,
    c: number,
    value: Value,
    formula: string,
    from: From[] = [],
    output = false,
  ): Generator<Event> {
    const target: Point = [r, c],
      before = this.memory[r][c];
    const reads: Read[] = [];
    const slot = this.rows[r] + "[" + this.columns[c] + "]";
    yield this.event(tag, "read", "Focus " + slot + ".", { target, before, stage: "focus" });
    for (const source of from) {
      const dep = this.read(source);
      reads.push(dep);
      yield this.event(
        tag,
        "read",
        "Read " + dep.label + " = " + dep.value + ".",
        { target, before, stage: "read", reads: reads.map((x) => ({ ...x, winner: false })) },
        false,
      );
    }
    const change = { target, before, reads, formula };
    yield this.event(tag, "test", formula, { ...change, stage: "decide" }, false);
    const row = this.memory[r].slice();
    row[c] = value;
    this.memory = this.memory.slice();
    this.memory[r] = row;
    this.versions[r][c]++;
    yield this.event(
      tag,
      output ? "output" : "write",
      slot + " changes from " + (before ?? "·") + " to " + value + ".",
      { ...change, stage: "commit", after: value },
      false,
    );
  }
  num(r: number, c: number) {
    const value = this.memory[r]?.[c];
    if (typeof value !== "number") throw Error("Missing number at " + r + "," + c);
    return value;
  }
  finish(result: Value, why = "Return " + JSON.stringify(result) + ".", target?: Point, tag = "end"): Event {
    return { ...this.event(tag, "finish", why, { target }), result };
  }
}
