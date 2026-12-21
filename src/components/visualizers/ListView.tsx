"use client";
import { useId, useRef, useState, useEffect } from "react";
import type { SimulationStep } from "@/engine/types";
import { nil, type Cell, type Edge, type ListView } from "@/engine/lists/model";

const colors = {
  normal: "var(--text-muted)",
  update: "var(--hl-orange)",
  extra: "var(--hl-purple)",
  active: "var(--accent)",
};
type Point = { x: number; y: number };
function route(a: Point, b: Point, field: Edge) {
  const dx = b.x - a.x,
    dy = b.y - a.y;
  if (!dy && !dx) return `M${a.x + 22},${a.y + 21} c42,43 -42,43 -35,2`;
  if (dy) {
    const sign = Math.sign(dy),
      mid = (a.y + b.y) / 2;
    return `M${a.x + 12},${a.y + sign * 22} C${a.x + 12},${mid} ${b.x - 16},${mid} ${b.x - 16},${b.y - sign * 23}`;
  }
  const sign = Math.sign(dx);
  if (Math.abs(dx) === 104 && (field === "next" || field === "prev")) {
    const y = a.y + (sign > 0 ? -5 : 6);
    return `M${a.x + sign * 32},${y} H${b.x - sign * 35}`;
  }
  const lift = 9 + Math.min(32, Math.abs(dx) / 13) + (field === "prev" ? 7 : 0);
  const anchor = sign * (field === "prev" ? 5 : 17);
  return `M${a.x + anchor},${a.y + 22} c0,${lift} ${dx - 2 * anchor},${lift} ${dx - 2 * anchor},1`;
}

function layout(view: ListView, chain?: Set<number>) {
  const rows = new Map<string, Cell[]>();
  if (chain)
    rows.set(
      "Result",
      Array.from(chain, (id) => view.cells[id]),
    );
  else
    for (const c of view.cells) {
      if (c.retired) continue;
      const row = rows.get(c.lane) ?? [];
      if (c.dummy && c.value !== "T") row.unshift(c);
      else row.push(c);
      rows.set(c.lane, row);
    }
  const coords = new Map<number, Point>();
  const labels = [...rows.keys()],
    offset = labels.length > 1 ? 66 : 0;
  const pitch = labels.length > 2 ? 106 : 124;
  let width = 0;
  Array.from(rows.values()).forEach((row, j) => {
    if (view.mode === "cache") {
      // Show recency order inside each bucket. Keep a detached node visible mid-write.
      const start = row.find((c) => c.value === "H") ?? row.find((c) => c.prev === nil);
      const rank = new Map<number, number>();
      for (let i = start?.id ?? nil; i !== nil && !rank.has(i); i = view.cells[i].next)
        rank.set(i, rank.size);
      const order = (c: Cell) => (c.value === "T" ? row.length + 1 : (rank.get(c.id) ?? 0.5));
      row.sort((a, b) => order(a) - order(b));
    }
    row.forEach((c, i) => {
      const x = offset + 45 + 104 * i;
      coords.set(c.id, { x, y: 50 + pitch * j });
      width = Math.max(width, x + 72);
    });
  });
  return { coords, labels, width, pitch, height: pitch * labels.length };
}

function pathText(view: ListView) {
  let id = view.root;
  const visited = new Set<number>(),
    path: string[] = [];
  while (id !== nil && view.cells[id]) {
    const c = view.cells[id];
    if (visited.has(id)) {
      path.push("↩ " + c.name);
      return path.join(" → ");
    }
    visited.add(id);
    path.push(c.dummy ? c.name : c.key === undefined ? c.name + "·" + c.value : "k" + c.key + "=" + c.value);
    id = c.next;
  }
  return [...path, "null"].join(" → ");
}

