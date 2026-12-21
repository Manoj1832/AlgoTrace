"use client";
import { useLayoutEffect, useRef, useState } from "react";
import type { SimulationStep } from "@/engine/types";
import type { Inputs, Search, Table, Point, Value, Node } from "@/engine/lessons/core";

const control =
  "rounded-md border border-(--border-strong) bg-(--bg-surface) px-2 py-1 font-semibold hover:bg-(--bg-hover)";
const cell = "min-w-6 rounded border px-1 py-0.5 text-center font-mono";
const active = "border-(--accent) bg-(--hl-blue-bg)";
const done = "border-(--hl-green) bg-(--hl-green-bg)";
const read = "border-(--hl-orange) bg-(--hl-orange-bg)";
const plain = "border-(--border-subtle) bg-(--bg-base)";
const same = (point: Point | undefined, r: number, c: number) => point?.[0] === r && point[1] === c;
type Props = {
  id: number;
  input: Record<string, unknown>;
  steps: SimulationStep[];
  index: number;
  jump: (i: number) => void;
};

function Board({
  data,
  at,
  path = [],
  conflict,
  blocked = false,
}: {
  data: Value[][];
  at?: Point;
  path?: Value[];
  conflict?: number;
  blocked?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    if (at) follow(ref.current);
  }, [at]);
  return (
    <section ref={ref} aria-label="Input board" className="max-h-44 max-w-full overflow-auto">
      <section className="w-max space-y-0.5">
        {data.map((row, r) => (
          <section key={r} className="flex justify-center gap-0.5">
            {row.map((x, c) => {
              const used = path.includes(r + "," + c),
                wall = blocked && x === 1;
              return (
                <code
                  key={c}
                  data-focus={same(at, r, c) || undefined}
                  className={
                    cell +
                    " " +
                    (same(at, r, c)
                      ? active
                      : conflict === r && x === "♛"
                        ? read
                        : used || x === "♛"
                          ? done
                          : plain)
                  }
                >
                  {wall ? "▨" : used ? "#" : x}
                </code>
              );
            })}
          </section>
        ))}
      </section>
    </section>
  );
}
function follow(el: HTMLElement | null) {
  const target = el?.querySelector<HTMLElement>("[data-focus=true]");
  if (!el || !target) return;
  const a = el.getBoundingClientRect(),
    b = target.getBoundingClientRect();
  if (b.left < a.left + 36 || b.right > a.right) el.scrollLeft += b.left - a.left - el.clientWidth / 2;
  if (b.top < a.top + 24 || b.bottom > a.bottom) el.scrollTop += b.top - a.top - el.clientHeight / 2;
}

