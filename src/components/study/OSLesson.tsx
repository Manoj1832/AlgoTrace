"use client";
import { useState } from "react";
import {
  ArrowRight,
  Car,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Lightbulb,
  Code2,
  Monitor,
  Terminal,
  Keyboard,
  Cpu,
  HardDrive,
  MousePointerClick,
  Database,
  Folder,
  FileText,
  MemoryStick,
  Network,
  Layers,
  Printer,
  Lock,
  Clock,
  CheckCircle2,
  Activity,
  Workflow,
  Users,
  Server,
  Play,
  Pause,
  Download,
  BookOpen,
  Box,
  type LucideIcon,
} from "lucide-react";
import lessons from "./os.json";
import { schedule, pages, sequence, locking } from "./os-models";

const active = "border-(--accent) bg-(--accent-soft) text-(--accent)";
const passive = "border-(--border-subtle) bg-(--bg-base)";
const control =
  "inline-flex items-center justify-center rounded-lg border border-(--border-strong) p-2 text-sm font-medium hover:bg-(--bg-hover) disabled:opacity-40";
const choices: Record<number, string[]> = {
  19: ["P1 first", "P2 first"],
  21: ["FCFS", "SJF"],
  41: ["Opposite order", "A before B"],
  42: ["FIFO", "LRU"],
};
const illustrations: Record<number, LucideIcon[]> = {
  0: [Terminal, Cpu, Monitor],
  1: [Keyboard, Activity, Lock],
  2: [Database, Clock, Cpu],
  3: [Layers, Cpu, CheckCircle2],
  5: [MousePointerClick, Monitor, HardDrive],
  6: [Folder, Layers, Terminal],
  8: [Cpu, Download, Terminal],
  9: [FileText, MemoryStick, Play],
  10: [Activity, Clock, CheckCircle2],
  11: [Database, Lock, Database],
  12: [MemoryStick, Download, Monitor],
  13: [HardDrive, MemoryStick, HardDrive],
  14: [MemoryStick, FileText, FileText],
  15: [Monitor, Keyboard, Cpu],
  16: [Monitor, Activity, Lock],
  17: [Keyboard, FileText, HardDrive],
  20: [FileText, FileText, Play],
  22: [BookOpen, MemoryStick, Cpu],
  23: [Layers, Download, Download],
  24: [Download, Cpu, Network],
  25: [Server, Activity, Server],
  26: [Cpu, Cpu, Workflow],
  27: [Server, Network, FileText],
  28: [Workflow, Pause, CheckCircle2],
  29: [Layers, Pause, CheckCircle2],
  30: [Clock, Clock, Play],
  31: [Box, Download, Printer],
  32: [Terminal, Cpu, FileText],
  33: [Layers, Box, Workflow],
  34: [Layers, Box, Activity],
  35: [Cpu, MemoryStick, Cpu],
  36: [Users, Users, Users],
  37: [Download, Cpu, Play],
  38: [Terminal, Folder, Cpu],
  39: [Box, Workflow, Lock],
  43: [FileText, Layers, Printer],
};
function Diagram({ id, step, go }: { id: number; step: number; go: (n: number) => void }) {
  if (id === 40) {
    return (
      <section className="mx-auto max-w-sm space-y-1 text-xs">
        <p className="text-right text-(--text-muted)">Higher addresses</p>
        {(
          [
            ["Stack", "local, pointer p", 1],
            ["Heap", "block addressed by p", 2],
            ["Data / BSS", "global variables", 0],
            ["Text", "instructions of main", 0],
          ] as const
        ).map(([label, value, i]) => (
          <button
            key={label}
            aria-pressed={step === i}
            onClick={() => go(i)}
            className={
              "flex w-full items-center justify-between rounded-lg border px-3 py-2 " +
              (step === i ? active : passive)
            }
          >
            <b>{label}</b>
            <code>{value}</code>
          </button>
        ))}
        <p className="text-right text-(--text-muted)">Lower addresses · simplified</p>
      </section>
    );
  }
  if (id === 18) {
    return (
      <section className="mx-auto max-w-lg">
        <svg
          viewBox="0 0 326 152"
          className="w-full"
          role="img"
          aria-label="New to ready, dispatched to running, then exit or block. Preemption and I/O completion return tasks to ready."
        >
          <defs>
            <marker
              id="os-arrow"
              viewBox="0 0 10 10"
              markerWidth="6"
              markerHeight="6"
              refX="9"
              refY="5"
              orient="auto"
            >
              <path d="M0 0L10 5L0 10Z" fill="var(--text-muted)" />
            </marker>
          </defs>
          {[
            "M45 59H60",
            "M124 59H177",
            "M244 59H278",
            "M209 45V22H92V45",
            "M210 73V128H187",
            "M119 128H92V73",
          ].map((d) => (
            <path
              key={d}
              d={d}
              markerEnd="url(#os-arrow)"
              strokeWidth="1.4"
              stroke="var(--text-muted)"
              fill="none"
            />
          ))}
          <g textAnchor="middle" fill="var(--text-secondary)" fontSize="10">
            <text x="150" y="14">
              Time slice ends
            </text>
            <text x="150" y="52">
              Dispatch
            </text>
            <text x="50" y="106">
              I/O done
            </text>
            <text x="252" y="106">
              Wait for I/O
            </text>
          </g>
          {(
            [
              ["New", 1, 45, 44],
              ["Ready", 60, 45, 64],
              ["Running", 177, 45, 67],
              ["Exit", 278, 45, 47],
              ["Waiting", 119, 114, 68],
            ] as const
          ).map(([label, x, y, w]) => {
            const selected = lessons[id].labels[step] === label;
            return (
              <g key={label}>
                <rect
                  x={x}
                  y={y}
                  width={w}
                  height={28}
                  rx={6}
                  fill={selected ? "var(--accent)" : "var(--bg-elevated)"}
                />
                <text
                  x={x + w / 2}
                  y={y + 18}
                  fill={selected ? "var(--accent-fg)" : "var(--text-primary)"}
                  fontWeight="600"
                  fontSize="11"
                  textAnchor="middle"
                >
                  {label}
                </text>
              </g>
            );
          })}
        </svg>
      </section>
    );
  }
  if (id === 4) {
    const blocks = [
      ["ABCD", "EFGH", "IJKL"],
      ["ABCP", "DEPF", "GPHI"],
      ["ABPQ", "CPQD", "PQEF"],
    ][step];
    return (
      <section className="space-y-3">
        <section className="flex gap-2">
          {lessons[id].labels.map((label, i) => (
            <button
              key={label}
              onClick={() => go(i)}
              aria-pressed={step === i}
              className={
                "flex-1 rounded-lg border p-2 text-xs font-semibold " + (step === i ? active : passive)
              }
            >
              {label}
            </button>
          ))}
        </section>
        <section className="grid grid-cols-4 gap-2 text-center text-xs">
          {[0, 1, 2, 3].map((disk) => (
            <section key={disk} className="space-y-1">
              <strong>Disk {disk + 1}</strong>
              {blocks.map((row) => (
                <p
                  key={row}
                  className={
                    "rounded-md border py-1 font-mono " + ("PQ".includes(row[disk]) ? active : passive)
                  }
                >
                  {row[disk]}
                </p>
              ))}
            </section>
          ))}
        </section>
        <p className="text-xs text-(--text-secondary)">
          Each row is one stripe. Letters A–L represent data. P and Q represent parity.
        </p>
      </section>
    );
  }
  if (id === 7) {
    const spaces = [
      ["Free", "Free", "Free"],
      ["Car 1", "Car 2", "Car 3"],
      ["Car 4", "Car 2", "Car 3"],
    ][step];
    return (
      <section className="space-y-3">
        <section className="grid grid-cols-3 gap-2">
          {spaces.map((car, index) => (
            <section
              key={index}
              className={
                "rounded-xl border p-3 text-center text-xs font-semibold " +
                (car === "Free" ? passive : active)
              }
            >
              <Car className={"mx-auto mb-1 " + (car === "Free" ? "opacity-20" : "")} />
              {car}
            </section>
          ))}
        </section>
        <p className="text-center text-xs">
          Permits available <b>{spaces.filter((s) => s === "Free").length}</b> ·{" "}
          {["No waiting cars", "Car 4 blocked", "Car 1 left, Car 4 admitted"][step]}
        </p>
      </section>
    );
  }
  const comparison = [1, 2, 15, 16, 26, 33, 34, 39].includes(id);
  return (
    <section className="flex gap-1 sm:gap-3">
      {lessons[id].labels.map((label, i) => {
        const Icon = illustrations[id][i];
        return (
          <section key={label} className="flex min-w-0 flex-1 items-center gap-1 sm:gap-3">
            {i > 0 && !comparison && <ArrowRight size={16} className="shrink-0 text-(--text-muted)" />}
            <button
              onClick={() => go(i)}
              aria-pressed={step === i}
              className={
                "flex min-h-24 min-w-0 flex-1 flex-col items-center justify-center gap-2 rounded-xl border p-1 text-xs font-semibold wrap-anywhere sm:text-sm " +
                (step === i ? active : passive)
              }
            >
              <Icon size={21} />
              {label}
            </button>
          </section>
        );
      })}
    </section>
  );
}
function cpuExample(id: number, alternate: boolean, step: number, go: (n: number) => void) {
  const slots = schedule(
    id === 19 ? [24, 3, 3] : [6, 8, 7, 3],
    alternate ? (id === 19 ? "Rotate" : "SJF") : "FCFS",
  );
  const job = slots[step],
    last = slots.at(-1)!;
  return {
    count: slots.length,
    visual: (
      <section className="space-y-3">
        <p className="text-xs text-(--text-secondary)">
          All arrive at 0 ms ·{" "}
          {id === 19 ? "P1 = 24, P2 = 3, P3 = 3 ms" : "P1 = 6, P2 = 8, P3 = 7, P4 = 3 ms"}
        </p>
        <svg className="w-full" viewBox="0 0 400 55" role="img" aria-label="CPU timeline in milliseconds">
          {slots.map((s, i) => {
            const x = 10 + (s.start / last.end) * 376,
              width = (s.burst / last.end) * 376;
            return (
              <g key={s.name}>
                <rect
                  x={x}
                  y={1}
                  height={32}
                  width={width - 2}
                  rx={4}
                  fill={i === step ? "var(--accent)" : i < step ? "var(--accent-tint)" : "var(--bg-elevated)"}
                />
                <text
                  x={x + width / 2 - 1}
                  y={21}
                  textAnchor="middle"
                  fill={i === step ? "var(--accent-fg)" : "var(--text-primary)"}
                  fontSize={12}
                >
                  {s.name}
                </text>
                <text x={x} y={48} textAnchor="middle" fill="currentColor" fontSize={11}>
                  {s.start}
                </text>
              </g>
            );
          })}
          <text x={386} y={48} textAnchor="middle" fill="currentColor" fontSize={11}>
            {last.end}
          </text>
        </svg>
        <section className="flex gap-1">
          {slots.map((slot, i) => (
            <button
              key={slot.name}
              aria-pressed={step === i}
              onClick={() => go(i)}
              className={"flex-1 rounded-lg border p-2 text-xs " + (i === step ? active : passive)}
            >
              {slot.name}
              <strong className="block">{slot.start} ms wait</strong>
            </button>
          ))}
        </section>
      </section>
    ),
    text:
      job.name +
      " runs from " +
      job.start +
      " to " +
      job.end +
      " ms after waiting " +
      job.start +
      " ms. " +
      (step === slots.length - 1 ? "Average wait" : "Average so far") +
      " = " +
      Number(job.average.toFixed(2)) +
      " ms.",
  };
}
function pageExample(alternate: boolean, step: number, go: (n: number) => void) {
  const policy = alternate ? "LRU" : "FIFO";
  const rows = [3, 4].map((n) => pages(sequence, n, policy)[step]);
  return {
    count: sequence.length,
    visual: (
      <section className="space-y-3">
        <p className="text-xs text-(--text-muted)">Reference sequence · select an access</p>
        <section className="grid grid-cols-6 gap-1 sm:grid-cols-12">
          {sequence.map((p, i) => (
            <button
              key={i}
              aria-label={`Access ${i + 1}, page ${p}`}
              aria-pressed={step === i}
              onClick={() => go(i)}
              className={"rounded-md border py-2 font-mono text-sm " + (i === step ? active : passive)}
            >
              {p}
            </button>
          ))}
        </section>
        {rows.map((row) => (
          <section key={row.frames.length} className="flex items-center gap-2 text-xs sm:gap-4">
            <strong>{row.frames.length} frames</strong>
            <section className="grid flex-1 grid-cols-4 gap-1">
              {row.frames.map((v, i) => (
                <strong
                  key={i}
                  className={
                    "rounded-lg border py-2 text-center font-mono text-sm " +
                    (v === row.page ? active : passive)
                  }
                >
                  {v ?? "–"}
                </strong>
              ))}
            </section>
            <p className="w-16 text-right">
              {row.hit ? "Hit" : "Fault"}
              <b className="block">{row.faults} total</b>
            </p>
          </section>
        ))}
      </section>
    ),
    text:
      step === sequence.length - 1
        ? `${policy} finishes with ${rows[0].faults} vs ${rows[1].faults} faults. ${alternate ? "LRU avoids the anomaly here." : "The extra frame caused one more fault."}`
        : `Page ${sequence[step]} · ` +
          rows
            .map(
              (row) =>
                row.frames.length +
                " frames " +
                (row.hit ? "hit" : row.evicted === null ? "fill a free slot" : "evict page " + row.evicted),
            )
            .join(". ") +
          ".",
  };
}
function lockExample(alternate: boolean, step: number) {
  const events = locking(alternate),
    state = events[step];
  return {
    count: events.length,
    visual: (
      <section>
        <section className="grid grid-cols-2 gap-3">
          {["T1", "T2"].map((thread, i) => {
            const held = Object.keys(state.owner).filter((lock) => state.owner[lock] === thread);
            return (
              <section
                key={thread}
                className={
                  "rounded-xl border p-3 text-sm " +
                  (state.cycle ? "border-(--hl-red) bg-(--hl-red-bg)" : passive)
                }
              >
                <h3 className="flex items-center gap-2 font-bold">
                  <Lock size={15} />
                  {thread}
                </h3>
                <p className="mt-2">{held.length ? "Holds " + held.join(" + ") : "No locks"}</p>
                <p className="mt-1 text-xs font-medium">
                  {state.pc[i] === 3
                    ? "Finished"
                    : state.waiting[i]
                      ? state.owner[state.waiting[i]]
                        ? "Waits for " + state.waiting[i]
                        : "Ready for " + state.waiting[i]
                      : "Running or ready"}
                </p>
              </section>
            );
          })}
        </section>
        <p className="mt-3 text-center font-mono text-xs font-medium">
          {state.cycle
            ? "T1 → B → T2 → A → T1"
            : alternate
              ? "T1 and T2 both request A → B"
              : "T1 requests A → B · T2 requests B → A"}
        </p>
      </section>
    ),
    text: state.message,
  };
}
export function OSLesson({ id }: { id: number }) {
  const item = lessons[id];
  const [step, go] = useState(0);
  const [variant, setVariant] = useState(0);
  const demo =
    id === 19 || id === 21
      ? cpuExample(id, !!variant, step, go)
      : id === 41
        ? lockExample(!!variant, step)
        : id === 42
          ? pageExample(!!variant, step, go)
          : {
              count: 3,
              text: item.steps[step],
              visual: <Diagram id={id} step={step} go={go} />,
            };
  const end = step === demo.count - 1;
  return (
    <>
      <figure className="space-y-4 rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-4 sm:p-5">
        <figcaption className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">
          <strong className="inline-flex items-center gap-2">
            <Workflow size={18} className="shrink-0 text-(--accent)" />
            {item.example}
          </strong>
          {choices[id] && (
            <section className="flex gap-1">
              {choices[id].map((choice, i) => (
                <button
                  key={choice}
                  aria-pressed={variant === i}
                  className={"rounded-lg border px-3 py-2 text-xs " + (variant === i ? active : passive)}
                  onClick={() => {
                    setVariant(i);
                    go(0);
                  }}
                >
                  {choice}
                </button>
              ))}
            </section>
          )}
        </figcaption>
        {demo.visual}
        <section className="flex flex-wrap items-center gap-2 border-t border-(--border-subtle) pt-3 sm:gap-3">
          <strong className="font-mono text-xs text-(--accent)">
            {step + 1} / {demo.count}
          </strong>
          <p
            className="order-last min-h-10 w-full text-sm leading-5 sm:order-none sm:flex-1"
            aria-live="polite"
          >
            {demo.text}
          </p>
          <button
            className={control + " ml-auto"}
            disabled={!step}
            onClick={() => go(step - 1)}
            aria-label="Previous example step"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            className={control}
            onClick={() => go(end ? 0 : step + 1)}
            aria-label={end ? "Restart example" : "Next example step"}
          >
            {end ? <RotateCcw size={16} /> : <ChevronRight size={16} />}
          </button>
        </section>
      </figure>
      <aside className="flex items-start gap-2 text-sm leading-6 text-(--text-secondary)">
        <Lightbulb size={18} className="mt-1 shrink-0 text-(--accent)" />
        <p>
          <strong>Interview tip</strong> · {item.tip}
        </p>
      </aside>
      {item.reference && (
        <details className="rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-4 text-sm">
          <summary className="cursor-pointer font-semibold">
            {
              [
                "OS functions",
                "OS types",
                "RAID comparison",
                "IPC options",
                "Scheduling policies",
                "The four Coffman conditions",
              ][[0, 2, 4, 12, 21, 41].indexOf(id)]
            }
          </summary>
          <dl className="mt-3">
            {item.reference.map(([key, value]) => (
              <section className="grid gap-1 border-t border-(--border-subtle) py-2 sm:grid-cols-4" key={key}>
                <dt className="font-semibold">{key}</dt>
                <dd className="text-(--text-secondary) sm:col-span-3">{value}</dd>
              </section>
            ))}
          </dl>
        </details>
      )}
      {item.code && (
        <details className="overflow-hidden rounded-xl border border-(--border-subtle) bg-(--bg-surface) text-sm">
          <summary className="cursor-pointer p-4 font-semibold">
            <Code2 className="mx-1 inline" size={16} /> C example &amp; output
          </summary>
          <pre className="overflow-x-auto bg-(--bg-elevated) p-4 text-xs leading-5">{item.code}</pre>
          <footer className="space-y-2 p-4">
            <strong>Output · GCC on Linux</strong>
            <pre className="overflow-auto">{item.output}</pre>
            <p className="text-xs text-(--text-muted)">
              Compile with <code>gcc example.c -pthread -o example</code>
            </p>
          </footer>
        </details>
      )}
    </>
  );
}