export function ListDiagram({ step }: { step: SimulationStep }) {
  const view = step.dataStructures.listView as ListView;
  const { cells, refs, change, focus, mode } = view;
  const name = (i: number) => cells[i]?.name ?? "null";
  const returned = new Set<number>();
  if (step.isOutputStep && Array.isArray(step.output) && mode !== "ring" && mode !== "cache") {
    for (let i = view.root; i !== nil && !returned.has(i); i = cells[i].next) returned.add(i);
  }
  const faded = (id: number) => step.isOutputStep && view.rootName === "Result" && !returned.has(id);
  const edgeLabel = (field: Edge) =>
    field === "next" ? (mode === "tree" ? "right" : mode === "ring" ? "wrap / next" : "next") : field;
  const [allocationView, toggleView] = useState<SimulationStep | null>(null);
  const canReorder = step.isOutputStep && view.rootName === "Result" && cells.length > 0;
  const showChain = canReorder && allocationView !== step;
  const { coords, width, height, labels, pitch } = layout(view, showChain ? returned : undefined);
  const ref = useRef<HTMLElement>(null);
  const [picked, select] = useState<{ step: SimulationStep; id: number } | null>(null);
  const selected = picked?.step === step ? picked.id : focus;
  const at = coords.get(selected);
  const uid = useId().replace(/[^a-z0-9]/gi, "");
  const extra =
    mode === "tree"
      ? "left"
      : mode === "cache"
        ? "prev"
        : cells.some((c) => c.random !== undefined)
          ? "random"
          : null;
  const fields: Edge[] = extra ? ["next", extra] : ["next"];
  const inspect = cells[selected];
  const links = Array.from(coords.keys())
    .flatMap((id) =>
      fields.map((field) => ({
        id,
        field,
        to: cells[id][field] ?? nil,
        changed: change?.id === id && change.field === field,
      })),
    )
    .sort((a, b) => Number(a.changed) - Number(b.changed));
  const target = selected === change?.id ? coords.get(change.to) : undefined;
  const pointX = at?.x,
    pointY = at?.y,
    endX = target?.x,
    endY = target?.y;
  useEffect(() => {
    const box = ref.current;
    if (!box || pointX === undefined || pointY === undefined) return;
    function reveal(start: number, end: number | undefined, size: number, current: number, pad: number) {
      const other = end !== undefined && Math.abs(end - start) + pad * 2 <= size ? end : start;
      const min = Math.min(start, other) - pad,
        max = Math.max(start, other) + pad;
      return min < current || max > current + size ? Math.max(0, (min + max - size) / 2) : current;
    }
    const follow = () => {
      if (box.clientWidth === 0) return;
      box.scrollLeft = reveal(pointX, endX, box.clientWidth, box.scrollLeft, 44);
      box.scrollTop = reveal(pointY, endY, box.clientHeight, box.scrollTop, 64);
    };
    follow();
    const observer = new ResizeObserver(follow);
    observer.observe(box);
    return () => observer.disconnect();
  }, [pointX, pointY, endX, endY, step]);
  const title = (id: number) =>
    name(id) +
    " · " +
    (cells[id].key !== undefined ? "key " + cells[id].key + " · " : "") +
    "value " +
    cells[id].value +
    " · " +
    fields.map((k) => edgeLabel(k) + " → " + name(cells[id][k] ?? nil)).join(" · ");
  return (
    <article aria-label="Linked list trace" className="min-w-0 space-y-2 text-sm text-[var(--text-primary)]">
      <header aria-live="polite" className="space-y-1">
        <p className="flex flex-wrap items-center gap-2">
          <strong className="font-semibold">{step.operation}</strong>
          {step.conditionResult !== undefined && (
            <code className="rounded bg-[var(--accent-soft)] px-2 text-xs text-[var(--accent)]">
              {String(step.conditionResult)}
            </code>
          )}
          {change && (
            <code className="rounded bg-[var(--hl-orange-bg)] px-2 text-xs font-medium text-[var(--text-primary)]">
              {name(change.from)} → {name(change.to)}
            </code>
          )}
        </p>
        <p className="text-[var(--text-secondary)]">{step.explanation}</p>
      </header>
      {step.isOutputStep && (
        <p className="max-h-24 overflow-auto rounded-md bg-[var(--hl-green-bg)] px-3 py-2 font-mono break-all">
          <strong>Output </strong>
          {JSON.stringify(step.output)}
        </p>
      )}
      <section className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)]">
        <header className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 pt-2 text-xs text-[var(--text-muted)]">
          <strong className="font-medium">
            {showChain
              ? "Result chain"
              : mode === "ring"
                ? "Slot order"
                : mode === "index"
                  ? "Index graph"
                  : mode === "tree"
                    ? "Tree links"
                    : "Node links"}
          </strong>
          <small className="text-xs">→ {edgeLabel("next")}</small>
          {extra && <small className="text-xs text-[var(--hl-purple)]">⇢ {extra}</small>}
          {change && <small className="text-xs font-semibold text-[var(--hl-orange)]">● write</small>}
          {canReorder ? (
            <button
              type="button"
              className="ml-auto cursor-pointer text-xs font-semibold text-[var(--accent)] hover:underline"
              onClick={() => {
                select(null);
                toggleView(showChain ? step : null);
              }}
            >
              {showChain ? "Show all nodes" : "Show result chain"}
            </button>
          ) : (
            <small className="ml-auto text-xs">Select a node</small>
          )}
        </header>
        <section ref={ref} aria-label="Scrollable node diagram" className="max-h-80 overflow-auto">
          {coords.size === 0 ? (
            <p className="py-8 text-center font-mono text-[var(--text-muted)]">∅ &nbsp; null</p>
          ) : (
            <svg
              width={width}
              height={height}
              className="mx-auto block max-w-none font-mono"
              role="group"
              aria-label="Pointer graph"
            >
              <defs>
                {Object.entries(colors).map(([k, color]) => (
                  <marker
                    key={k}
                    id={uid + k}
                    viewBox="0 0 8 8"
                    refX="7"
                    refY="4"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M0 0 L8 4 L0 8 Z" fill={color} />
                  </marker>
                ))}
              </defs>
              {labels.length > 1 &&
                labels.map((s, i) => (
                  <text key={s} x="8" y={54 + pitch * i} fontSize="11" fill={colors.normal}>
                    {s}
                  </text>
                ))}
              {links.map(({ id, field, to, changed }) => {
                const a = coords.get(id)!,
                  b = coords.get(to);
                const tint = changed
                  ? "update"
                  : field !== "next"
                    ? "extra"
                    : picked?.step === step && selected === id
                      ? "active"
                      : "normal";
                return b ? (
                  <path
                    key={id + field}
                    d={route(a, b, field)}
                    fill="none"
                    markerEnd={`url(#${uid + tint})`}
                    opacity={faded(id) ? 0.3 : 1}
                    stroke={colors[tint]}
                    strokeDasharray={field !== "next" ? "5 4" : undefined}
                    strokeWidth={changed ? 2.7 : 1.7}
                  >
                    <title>
                      {name(id)}.{edgeLabel(field)} → {name(to)}
                    </title>
                  </path>
                ) : field === "next" ? (
                  <text
                    key={id + field}
                    x={a.x + 37}
                    y={a.y - 1}
                    fill={colors[tint]}
                    fontWeight="600"
                    fontSize="13"
                  >
                    ∅
                  </text>
                ) : null;
              })}
              {Array.from(coords, ([id, { x, y }]) => {
                const node = cells[id],
                  aliases = Object.keys(refs).filter((k) => refs[k] === id);
                const label =
                  step.isOutputStep && returned.has(id) && id === view.root ? "head" : aliases.join(" · ");
                const active = id === selected,
                  updated = change?.id === id;
                const border = updated
                  ? colors.update
                  : active || aliases.length
                    ? colors.active
                    : "var(--border-strong)";
                return (
                  <g
                    key={id}
                    transform={`translate(${x} ${y})`}
                    opacity={faded(id) && !active ? 0.48 : 1}
                    role="button"
                    aria-label={title(id) + (label ? " · " + label : "")}
                    aria-pressed={active}
                    tabIndex={0}
                    className="cursor-pointer"
                    onClick={() => select({ step, id })}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        select({ step, id });
                      }
                    }}
                  >
                    <title>{title(id)}</title>
                    <rect
                      x="-31"
                      y="-21"
                      width="62"
                      height="42"
                      rx="8"
                      fill={
                        updated ? "var(--hl-orange-bg)" : active ? "var(--accent-tint)" : "var(--bg-surface)"
                      }
                      stroke={border}
                      strokeDasharray={node.dummy ? "4 3" : undefined}
                      strokeWidth={updated || active ? 2.4 : 1.4}
                    />
                    <g textAnchor="middle">
                      <text y="-30" fontWeight="600" fontSize="11" fill={colors.active}>
                        {label.length > 14 ? aliases[0] + " +" + (aliases.length - 1) : label}
                      </text>
                      <text
                        y="-7"
                        textLength={
                          node.name.length + (node.key === undefined ? 0 : String(node.key).length + 4) > 9
                            ? 54
                            : undefined
                        }
                        lengthAdjust="spacingAndGlyphs"
                        fontSize="10"
                        fill="var(--text-secondary)"
                      >
                        {node.name}
                        {node.key !== undefined ? " · k" + node.key : ""}
                      </text>
                      <text
                        y="12"
                        fontSize={String(node.value).length > 6 ? 9 : 16}
                        fontWeight="700"
                        fill="var(--text-primary)"
                        textLength={String(node.value).length > 9 ? 54 : undefined}
                        lengthAdjust="spacingAndGlyphs"
                      >
                        {node.value}
                      </text>
                    </g>
                  </g>
                );
              })}
            </svg>
          )}
        </section>
        <footer className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--border-subtle)] px-3 py-2 font-mono text-xs">
          {inspect && at ? (
            <>
              <strong>
                {name(selected)} {inspect.key !== undefined ? "· key " + inspect.key : ""}
              </strong>
              {fields.map((k) => {
                const i = inspect[k] ?? nil;
                return (
                  <button
                    type="button"
                    key={k}
                    disabled={i === nil}
                    onClick={() => select({ step, id: i })}
                    className="text-[var(--accent)] enabled:cursor-pointer enabled:hover:underline disabled:text-[var(--text-muted)]"
                  >
                    {edgeLabel(k)} → {name(i)}
                  </button>
                );
              })}
            </>
          ) : (
            <small className="text-xs text-[var(--text-muted)]">∅ means null</small>
          )}
          {picked?.step === step && (
            <button
              type="button"
              className="ml-auto cursor-pointer text-[var(--accent)]"
              onClick={() => select(null)}
            >
              Follow trace
            </button>
          )}
        </footer>
      </section>
      <section
        aria-label="Pointer positions and variables"
        className="flex flex-wrap gap-1.5 font-mono text-xs"
      >
        {Object.entries(step.variables).map(([key, value]) => (
          <button
            type="button"
            className={`rounded-md border px-2 py-1 enabled:cursor-pointer enabled:hover:underline ${step.changedKeys?.includes(key) ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]" : "border-[var(--border-subtle)] text-[var(--text-secondary)]"}`}
            key={key}
            disabled={!coords.has(refs[key])}
            onClick={() => select({ step, id: refs[key] })}
          >
            {key} = {String(value)}
          </button>
        ))}
      </section>
      <dl className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-xs">
        {mode !== "ring" && (view.root !== nil || labels.length <= 1) && (
          <>
            <dt className="text-[var(--text-muted)]">{view.rootName}</dt>
            <dd className="overflow-x-auto pb-1 font-mono whitespace-nowrap">{pathText(view)}</dd>
          </>
        )}
        {Object.entries(view.notes).map(([k, v]) => (
          <Note key={k} label={k} value={v} />
        ))}
      </dl>
    </article>
  );
}
function Note({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-[var(--text-muted)]">{label}</dt>
      <dd className="overflow-x-auto pb-1 font-mono whitespace-pre">{value}</dd>
    </>
  );
}
