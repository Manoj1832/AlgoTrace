"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  X,
  ArrowRight,
  ArrowLeft,
  BookOpen,
  MessageCircle,
  ExternalLink,
  Check,
  ChevronRight,
  Code2,
  Search,
  Menu,
  Box,
  Workflow,
  CheckCircle2,
  Database,
  Layers,
  Network,
  Cpu,
  Wallet,
  Car,
  ShoppingCart,
  IdCard,
  Printer,
  Mail,
  Ticket,
  ShieldCheck,
  FileText,
  GraduationCap,
  Package,
  Image,
  Copy,
  KeyRound,
  ParkingSquare,
  Settings,
  Calculator,
  Users,
  Truck,
  AlertCircle,
  University,
  type LucideIcon,
} from "lucide-react";
import lessons from "./oop.json";
import networks from "./cn.json";
import { NetworkLesson } from "./NetworkLesson";
import osLessons from "./os.json";
import { OSLesson } from "./OSLesson";
import { MAX_ZOOM, MIN_ZOOM, ZOOM_STEP, ZoomControls } from "@/components/layout/ZoomCanvas";

const subjects = [
  ["OS", "Operating Systems", Cpu],
  ["OOPS", "Object-Oriented Programming", Layers],
  ["CN", "Computer Networks", Network],
  ["DBMS", "Database Management Systems", Database],
] as const;
const icons: LucideIcon[] = [
  University,
  Truck,
  Car,
  Wallet,
  ShoppingCart,
  Car,
  Mail,
  Printer,
  IdCard,
  IdCard,
  Truck,
  Ticket,
  ShoppingCart,
  ShieldCheck,
  FileText,
  Calculator,
  Printer,
  Calculator,
  GraduationCap,
  ShoppingCart,
  Truck,
  Box,
  FileText,
  Users,
  Ticket,
  Mail,
  ShoppingCart,
  AlertCircle,
  IdCard,
  Image,
  Package,
  Calculator,
  Settings,
  Car,
  Package,
  Car,
  Mail,
  FileText,
  KeyRound,
  ParkingSquare,
];
const levels = ["Basic", "Intermediate", "Advanced"];
const level = (i: number) => (i < 16 ? 0 : i < 31 ? 1 : 2);
const button =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-(--border-subtle) px-3 py-2 text-sm font-medium hover:bg-(--bg-hover) disabled:opacity-40";
const oopStoreKey = "trace-oops-reviewed-v1";
import { SpeakButton } from "./SpeakButton";
import { readRoute, writeRoute } from "@/utils/route";
function Walkthrough({ id }: { id: number }) {
  const [step, setStep] = useState(0);
  const item = lessons[id],
    Icon = icons[id];
  const labels = item.labels;
  return (
    <figure className="rounded-2xl border border-(--border-subtle) bg-(--bg-surface) p-4 sm:p-5">
      <figcaption className="mb-4 flex items-center gap-2 text-sm font-semibold">
        <Icon className="size-5 text-(--accent)" />
        {item.example}
        <small className="ml-auto text-(--text-muted)">Step by step</small>
      </figcaption>
      {[2, 26, 30, 34, 38].includes(id) ? (
        <section className="relative grid grid-cols-2 gap-x-3 gap-y-6">
          <svg
            aria-hidden="true"
            viewBox="0 0 300 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full text-(--accent)"
          >
            <path
              d="M150 25 V50 H75 V76 M150 50 H225 V76"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>
          {labels.map((label, i) => {
            const root = i === 0;
            return (
              <button
                key={label}
                onClick={() => setStep(i)}
                aria-pressed={i === step}
                className={
                  `relative rounded-lg border p-3 text-xs font-semibold ` +
                  (root ? "col-span-2 w-1/2 justify-self-center " : "") +
                  (step === i
                    ? "border-(--accent) bg-(--accent-soft) text-(--accent)"
                    : "border-(--border-subtle) bg-(--bg-base)")
                }
              >
                {label}
              </button>
            );
          })}
        </section>
      ) : (
        <>
          {" "}
          <section className="flex items-center gap-1 sm:gap-3">
            {[Box, Workflow, CheckCircle2].map((Glyph, i) => (
              <section key={i} className="flex min-w-0 flex-1 items-center gap-1 sm:gap-3">
                {i > 0 && <ArrowRight size={16} className="shrink-0 text-(--text-muted)" />}
                <button
                  aria-pressed={i === step}
                  onClick={() => setStep(i)}
                  className={
                    `flex min-h-20 min-w-0 overflow-hidden flex-1 flex-col items-center justify-center gap-2 rounded-xl border p-1 text-xs font-semibold break-words ` +
                    (step === i
                      ? "border-(--accent) bg-(--accent-soft) text-(--accent)"
                      : "border-(--border-subtle) bg-(--bg-base)")
                  }
                >
                  <Glyph size={20} />
                  {labels[i]}
                </button>
              </section>
            ))}
          </section>
        </>
      )}
      <section className="mt-4 flex flex-wrap items-center gap-2 sm:gap-3">
        <strong className="shrink-0 font-mono text-xs text-(--accent)">{step + 1} / 3</strong>
        <p
          aria-live="polite"
          className="order-last min-h-10 w-full text-sm leading-5 sm:order-none sm:flex-1"
        >
          {item.steps[step]}
        </p>
        <button
          className={button + " ml-auto"}
          aria-label="Previous example step"
          disabled={!step}
          onClick={() => setStep(step - 1)}
        >
          <ArrowLeft size={15} />
        </button>
        <button
          className={button}
          onClick={() => setStep((step + 1) % 3)}
          aria-label={step === 2 ? "Restart example" : "Next example step"}
        >
          {step === 2 ? "Replay" : <ChevronRight size={16} />}
        </button>
      </section>
    </figure>
  );
}
function JavaExample({ id }: { id: number }) {
  const { code, output } = lessons[id];
  const [copied, setCopied] = useState("");
  const source =
    "class Main {\n  public static void main(String[] args) {\n" +
    code
      .split("\n")
      .map((x) => "    " + x)
      .join("\n") +
    "\n  }\n}";
  return (
    <details className="min-w-0 overflow-hidden rounded-xl border border-(--border-subtle) bg-(--bg-surface)">
      <summary className="cursor-pointer p-4 text-sm font-semibold">
        <Code2 className="mx-2 inline size-4" />
        Java example &amp; output
      </summary>
      <section className="relative bg-slate-950 p-4 text-slate-100">
        <button
          className="absolute top-2 right-3 inline-flex items-center gap-2 rounded bg-slate-800 p-2 text-xs"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(source);
              setCopied("Copied");
            } catch {
              setCopied("Select code");
            }
          }}
        >
          <Copy size={13} />
          {copied || "Copy"}
        </button>
        <pre className="mt-6 overflow-x-auto text-xs leading-6">
          <code>{source}</code>
        </pre>
      </section>
      <footer className="p-4 text-sm">
        <strong>Output · Java 21</strong>
        <pre className="mt-1 overflow-x-auto">{output}</pre>
      </footer>
    </details>
  );
}
// Inline code is marked in the lesson text. All content is rendered as text.
function Prose({ value }: { value: string }) {
  return (
    <p className="leading-7 text-(--text-secondary) wrap-anywhere">
      {value.split("`").map((part, i) =>
        i % 2 === 0 ? (
          part
        ) : (
          <code
            className="rounded bg-(--bg-elevated) px-1 py-0.5 text-sm font-medium text-(--text-primary)"
            key={i}
          >
            {part}
          </code>
        ),
      )}
    </p>
  );
}