function DecisionTree({ view, steps, index }: { view: Search; steps: SimulationStep[]; index: number }) {
  const stack = view.stack,
    current = stack.at(-1);
  const ref = useRef<HTMLElement>(null);
  const [expanded, expand] = useState(false);
  useLayoutEffect(() => follow(ref.current), [index, expanded]);
  const nodes: Node[] = [],
    full = new Set<string>();
  for (let k = 0; k <= index; k++) {
    const v = steps[k].lesson?.view;
    if (v?.type !== "search") continue;
    const frame = v.stack.at(-1);
    if (!frame) continue;
    if (v.stage === "enter") nodes.push(frame);
    if (v.stage === "save") full.add(frame.id);
  }
  const visible = new Set(stack.map((f) => f.id));
  const branches = new Map<string, Node[]>();
  for (const f of nodes) {
    const key = f.parent ?? "";
    const group = branches.get(key) ?? [];
    group.push(f);
    branches.set(key, group);
  }
  const coords = new Map<string, [number, number]>();
  let width = 0,
    depth = 0;
  function place(key: string, y: number): number {
    const kids = branches.get(key) ?? [];
    const xs =
      !key || visible.has(key) || expanded || nodes.length <= 32 ? kids.map((f) => place(f.id, y + 1)) : [];
    const x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : width++;
    depth = Math.max(depth, y);
    coords.set(key, [x * 80 + 40, y * 42 + 14]);
    return x;
  }
  place("", -1);
  return (
    <section className="min-w-0 flex-1">
      <header className="flex items-center justify-between text-(--text-muted)">
        {nodes.length} calls{" "}
        {nodes.length > 32 && nodes.length < 400 && (
          <button onClick={() => expand(!expanded)}>{expanded ? "Follow" : "Expand"}</button>
        )}
      </header>
      <section ref={ref} className="max-h-40 overflow-auto">
        <svg
          role="img"
          aria-label="Calls made so far"
          width={Math.max(1, width) * 80}
          height={depth * 42 + 28}
          className="mx-auto max-w-none"
        >
          {nodes.map((n) => {
            const pos = coords.get(n.id);
            if (!pos) return null;
            const [x, y] = pos,
              prev = n.parent && coords.get(n.parent),
              on = n.id === current?.id;
            const label = n.path.length ? n.path.join("·") : n.label;
            const count = branches.get(n.id)?.length;
            return (
              <g key={n.id} data-focus={on || undefined}>
                <title>{n.label + " · " + label}</title>
                {prev && (
                  <>
                    <path
                      d={`M` + prev[0] + " " + (prev[1] + 12) + " L" + x + " " + (y - 12)}
                      stroke={visible.has(n.id) ? "var(--accent)" : "var(--border-strong)"}
                    />
                    <text x={x} y={y - 15} fill="var(--text-secondary)" textAnchor="middle" fontSize="10">
                      {n.edge}
                    </text>
                  </>
                )}
                <rect
                  x={x - 36}
                  y={y - 11}
                  rx={6}
                  width={72}
                  height={22}
                  fill={on ? "var(--accent)" : full.has(n.id) ? "var(--hl-green-bg)" : "var(--bg-elevated)"}
                  stroke={visible.has(n.id) ? "var(--accent)" : "var(--border-subtle)"}
                />
                <text
                  x={x}
                  y={y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fill={on ? "var(--accent-fg)" : "var(--text-primary)"}
                >
                  {full.has(n.id) ? "✓ " : ""}
                  {label.length > 10 ? "…" + label.slice(-8) : label}
                  {count && !coords.has(branches.get(n.id)![0].id) ? " +" + count : ""}
                </text>
              </g>
            );
          })}
        </svg>
      </section>
    </section>
  );
}
function SearchView({ v, x, ...p }: Props & { v: Search; x: Inputs }) {
  const current = v.stack.at(-1);
  const board =
    p.id === 52
      ? Array.from({ length: x.n }, (_, r) =>
          Array.from({ length: x.n }, (_, c) => (v.path[r] === c ? "♛" : "·")),
        )
      : x.board;
  const at: Point | undefined =
    v.at ?? (p.id === 79 && current ? [Number(current.args.r), Number(current.args.c)] : undefined);
  const candidates =
    x.candidates ??
    x.nums ??
    x.digits?.split("") ??
    x.word?.split("") ??
    (p.id === 77 ? Array.from({ length: x.n }, (_, i) => i + 1) : []);
  return (
    <>
      <section className="flex flex-wrap items-center gap-1">
        {candidates.map((item, i) => (
          <code key={i} className={cell + " " + (v.focus === i ? active : v.flags?.[i] ? done : plain)}>
            {item}
            {v.flags?.[i] ? " ✓" : ""}
          </code>
        ))}
        {v.options} <strong className="ml-auto">Path</strong>
        <code>{[22, 17].includes(p.id) ? JSON.stringify(v.path.join("")) : JSON.stringify(v.path)}</code>
      </section>
      <section className="flex items-center gap-3">
        {board && <Board data={board} at={at} conflict={v.conflict} path={v.path} />}
        <DecisionTree view={v} steps={p.steps} index={p.index} />
      </section>
      <section className="flex gap-2 overflow-x-auto whitespace-nowrap">
        {v.stack.map((f) => (
          <details key={f.id}>
            <summary className="cursor-pointer font-mono">{f.label}</summary>
            {f.status} {JSON.stringify(f.args)}
          </details>
        ))}
      </section>
      <p className="max-h-14 overflow-auto break-all rounded bg-(--hl-green-bg) p-2 font-mono">
        {p.id === 52
          ? "Boards " + (v.count ?? 0)
          : p.id === 79
            ? "Visited " + v.path.length
            : "Saved " + JSON.stringify(v.saved)}
      </p>
    </>
  );
}

function DPView({ v, x, ...p }: Props & { v: Table; x: Inputs }) {
  const ref = useRef<HTMLElement>(null);
  const [origin, setOrigin] = useState<number | null>(null);
  useLayoutEffect(() => {
    if (v.target) follow(ref.current);
  }, [v.target]);
  const board = x.grid ?? x.matrix ?? x.triangle;
  function inspect(r: number, c: number) {
    for (let k = p.index; k >= 0; k--) {
      const entry = p.steps[k].lesson?.view;
      if (entry?.type === "dp" && entry.stage === "commit" && same(entry.target, r, c)) {
        setOrigin(p.index);
        p.jump(k);
        return;
      }
    }
  }
  return (
    <>
      <p>
        {v.meaning} {v.best !== undefined && <strong>Best {JSON.stringify(v.best)}</strong>}
      </p>
      <section className="flex gap-3 overflow-auto">
        {board && (
          <section className="max-w-2/5 shrink-0">
            <strong>Input</strong>
            <Board data={board} at={v.inputAt} blocked={p.id === 63} />
          </section>
        )}
        <section ref={ref} className="max-h-48 flex-1 overflow-auto">
          <table className="mx-auto border-separate border-spacing-0.5 font-mono text-xs">
            <thead className="sticky top-0 z-10 bg-(--bg-surface)">
              <tr>
                <th>dp</th>
                {v.columns.map((c, i) => (
                  <th key={i}>{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {v.memory.map((row, r) => (
                <tr key={r}>
                  <th className="sticky left-0 bg-(--bg-surface)">{v.rows[r]}</th>
                  {row.map((value, c) => {
                    const focus = same(v.target, r, c),
                      dep = v.reads.find((d) => same(d.at, r, c));
                    if (p.id === 5 && r > c) return <td key={c} />;
                    return (
                      <td key={c}>
                        <button
                          disabled={value === null}
                          onClick={() => inspect(r, c)}
                          title={value === null ? "Unwritten" : "Go to last write"}
                          data-focus={focus || undefined}
                          className={
                            cell +
                            " w-full " +
                            (focus ? (v.stage === "commit" ? done : active) : dep ? read : plain)
                          }
                        >
                          {value === null ? "·" : String(value)}
                          {dep?.winner ? "✓" : ""}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </section>
      <section className="flex flex-wrap items-center gap-1">
        {v.reads.map((d, i) => (
          <code key={i} className="rounded bg-(--hl-orange-bg) p-1">
            {d.label} [{d.at.join(",")}] = {String(d.value)} {d.winner ? "✓" : ""} →
          </code>
        ))}
        {v.target && <strong>dp[{v.target.join(",")}]</strong>}
        {v.stage === "commit" && (
          <code>
            {String(v.before ?? "·")} → {String(v.after)}
          </code>
        )}
        {origin !== null && (
          <button
            className={control}
            onClick={() => {
              p.jump(origin);
              setOrigin(null);
            }}
          >
            Back to step {origin + 1}
          </button>
        )}
      </section>
    </>
  );
}
export function LessonView(p: Props) {
  const e = p.steps[p.index]?.lesson;
  if (!e) return null;
  const v = e.view,
    x = p.input as Inputs;
  function next(layer: boolean) {
    for (let i = p.index + 1; i < p.steps.length; i++) {
      const f = p.steps[i].lesson!;
      if (
        f.kind === "finish" ||
        (v.type === "search"
          ? layer
            ? f.kind === "output"
            : f.view.stage === "choose"
          : f.view.type === "dp" && f.view.stage === "commit" && (!layer || f.view.layer !== v.layer))
      ) {
        p.jump(i);
        return;
      }
    }
  }
  return (
    <figure
      aria-label="Algorithm trace"
      className="space-y-2 rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-3 text-xs"
    >
      <header className="flex flex-wrap items-center gap-2">
        <strong className="text-(--accent)">
          {v.type === "dp" ? v.layer || "DP" : "DFS"} · {v.stage === "other" ? e.kind : v.stage}
        </strong>
        <button className={control + " ml-auto"} onClick={() => next(false)}>
          {v.type === "dp" ? "Next cell" : "Next choice"}
        </button>
        <button className={control} onClick={() => next(true)}>
          {v.type === "dp" ? "Next layer" : "Next solution"}
        </button>
      </header>
      <p className="overflow-x-auto font-mono whitespace-nowrap">
        {Object.entries(p.input)
          .filter(([, a]) => !Array.isArray(a) || !Array.isArray(a[0]))
          .map(([k, a]) => k + " = " + JSON.stringify(a))
          .join(" · ")}
      </p>
      <figcaption role="status" className="rounded-md bg-(--accent-soft) p-2 font-semibold">
        {e.why}
      </figcaption>
      {v.type === "dp" ? <DPView {...p} v={v} x={x} /> : <SearchView {...p} v={v} x={x} />}
      {e.kind === "finish" && (
        <p className="max-h-20 overflow-auto break-all font-mono">Return {JSON.stringify(e.result)}</p>
      )}
    </figure>
  );
}
