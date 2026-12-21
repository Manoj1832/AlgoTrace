"use client";
import { SpeakButton } from "./SpeakButton";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  MessageCircle,
  ExternalLink,
  SlidersHorizontal,
  Network,
  Router,
  Monitor,
  Server,
  Layers,
  Cable,
  Radio,
  Clock,
  ShieldCheck,
  Globe,
  Workflow,
  Activity,
  Database,
  Send,
  CheckCircle2,
  type LucideIcon,
} from "lucide-react";
import type lessons from "./cn.json";
import { handshake, flight, bdp, routes, linkDelay, subnet, slide } from "./network-models";

type Lesson = (typeof lessons)[number];
type Control = [label: string, initial: number, min: number, max: number, increment: number];
const settings: Record<number, Control[]> = {
  9: [
    ["Client SEQ", 100, 0, 1000, 10],
    ["Server SEQ", 500, 0, 1000, 10],
  ],
  15: [
    ["cwnd (KB)", 18, 1, 64, 1],
    ["rwnd (KB)", 12, 1, 64, 1],
    ["In flight (KB)", 8, 0, 64, 1],
  ],
  22: [
    ["Rate (Mbps)", 100, 10, 1000, 10],
    ["RTT (ms)", 40, 5, 200, 5],
  ],
  25: [
    ["Cost A–B", 2, 1, 10, 1],
    ["Cost B–C", 3, 1, 10, 1],
    ["Cost A–C", 9, 1, 20, 1],
  ],
  38: [["IPv4 prefix length", 25, 24, 30, 1]],
  57: [
    ["RTT (ms)", 80, 10, 200, 10],
    ["Sequential requests", 3, 1, 10, 1],
  ],
  58: [
    ["Packet (bytes)", 1500, 100, 1500, 100],
    ["Rate (Mbps)", 100, 10, 500, 10],
    ["Distance (km)", 200, 10, 2000, 10],
  ],
  70: [["Next expected byte (ACK)", 2001, 1, 4001, 100]],
};
settings[72] = [
  ["cwnd (KB)", 16, 1, 64, 1],
  ["rwnd (KB)", 64, 1, 64, 1],
  ["In flight (KB)", 0, 0, 64, 1],
];
const base =
  "inline-flex items-center justify-center gap-1 rounded-lg border border-(--border-strong) px-3 py-2 text-xs font-semibold hover:bg-(--bg-hover) disabled:opacity-40";