function OopReading({ id }: { id: number }) {
  const item = lessons[id];
  const [practice, setPractice] = useState(false);
  const [show, setShow] = useState(false);
  const heading = "text-base font-bold tracking-tight";
  const pointsHeading: Record<number, string> = {
    1: "Four ideas in one delivery",
    5: "Ways to inherit behavior",
    7: "Two decisions in one call",
    8: "Constructor types",
    13: "Who can access a member?",
    16: "How to choose",
    18: "Who owns the object?",
    31: "SOLID applied to checkout",
    39: "From requirements to classes",
  };
  return (
    <section className="space-y-6">
      <section className="space-y-2">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={heading}>
            {practice ? "Your turn" : "Interview answer"}
            <SpeakButton label={practice && !show ? "prompt" : "interview answer"} text={practice && !show ? item.prompt : item.answer} />
          </h2>
          <button
            className="inline-flex items-center gap-1 rounded-lg bg-(--accent-soft) px-3 py-2 text-xs font-semibold text-(--accent)"
            aria-pressed={practice}
            onClick={() => {
              setPractice(!practice);
              setShow(false);
            }}
          >
            <MessageCircle size={15} />
            {practice ? "Back to study" : "Practice aloud"}
          </button>
        </header>
        {practice && !show ? (
          <section className="space-y-4 rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-5">
            <p className="leading-7">{item.prompt}</p>
            <button onClick={() => setShow(true)} className={button}>
              Reveal answer <ChevronRight size={15} />
            </button>
          </section>
        ) : (
          <Prose value={item.answer} />
        )}
      </section>
      {(!practice || show) && (
        <>
          <section className="space-y-2">
            <h2 className={heading}>
              {id === 39 ? "What happens at two entry gates?" : "How it works"}
              <SpeakButton label="explanation" text={item.explanation} />
            </h2>
            <Prose value={item.explanation} />
          </section>
          {item.points && (
            <section className="space-y-3">
              <h2 className={heading}>
                {pointsHeading[id]}
                <SpeakButton label="all points" text={item.points.map(([c, d]) => `${c}. ${d}`).join(" ")} />
              </h2>
              <dl className="overflow-hidden rounded-xl border border-(--border-subtle) bg-(--bg-surface) text-sm">
                {item.points.map(([concept, detail]) => (
                  <section
                    key={concept}
                    className="grid gap-1 border-b border-(--border-subtle) px-4 py-3 last:border-b-0 sm:grid-cols-3 sm:gap-4"
                  >
                    <dt className="font-semibold leading-6">
                      {concept}
                      <SpeakButton label={concept} text={`${concept}. ${detail}`} />
                    </dt>
                    <dd className="leading-6 text-(--text-secondary) sm:col-span-2">{detail}</dd>
                  </section>
                ))}
              </dl>
            </section>
          )}
          <section className="space-y-4">
            <Walkthrough id={id} />
            <Prose value={item.reason} />
            <JavaExample id={id} />
          </section>
          <section className="space-y-2">
            <h2 className={heading}>Interview follow-up</h2>
            <details className="rounded-xl border border-(--border-subtle) bg-(--bg-surface) px-4 py-3">
              <summary className="cursor-pointer text-sm leading-6 font-semibold">{item.followUp}</summary>
              <section className="mt-3">
                <Prose value={item.followAnswer} />
                <SpeakButton label="follow-up answer" text={`${item.followUp} ${item.followAnswer}`} />
              </section>
            </details>
          </section>
          {item.quick && (
            <section className="space-y-2">
              <h2 className={heading}>14 quick interview questions</h2>
              {item.quick.map(([q, a]) => (
                <details key={q} className="border-b border-(--border-subtle) pb-3 text-sm leading-6">
                  <summary className="cursor-pointer font-semibold">{q}</summary>
                  <p className="mt-2 text-(--text-secondary)">{a}</p>
                </details>
              ))}
            </section>
          )}
          <footer className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-(--text-muted)">
            Further reading
            <a
              className="text-(--accent) underline underline-offset-4"
              href={item.reading.url}
              target="_blank"
              rel="noreferrer"
            >
              GeeksforGeeks · {item.reading.label} <ExternalLink className="inline" size={13} />
            </a>
            {id === 37 && (
              <a
                className="text-(--accent) underline underline-offset-4"
                href="https://dev.java/learn/language/oop/classes-objects/calling-methods-constructors/"
                target="_blank"
                rel="noreferrer"
              >
                Dev.java · Passing arguments <ExternalLink className="inline" size={13} />
              </a>
            )}
          </footer>
        </>
      )}
    </section>
  );
}

