"use client";
import { useState, useEffect, useRef } from "react";
import {
  X,
  ArrowRight,
  ArrowLeft,
  BookOpen,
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
import osLessons from "./os.json";
import { OSLesson } from "./OSLesson";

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
const quick = [
  ["Can an abstract class have a constructor?", "Yes. A concrete subclass calls it during initialization."],
  [
    "Can I instantiate an interface or an abstract class?",
    "No. An anonymous implementation creates an instance of a concrete subtype.",
  ],
  [
    "Can an abstract class have zero abstract methods?",
    "Yes. Declaring the class abstract still prevents direct instantiation.",
  ],
  [
    "Can a class be abstract and final?",
    "No. A final class prevents the subclassing an abstract class requires.",
  ],
  ["Can interfaces extend multiple interfaces?", "Yes. For example, interface C extends A, B {}."],
  ["Can a constructor be private?", "Yes. A static factory in the class can call it."],
  ["Can static main be overridden?", "It can be overloaded or hidden. A static method cannot be overridden."],
  ["Can a class be private?", "A nested member class can. A top-level class cannot."],
  [
    "What if the parent has no accessible no-argument constructor?",
    "The child must chain to an accessible parameterized parent constructor.",
  ],
  [
    "Can constructors call other constructors?",
    "Yes. In Java 21, this(...) or super(...) goes first in the constructor body.",
  ],
  [
    "Can I overload operators?",
    "Java does not let users define operators. String concatenation is built in.",
  ],
  [
    "Does Java copy objects on a method call?",
    "It copies the reference value. The example below demonstrates the difference.",
  ],
  [
    "What is a marker interface?",
    "An interface such as Serializable that identifies a capability without declaring methods.",
  ],
  [
    "Can one file contain several classes?",
    "Yes. With javac, only one top-level public class can appear and its name must match the file.",
  ],
];
const button =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-(--border-subtle) px-3 py-2 text-sm font-medium hover:bg-(--bg-hover) disabled:opacity-40";
const oopStoreKey = "trace-oops-reviewed-v1";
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
        <small className="ml-auto text-(--text-muted)">How it works</small>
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
          {(id === 38 ? ["Room", "Key A", "Key B"] : labels).map((label, i) => {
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
      <section className="mt-4 flex items-center gap-3">
        <strong className="shrink-0 font-mono text-xs text-(--accent)">{step + 1} / 3</strong>
        <p aria-live="polite" className="min-h-10 flex-1 text-sm leading-5">
          {item.steps[step]}
        </p>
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
    <details className="rounded-xl border border-(--border-subtle) bg-(--bg-surface)">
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
        <pre className="mt-1">{output}</pre>
      </footer>
    </details>
  );
}
export function Fundamentals({
  design = false,
  initialSubject = "OOPS",
}: {
  design?: boolean;
  initialSubject?: "OS" | "OOPS";
}) {
  const [subject, setSubject] = useState<string>(initialSubject);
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
      {design || (subject !== "OOPS" && subject !== "OS") ? (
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
        <Study key={subject} os={subject === "OS"} />
      )}
    </main>
  );
}

function Study({ os }: { os: boolean }) {
  const list = os ? osLessons : lessons;
  const storeKey = os ? "trace-os-reviewed-v1" : oopStoreKey;
  const name = os ? "Operating Systems" : "Java OOP";
  const count = list.length;
  const [id, setId] = useState(0),
    [query, setQuery] = useState(""),
    [filter, setFilter] = useState("All"),
    [open, setOpen] = useState(false);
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
    if (!open) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);
  useEffect(() => {
    document.querySelector("[data-study-list] [aria-current=true]")?.scrollIntoView({ block: "nearest" });
  }, [id, open]);
  function go(n: number) {
    setId(n);
    setOpen(false);
    pane.current?.scrollTo(0, 0);
  }
  const item = list[id];
  const hits = list
    .map((lesson, i) => ({ ...lesson, i }))
    .filter(
      (x) =>
        (filter === "All" || levels[level(x.i)] === filter) &&
        ("q" + x.i + " " + x.title + " " + x.question + " " + x.example)
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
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
          aria-label={os ? "OS questions" : "OOP questions"}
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
              <small className="font-mono opacity-70">{String(i).padStart(2, "0")}</small>
              {title}
              {done.includes(i) && <Check className="ml-auto shrink-0 text-(--hl-green)" size={15} />}
            </button>
          ))}
        </nav>
      </aside>
      <section ref={pane} className="min-w-0 flex-1 overflow-y-auto p-4 sm:px-8 sm:py-7">
        <article key={id} className="mx-auto max-w-3xl space-y-5">
          <header className="flex items-center gap-3 text-xs font-semibold text-(--accent)">
            <button
              aria-label="Open questions"
              onClick={() => setOpen(true)}
              className="rounded border border-(--border-subtle) p-2 md:hidden"
            >
              <Menu size={16} />
            </button>
            {os ? "OS" : "JAVA OOP"} · {levels[level(id)].toUpperCase()} · Q{id}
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
          <h1 className="text-2xl leading-tight font-bold tracking-tight sm:text-3xl">{item.question}</h1>
          <p className="max-w-prose leading-7 text-(--text-secondary)">{item.answer}</p>
          {!os && id === 37 && (
            <section>
              {quick.map(([q, a]) => (
                <details className="border-b border-(--border-subtle) py-2 text-sm" key={q}>
                  <summary className="cursor-pointer font-medium">{q}</summary>
                  <p className="mt-2">{a}</p>
                </details>
              ))}
            </section>
          )}
          {os ? (
            <OSLesson id={id} />
          ) : (
            <>
              <Walkthrough id={id} />
              <JavaExample id={id} />
            </>
          )}
          <footer className="flex items-center justify-between pb-6">
            <button className={button} disabled={!id} onClick={() => go(id - 1)}>
              <ArrowLeft size={15} />
              Previous
            </button>
            <button
              className="inline-flex items-center gap-2 rounded-lg bg-(--accent) px-4 py-2 text-sm font-semibold text-(--accent-fg)"
              onClick={() => go((id + 1) % count)}
            >
              {id === count - 1 ? "Back to start" : "Next question"}
              <ArrowRight size={15} />
            </button>
          </footer>
        </article>
      </section>
    </section>
  );
}