const chosen = "border-(--accent) bg-(--accent-soft) text-(--accent)";
const plain = "border-(--border-subtle) bg-(--bg-base)";
const format = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 4 });
function Computation({ id, values, step }: { id: number; values: number[]; step: number }) {
  const [a, b, c] = values;
  let result = "",
    detail = "";
  if (id === 9) {
    return (
      <section aria-live="polite">
        <header className="mb-2 flex justify-between text-xs font-bold">
          <b>Client</b>
          <b>Server</b>
        </header>
        {handshake(a, b).map((event, i) => (
          <section
            key={event.label}
            className={
              "mb-1 flex items-center justify-between gap-2 rounded-lg border p-2 text-xs " +
              (i === step ? chosen : plain)
            }
          >
            {event.reverse ? <ArrowLeft size={16} /> : <Send size={14} />}
            <p className="text-center">
              <b>{event.label}</b> · SEQ {event.seq}
              {event.ack !== null ? " · ACK " + event.ack : ""}
            </p>
            {event.reverse ? <Send size={14} /> : <ArrowRight size={16} />}
          </section>
        ))}
      </section>
    );
  }
  if (id === 15 || id === 72) {
    const f = flight(a, b, c);
    result = f.cause + " · " + f.remaining + " KB available";
    detail =
      "The smaller window allows " +
      f.limit +
      " KB outstanding. " +
      (c > f.limit
        ? "Existing data exceeds the new limit. Wait for acknowledgments before sending more."
        : c + " KB is already in flight.");
  } else if (id === 22) {
    const size = bdp(a, b);
    result = format(size) + " KB in flight";
    detail =
      a +
      " Mbps × " +
      b +
      " ms ÷ 8 = " +
      format(size) +
      " decimal KB, ignoring headers and competing traffic.";
  } else if (id === 25) {
    const r = routes(a, b, c);
    result = r.route + " · cost " + r.minimum;
    detail = "The direct link costs " + c + ". Going through B costs " + a + " + " + b + " = " + r.via + ".";
  } else if (id === 38) {
    const s = subnet(a);
    result = "192.168.10.0/" + a + " · " + s.hosts + " usable";
    detail =
      s.addresses +
      " addresses from .0 to ." +
      s.last +
      ". The first is the network and the last is the broadcast. " +
      (s.hosts >= 100
        ? "The 100-host lab fits."
        : s.hosts >= 50
          ? "Only the 50-host office fits."
          : "Neither group fits.");
  } else if (id === 57) {
    result = a * b + " ms waiting";
    detail =
      b +
      " × " +
      a +
      " ms on an established connection. Independent requests could overlap and approach " +
      a +
      " ms under ideal conditions.";
  } else if (id === 58) {
    const d = linkDelay(a, b, c);
    result = format(d.total) + " ms one way";
    detail =
      format(d.transmission) +
      " ms to put the packet on the link + " +
      format(d.propagation) +
      " ms of travel, assuming 200,000 km/s and no queues.";
  } else if (id === 70) {
    const s = slide(4000, a);
    result = format(s.confirmed) + " bytes newly available";
    detail =
      "Starting with bytes 1–4,000 sent, " +
      format(s.outstanding) +
      " remain outstanding. " +
      (s.confirmed
        ? "You may now send bytes 4,001–" + format(s.lastAllowed) + "."
        : "No additional data fits yet.");
  }
  return (
    <section className="space-y-1 rounded-lg bg-(--accent-soft) p-3 text-sm leading-6" aria-live="polite">
      <strong className="text-(--accent)">{result}</strong>
      <p>{detail}</p>
    </section>
  );
}
function Lab({ id, step }: { id: number; step: number }) {
  const inputs = settings[id];
  const defaults = inputs.map((x) => x[1]);
  const [values, setValues] = useState(defaults);
  return (
    <section className="mt-4 space-y-3 border-t border-(--border-subtle) pt-3">
      <header className="flex items-center justify-between text-sm font-semibold">
        <b className="inline-flex items-center gap-2">
          <SlidersHorizontal size={16} />
          Try different values
        </b>
        <button className={base} onClick={() => setValues(defaults)}>
          Reset
        </button>
      </header>
      <section className="flex flex-wrap gap-x-5 gap-y-2">
        {inputs.map(([name, , min, max, increment], i) => (
          <label key={name} className="min-w-40 flex-1 text-xs leading-6">
            <b className="float-right font-mono text-(--accent)">{values[i]}</b>
            {name}
            <input
              className="block h-6 w-full cursor-pointer accent-(--accent)"
              aria-label={name}
              type="range"
              min={min}
              max={max}
              step={increment}
              value={values[i]}
              onChange={(e) => setValues(values.map((v, k) => (i === k ? Number(e.target.value) : v)))}
            />
          </label>
        ))}
      </section>
      <Computation id={id} values={values} step={step} />
    </section>
  );
}
const icons: Record<string, LucideIcon[]> = {
  Foundations: [Monitor, Network, Router],
  Transport: [Send, Activity, CheckCircle2],
  Routing: [Router, Workflow, Network],
  Addressing: [Monitor, Router, Globe],
  Switching: [Cable, Network, Layers],
  "Internet services": [Globe, Server, Database],
  "Links and performance": [Radio, Clock, Activity],
  "Services and security": [Monitor, ShieldCheck, Server],
};
const comparisons = new Set([3, 5, 6, 18, 20, 23, 40, 41, 51, 53, 60, 68, 72]);
function Steps({ lesson }: { lesson: Lesson }) {
  const [step, go] = useState(0);
  const id = lesson.number;
  const compare = comparisons.has(id);
  return (
    <figure className="rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-4 sm:p-5">
      <figcaption className="mb-4 flex items-start gap-2 text-sm leading-6 font-semibold">
        <Network size={18} className="mt-1 shrink-0 text-(--accent)" />
        {lesson.example}
      </figcaption>
      <section className="grid grid-cols-3 gap-2 sm:gap-4">
        {lesson.steps.map(({ label }, i) => {
          const Icon = icons[lesson.topic][i];
          return (
            <button
              key={label}
              onClick={() => go(i)}
              aria-pressed={i === step}
              className={
                "relative flex min-h-22 flex-col items-center justify-center gap-2 rounded-xl border px-1 py-2 text-center text-xs font-semibold wrap-anywhere sm:text-sm " +
                (step === i ? chosen : plain)
              }
            >
              <Icon size={20} />
              {label}
              {!compare && i < 2 && (
                <ArrowRight
                  size={16}
                  className="absolute top-1/2 -right-4 z-10 hidden -translate-y-1/2 bg-(--bg-surface) text-(--text-muted) sm:block"
                />
              )}
            </button>
          );
        })}
      </section>
      <section className="mt-4 flex flex-wrap items-center gap-2 sm:gap-3">
        <strong className="font-mono text-xs text-(--accent)">{step + 1} / 3</strong>
        <p
          aria-live="polite"
          className="order-last min-h-12 w-full text-sm leading-6 sm:order-none sm:flex-1"
        >
          {lesson.steps[step].text}
        </p>
        <button
          className={base + " ml-auto"}
          aria-label="Previous example step"
          onClick={() => go(step - 1)}
          disabled={step === 0}
        >
          <ArrowLeft size={15} />
        </button>
        <button
          className={base}
          aria-label={step === 2 ? "Restart example" : "Next example step"}
          onClick={() => go((step + 1) % 3)}
        >
          {step === 2 ? <RotateCcw size={15} /> : <ArrowRight size={15} />}
        </button>
      </section>
      {settings[id] && <Lab id={id} step={step} />}
    </figure>
  );
}
export function NetworkLesson({ lesson }: { lesson: Lesson }) {
  const [practice, practiceMode] = useState(false);
  const [revealed, reveal] = useState(false);
  const paragraph = "leading-7 text-(--text-secondary) wrap-anywhere";
  return (
    <section className="space-y-6">
      <section className="space-y-2">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold">{practice ? "Your turn" : "Interview answer"}</h2>
          <button
            className="inline-flex items-center gap-1 rounded-lg bg-(--accent-soft) px-3 py-2 text-xs font-semibold text-(--accent)"
            aria-pressed={practice}
            onClick={() => {
              practiceMode(!practice);
              reveal(false);
            }}
          >
            <MessageCircle size={15} />
            {practice ? "Back to study" : "Practice aloud"}
          </button>
        </header>
        {practice && !revealed ? (
          <section className="space-y-3 rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-5">
            <p className={paragraph}>{lesson.example}</p>
            <p className="text-sm text-(--text-muted)">Explain the sequence, then answer one follow-up.</p>
            <button className={base} onClick={() => reveal(true)}>
              Reveal answer <ArrowRight size={15} />
            </button>
          </section>
        ) : (
          <p className={paragraph}>
              {lesson.answer}
              <SpeakButton label="answer" text={lesson.answer} />
            </p>
        )}
      </section>
      {(!practice || revealed) && (
        <>
          <section className="space-y-2">
            <h2 className="font-bold">How it works</h2>
            <p className={paragraph}>
              {lesson.how}
              <SpeakButton label="explanation" text={lesson.how} />
            </p>
          </section>
          <Steps lesson={lesson} />
          <section className="space-y-2">
            <h2 className="font-bold">Interview follow-up</h2>
            <details className="rounded-xl border border-(--border-subtle) bg-(--bg-surface) px-4 py-3">
              <summary className="cursor-pointer text-sm leading-6 font-semibold">{lesson.followUp}</summary>
              <p className={"mt-3 " + paragraph}>{lesson.reply}</p>
            </details>
          </section>
          <footer className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-(--text-muted)">
            Further reading
            {[
              {
                label: "GeeksforGeeks · Networking",
                url: "https://www.geeksforgeeks.org/blogs/networking-interview-questions/",
              },
              lesson.reading,
            ].map(
              (link) =>
                link && (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-(--accent) underline underline-offset-4"
                  >
                    {link.label} <ExternalLink className="inline" size={13} />
                  </a>
                ),
            )}
          </footer>
        </>
      )}
    </section>
  );
}