export function Fundamentals({
  design = false,
  initialSubject = "OOPS",
}: {
  design?: boolean;
  initialSubject?: "OS" | "OOPS" | "CN";
}) {
  const [subject, setSubject] = useState<string>(() => readRoute()?.subject ?? initialSubject);
  const selected = subjects.find((s) => s[0] === subject)!;
  return (
    <main className="flex min-h-0 flex-1 flex-col">
      {!design && (
        <nav
          aria-label="CS subjects"
          className="flex shrink-0 justify-center gap-1 border-b border-(--border-subtle) bg-(--bg-surface) p-2 sm:gap-4"
        >
          {subjects.map(([key, name, Icon]) => (
            <button
              key={key}
              title={name}
              aria-pressed={subject === key}
              onClick={() => {
                setSubject(key);
              }}
              className={
                `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ` +
                (subject === key ? "bg-(--accent-soft) text-(--accent)" : "hover:bg-(--bg-hover)")
              }
            >
              <Icon size={16} className="hidden sm:block" />
              {key}
            </button>
          ))}
        </nav>
      )}
      {design || (subject !== "OOPS" && subject !== "OS" && subject !== "CN") ? (
        <article className="m-auto max-w-lg space-y-4 px-5 text-center">
          <BookOpen className="mx-auto text-(--accent)" />
          <h1 className="text-2xl font-bold">{design ? "System Design" : selected[1]}</h1>
          <p>Lessons are planned for this section.</p>
          {!design && (
            <button className={button} onClick={() => setSubject("OOPS")}>
              Study Java OOP <ArrowRight size={16} />
            </button>
          )}
        </article>
      ) : (
        <Study key={subject} os={subject === "OS"} cn={subject === "CN"} />
      )}
    </main>
  );
}

