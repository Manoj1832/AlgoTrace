"use client";

import { useLayoutEffect, useRef } from "react";
import type { Range, StringFrame, StringRow } from "@/engine/simulation/stringPrograms.mjs";

const within = (range: Range | null, i: number) => !!range && range[0] <= i && i < range[1];
const glyph = (c: string) => (c === " " ? "␣" : c === "\t" ? "⇥" : c === "\n" ? "↵" : c);
const display = (value: string | number) =>
  value === "" ? '""' : String(value).split("").map(glyph).join("");

// Shared horizontal scroll keeps the needle aligned with the source, even on a narrow screen.
function Track({ row, compact, pinned }: { row: StringRow; compact: boolean; pinned: boolean }) {
  const marks = Object.entries(row.marks);
  const indices = Array.from({ length: row.text.length }, (_, i) => i);
  if (marks.some(([, at]) => at === -1)) indices.unshift(-1);
  if (!row.text.length || marks.some(([, at]) => at === row.text.length)) indices.push(row.text.length);
  const selected = new Set(row.selected);
  return (
    <section
      className={
        `flex w-max min-w-full items-center gap-1 bg-(--bg-surface) py-1 ` +
        (pinned ? "sticky top-0 z-10" : "")
      }
    >
      <strong className="sticky left-0 z-10 w-20 shrink-0 bg-(--bg-surface) py-1 text-xs text-(--text-secondary)">
        {row.label}
      </strong>
      <ol aria-label={row.label} className="flex items-start gap-1">
        {Array.from({ length: row.offset }, (_, i) => (
          <li aria-hidden key={-i - 2} className="w-9" />
        ))}
        {indices.map((i) => {
          const labels = marks.filter(([, at]) => i === at).map(([name]) => name);
          const hot = within(row.hot, i);
          const inSpan = within(row.span, i) || selected.has(i);
          const boundary = i < 0 || i >= row.text.length;
          const color = hot
            ? "border-(--hl-orange) bg-(--hl-orange-bg)"
            : inSpan
              ? "border-(--hl-green) bg-(--hl-green-bg)"
              : labels.length
                ? "border-(--accent) bg-(--accent-soft)"
                : "border-(--border-subtle) bg-(--bg-base)";
          return (
            <li
              key={i}
              data-focus={hot || labels.length ? "yes" : undefined}
              data-index={i}
              className="flex w-9 flex-col items-center font-mono"
            >
              {!compact && <small className="text-xs text-(--text-muted)">{i}</small>}
              <code
                title={boundary ? "Boundary" : JSON.stringify(row.text[i])}
                className={`grid h-8 w-full place-items-center rounded-md border font-bold ` + color}
              >
                {boundary ? <small>{!row.text ? "ε" : i < 0 ? "←" : "end"}</small> : glyph(row.text[i])}
              </code>
              {!compact && (
                <strong className="min-h-4 whitespace-nowrap text-xs text-(--accent)">
                  {labels.join("·")}
                </strong>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Tracks({ rows, compact }: { rows: StringRow[]; compact: boolean }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !rows.length) return;
    const cells = el.querySelectorAll<HTMLElement>('[data-focus="yes"]');
    const target = cells[cells.length - 1];
    if (!target) {
      el.scrollLeft = 0;
      el.scrollTop = 0;
      return;
    }
    const bounds = el.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    const label = el.querySelector("strong")?.clientWidth ?? 0;
    if (rect.right > bounds.right || rect.left < bounds.left + label) {
      el.scrollLeft += rect.left - bounds.left - (el.clientWidth + label) / 2;
    }
    const top = compact ? (el.firstElementChild?.clientHeight ?? 0) : 0;
    if (rect.bottom > bounds.bottom || rect.top < bounds.top + top) {
      el.scrollTop += rect.bottom - bounds.bottom;
    }
  }, [rows, compact]);
  return (
    <section ref={ref} tabIndex={0} aria-label="Indexed characters" className="max-h-60 overflow-auto">
      {rows.map((row, i) => (
        <Track key={row.label} row={row} compact={compact && i > 0} pinned={compact && i === 0} />
      ))}
    </section>
  );
}

function Counters({ aux }: { aux: NonNullable<StringFrame["aux"]> }) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const box = ref.current;
    if (aux.active < 0) return;
    const target = box?.querySelector("tr[aria-current=true]");
    if (!box || !target) return;
    const outer = box.getBoundingClientRect();
    const rect = target.getBoundingClientRect();
    if (
      rect.bottom > outer.bottom ||
      rect.top < outer.top + (box.querySelector("thead")?.clientHeight ?? 0)
    ) {
      box.scrollTop += rect.top - outer.top - box.clientHeight / 2;
    }
  }, [aux]);
  return (
    <section
      aria-label={aux.title}
      ref={ref}
      className="max-h-36 overflow-auto rounded-md border border-(--border-subtle)"
    >
      <table className="w-full text-left text-xs">
        <thead className="sticky top-0 bg-(--bg-elevated) text-(--text-secondary)">
          <tr>
            {aux.cols.map((label, i) => (
              <th key={label} className="px-2 py-1">
                {i === 0 ? aux.title + " · " : ""}
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="font-mono">
          {!aux.items.length && (
            <tr>
              <td className="p-2 text-(--text-muted)" colSpan={aux.cols.length}>
                Empty
              </td>
            </tr>
          )}
          {aux.items.map((items, i) => (
            <tr
              key={i}
              aria-current={i === aux.active}
              className={i === aux.active ? "bg-(--hl-orange-bg) font-bold" : ""}
            >
              {items.map((x, j) => (
                <td key={j} className="break-all px-2 py-1">
                  {j === 0 ? display(x) : x}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function StringVisualizer({ frame }: { frame: StringFrame }) {
  const start = frame.rows[0].label === "s" ? 1 : 0;
  const words = frame.rows.slice(start, start + frame.wordCount);
  const columns = frame.layout === "columns";
  const tracks = frame.layout === "words" ? frame.rows.filter((r) => !words.includes(r)) : frame.rows;
  const list = useRef<HTMLOListElement>(null);
  useLayoutEffect(() => {
    if (frame.layout !== "words") return;
    const box = list.current;
    const active = box?.querySelector("li[aria-current=true]");
    if (!box || !active) return;
    const outer = box.getBoundingClientRect();
    const rect = active.getBoundingClientRect();
    if (rect.bottom > outer.bottom || rect.top < outer.top) {
      box.scrollTop += rect.top - outer.top;
    }
  }, [frame]);
  const saved = frame.kind === "finish" ? frame.result : frame.working;
  const active = tracks[0]?.span;
  const text = tracks[0]?.text ?? "";
  return (
    <figure
      aria-label="String trace"
      className="min-w-0 space-y-2 rounded-lg border border-(--border-subtle) bg-(--bg-surface) p-3 text-(--text-primary)"
    >
      <figcaption className="flex flex-wrap items-center gap-2 text-xs">
        <strong className="rounded bg-(--accent-soft) px-2 py-1 capitalize text-(--accent)">
          {frame.kind}
        </strong>
        <code className="font-bold">{frame.anchor}</code>
        <small className="ml-auto rounded bg-(--hl-orange-bg) px-2 py-1 text-xs">Inspect</small>
        <small className="rounded bg-(--hl-green-bg) px-2 py-1 text-xs">Selected</small>
        {frame.rows.some((r) => r.text.includes(" ")) && <small className="text-xs">␣ Space</small>}
      </figcaption>
      {tracks.length > 0 && <Tracks rows={tracks} compact={columns} />}
      {!columns && words.length > 0 && (
        <ol
          ref={list}
          aria-label="Input words"
          className="flex max-h-28 flex-wrap gap-1 overflow-auto font-mono text-xs"
        >
          {words.map((word, i) => (
            <li
              key={word.label}
              title={word.label}
              aria-current={!!word.span}
              className={
                `break-all rounded border px-2 py-1 ` +
                (word.span ? "border-(--hl-orange) bg-(--hl-orange-bg)" : "border-(--border-subtle)")
              }
            >
              <small className="mr-1 text-(--text-muted)">{i}</small>
              {display(word.text)}
            </li>
          ))}
        </ol>
      )}
      {active && (
        <p className="truncate font-mono text-xs" title={JSON.stringify(text.slice(...active))}>
          {columns ? "Prefix" : "Range"} [{active[0]}, {active[1]}) ={" "}
          {JSON.stringify(text.slice(...active))}
        </p>
      )}
      {frame.aux && <Counters aux={frame.aux} />}
      {saved !== undefined && (
        <footer className="max-h-24 overflow-auto break-all rounded bg-(--hl-green-bg) px-2 py-1.5 font-mono text-xs">
          <strong>{frame.kind === "finish" ? "Return" : "Saved"}</strong> {JSON.stringify(saved)}
        </footer>
      )}
    </figure>
  );
}