function Study({ os, cn }: { os: boolean; cn: boolean }) {
  const number = (index: number) => (cn ? index + 1 : index);
  const difficulty = (index: number) => (cn ? networks[index].level : level(index));
  const list = cn ? networks : os ? osLessons : lessons;
  const storeKey = cn ? "trace-cn-reviewed-v1" : os ? "trace-os-reviewed-v1" : oopStoreKey;
  const name = cn ? "Networking" : os ? "Operating Systems" : "Java OOP";
  const count = list.length;
  const subjectKey = cn ? "CN" : os ? "OS" : "OOPS";
  const [id, setId] = useState(() => {
      const r = readRoute();
      return r?.subject === subjectKey && r.question && r.question <= count ? r.question - 1 : 0;
    }),
    [query, setQuery] = useState(""),
    [filter, setFilter] = useState("All"),
    [open, setOpen] = useState(false),
    [readingZoom, setReadingZoom] = useState(1);
  const [done, setDone] = useState<number[]>(() => {
    try {
      const a = JSON.parse(localStorage.getItem(storeKey) || "[]");
      return Array.isArray(a) ? a : [];
    } catch {
      return [];
    }
  });
  const pane = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = pane.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const factor = Math.exp(-e.deltaY * 0.003);
      setReadingZoom((prev) => {
        const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, prev * factor));
        return Math.abs(next - 1) < 0.025 ? 1 : Math.round(next * 100) / 100;
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);
  useEffect(() => writeRoute(`cs/${subjectKey}/${id + 1}`), [subjectKey, id]);
  const go = useCallback((n: number) => {
    setId(n);
    setOpen(false);
    pane.current?.scrollTo(0, 0);
  }, []);
  const nextId = (id + 1) % count;
  const nextLabel = nextId === 0 ? "Back to first question" : "Next question";
  useEffect(() => {
    const navigate = (e: KeyboardEvent) => {
      if (open) {
        if (e.key === "Escape") setOpen(false);
        return;
      }
      if (
        e.defaultPrevented ||
        e.isComposing ||
        e.repeat ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        (e.key !== "ArrowLeft" && e.key !== "ArrowRight")
      )
        return;
      const target = e.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest(
            'input, textarea, select, [role="textbox"], [role="slider"], [role="tablist"], [role="spinbutton"]',
          ))
      )
        return;
      if (e.key === "ArrowLeft" && id === 0) return;
      e.preventDefault();
      go(e.key === "ArrowRight" ? nextId : id - 1);
    };
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [go, id, nextId, open]);
  useEffect(() => {
    document.querySelector("[data-study-list] [aria-current=true]")?.scrollIntoView({ block: "nearest" });
  }, [id, open]);
  const item = list[id];
  const exact = query.trim().match(/^q(\d+)$/i);
  const hits = list
    .map((lesson, i) => ({ ...lesson, i }))
    .filter(
      (x) =>
        (filter === "All" || levels[difficulty(x.i)] === filter) &&
        (exact
          ? number(x.i) === Number(exact[1])
          : (
              "q" +
              number(x.i) +
              " " +
              x.title +
              " " +
              x.question +
              " " +
              x.example +
              (cn
                ? " " + [networks[x.i].topic, x.answer, networks[x.i].how, networks[x.i].followUp].join(" ")
                : os
                  ? ""
                  : " " +
                    [
                      x.answer,
                      lessons[x.i].explanation,
                      lessons[x.i].followUp,
                      lessons[x.i].points?.flat().join(" "),
                      lessons[x.i].quick?.flat().join(" "),
                    ].join(" "))
            )
              .toLowerCase()
              .includes(query.trim().toLowerCase())),
    );
  return (
    <section className="relative flex min-h-0 flex-1">
      {open && (
        <button
          aria-label="Dismiss drawer"
          className="absolute inset-0 z-10 bg-black/30 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        className={
          `absolute inset-y-0 left-0 z-20 w-72 shrink-0 flex-col border-r border-(--border-subtle) bg-(--bg-surface) md:static md:flex lg:w-80 ` +
          (open ? "flex" : "hidden")
        }
      >
        <header className="space-y-3 p-4">
          <h2 className="flex items-center gap-2 font-bold">
            {name}{" "}
            <small className="ml-auto font-normal text-(--text-muted)">
              {done.length} / {count} reviewed
            </small>
            <button
              aria-label="Close questions"
              onClick={() => setOpen(false)}
              className="rounded p-1 md:hidden"
            >
              <X size={18} />
            </button>
          </h2>
          <progress
            className="block h-1 w-full accent-(--accent)"
            value={done.length}
            max={count}
            aria-label="Questions reviewed"
          />
          <label className="flex items-center gap-2 rounded-lg border border-(--border-strong) px-3 py-2">
            <Search size={15} />
            <input
              aria-label="Search questions"
              placeholder={`Search ${count} questions`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm outline-none"
            />
          </label>
          <section className="flex justify-between text-xs">
            {["All", ...levels].map((x) => (
              <button
                key={x}
                aria-pressed={filter === x}
                className={
                  filter === x ? "rounded-md bg-(--accent-soft) p-1 font-semibold text-(--accent)" : "p-1"
                }
                onClick={() => setFilter(x)}
              >
                {x}
              </button>
            ))}
          </section>
        </header>
        <nav
          data-study-list
          aria-label={cn ? "CN questions" : os ? "OS questions" : "OOP questions"}
          className="min-h-0 flex-1 overflow-y-auto px-2 pb-6"
        >
          {!hits.length && <p className="p-4 text-sm">No matching questions.</p>}
          {hits.map(({ title, i }) => (
            <button
              key={i}
              aria-current={id === i}
              onClick={() => go(i)}
              className={
                `flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm ` +
                (i === id ? "bg-(--accent-soft) font-semibold text-(--accent)" : "hover:bg-(--bg-hover)")
              }
            >
              <small className="font-mono opacity-70">{String(number(i)).padStart(2, "0")}</small>
              {title}
              {done.includes(i) && <Check className="ml-auto shrink-0 text-(--hl-green)" size={15} />}
            </button>
          ))}
        </nav>
      </aside>
      <section className="relative flex min-w-0 flex-1 flex-col">
        <section ref={pane} className="min-h-0 flex-1 overflow-y-auto p-4 pb-14 sm:px-8 sm:py-7 sm:pb-14">
          <article
            key={id}
            className="mx-auto max-w-3xl space-y-5"
            style={readingZoom === 1 ? undefined : { zoom: readingZoom }}
          >
            <header className="flex items-center gap-3 text-xs font-semibold text-(--accent)">
              <button
                aria-label="Open questions"
                onClick={() => setOpen(true)}
                className="rounded border border-(--border-subtle) p-2 md:hidden"
              >
                <Menu size={16} />
              </button>
              {cn ? "CN" : os ? "OS" : "JAVA OOP"} · {levels[difficulty(id)].toUpperCase()} · Q{number(id)}
              <button
                className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full border border-(--border-strong) px-3 py-2"
                aria-pressed={done.includes(id)}
                onClick={() => {
                  const d = done.includes(id) ? done.filter((n) => n !== id) : [...done, id];
                  setDone(d);
                  try {
                    localStorage.setItem(storeKey, JSON.stringify(d));
                  } catch {
                    /* Storage can be disabled. */
                  }
                }}
              >
                <Check size={14} />
                {done.includes(id) ? "Reviewed" : "Mark reviewed"}
              </button>
            </header>
            <h1 className="text-2xl leading-tight font-bold tracking-tight wrap-anywhere sm:text-3xl">
              {item.question}
              <SpeakButton label="question" text={item.question} />
            </h1>
            {cn ? (
              <NetworkLesson lesson={networks[id]} />
            ) : os ? (
              <>
                <p className="max-w-prose leading-7 text-(--text-secondary)">
                  {item.answer}
                  <SpeakButton label="answer" text={item.answer} />
                </p>
                <OSLesson id={id} />
              </>
            ) : (
              <OopReading id={id} />
            )}
          </article>
        </section>
        <ZoomControls
          scale={readingZoom}
          onZoomIn={() =>
            setReadingZoom((z) => {
              const next = Math.min(MAX_ZOOM, z + ZOOM_STEP);
              return Math.round(next * 100) / 100;
            })
          }
          onZoomOut={() =>
            setReadingZoom((z) => {
              const next = Math.max(MIN_ZOOM, z - ZOOM_STEP);
              return Math.round(next * 100) / 100;
            })
          }
          onReset={() => setReadingZoom(1)}
          hint="Ctrl+wheel to zoom reading pane · Click % to reset"
          className="absolute right-4 bottom-14 z-20"
        />
        <nav
          aria-label="Question navigation"
          className="flex shrink-0 items-center justify-center gap-4 border-t border-(--border-subtle) bg-(--bg-surface) py-1.5"
        >
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-lg border border-(--border-strong) enabled:cursor-pointer enabled:hover:bg-(--bg-hover) disabled:opacity-40 focus-visible:outline-(--accent)"
            aria-label="Previous question"
            aria-keyshortcuts="ArrowLeft"
            title="Previous question (←)"
            disabled={id === 0}
            onClick={() => go(id - 1)}
          >
            <ArrowLeft aria-hidden="true" size={19} />
          </button>
          <output
            aria-live="polite"
            aria-atomic="true"
            className="min-w-16 text-center text-sm font-semibold tabular-nums text-(--text-secondary)"
          >
            <strong className="sr-only">Question </strong>
            {id + 1} / {count}
          </output>
          <button
            type="button"
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg bg-(--accent) text-(--accent-fg) hover:bg-(--accent-hover) focus-visible:outline-(--accent)"
            aria-label={nextLabel}
            aria-keyshortcuts="ArrowRight"
            title={nextLabel + " (→)"}
            onClick={() => go(nextId)}
          >
            <ArrowRight aria-hidden="true" size={19} />
          </button>
        </nav>
      </section>
    </section>
  );
}
