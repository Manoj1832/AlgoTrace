"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Signal,
  Sparkles,
  Zap,
} from "lucide-react";
import { readRoute, writeRoute } from "@/utils/route";
import { TOPICS, type Topic } from "./designTopics";
import { SpeakButton } from "./SpeakButton";
import { FolderIcon, type FolderColor } from "@/components/layout/FolderIcon";
import { ZoomStage } from "@/components/layout/ZoomCanvas";

interface DesignModule {
  id: string;
  label: string;
  color: FolderColor;
  topicIds: string[];
}

const MODULES: DesignModule[] = [
  { id: "foundations", label: "01. Foundations", color: "sand", topicIds: ["request-flow", "latency-throughput", "napkin-math"] },
  { id: "scaling", label: "02. Scaling", color: "green", topicIds: ["scaling", "load-balancing", "stateless-services", "autoscaling", "consistent-hashing"] },
  { id: "data", label: "03. Data & Storage", color: "violet", topicIds: ["caching", "sql-vs-nosql", "indexes-btree", "storage-lsm", "sharding", "replication"] },
  { id: "comm", label: "04. Communication", color: "orange", topicIds: ["apis-rest-grpc", "queues", "pub-sub", "realtime-ws-sse", "cdn", "api-gateway"] },
  { id: "reliability", label: "05. Reliability", color: "teal", topicIds: ["redundancy-failover", "rate-limiting", "circuit-breaker", "consensus", "cap"] },
  { id: "architecture", label: "06. Architecture", color: "blue", topicIds: ["microservices", "service-discovery", "distributed-tx", "event-driven", "search-index"] },
  { id: "security", label: "07. Security", color: "rose", topicIds: ["oauth-jwt", "authorization-rbac", "tls-https", "waf-ddos"] },
  { id: "shipping", label: "08. Shipping", color: "olive", topicIds: ["ci-cd", "blue-green", "testing-chaos", "observability"] },
  {
    id: "systems",
    label: "09. Whole Systems",
    color: "slate",
    topicIds: [
      "unique-ids",
      "file-storage",
      "url-shortener",
      "chat",
      "news-feed",
      "youtube",
      "netflix",
      "uber",
      "instagram",
      "whatsapp",
      "flipkart",
    ],
  },
];

type NodeKind = "user" | "edge" | "db" | "server" | "queue" | "shield";

function roleStyle(label: string): { top: string; left: string; right: string; kind: NodeKind } {
  const l = label.toLowerCase();
  if (
    l.includes("auth") ||
    l.includes("waf") ||
    l.includes("cert") ||
    l.includes("tls") ||
    l.includes("policy") ||
    l.includes("token") ||
    l.includes("limiter")
  ) {
    return { top: "#fde4e0", left: "#f3c0b8", right: "#e3a298", kind: "shield" };
  }
  if (
    l.includes("queue") ||
    l.includes("bus") ||
    l.includes("topic") ||
    l.includes("wal") ||
    l.includes("event log")
  ) {
    return { top: "#f9ecd2", left: "#ecd09e", right: "#dcba7f", kind: "queue" };
  }
  if (
    l.includes("svc") ||
    l.includes("server") ||
    l.includes("worker") ||
    l.includes("pod") ||
    l.includes("service") ||
    l.includes("transcod") ||
    l.includes("dispatch") ||
    l.includes("fan-out") ||
    l.includes("cluster") ||
    l.includes("autoscaler") ||
    l.includes("compactor") ||
    l.includes("indexer") ||
    l.includes("runner") ||
    l.includes("injector")
  ) {
    return { top: "#d0e3f8", left: "#a8c5e8", right: "#8eafd8", kind: "server" };
  }
  if (
    l.includes("database") ||
    l.includes(" db") ||
    l === "db" ||
    l.includes("sql") ||
    l.includes("nosql") ||
    l.includes("cache") ||
    l.includes("shard") ||
    l.includes("replica") ||
    l.includes("primary") ||
    l.includes("queue") ||
    l.includes("store") ||
    l.includes("index") ||
    l.includes("session") ||
    l.includes("log") ||
    l.includes("bus") ||
    l.includes("topic") ||
    l.includes("repo") ||
    l.includes("registry") ||
    l.includes("metrics") ||
    l.includes("traces") ||
    l.includes("read view") ||
    l.includes("sstable") ||
    l.includes("memtable") ||
    l.includes("b-tree") ||
    l.includes("leaf") ||
    l.includes("table") ||
    l.includes("wal")
  ) {
    return { top: "#e7ddf5", left: "#cbb9e6", right: "#b49fd6", kind: "db" };
  }
  if (
    l.includes("balancer") ||
    l.includes("gateway") ||
    l.includes("router") ||
    l.includes("limiter") ||
    l.includes("breaker") ||
    l.includes("edge") ||
    l.includes("leader") ||
    l.includes("cdn") ||
    l.includes("open connect") ||
    l.includes("media api") ||
    l.includes("upload api") ||
    l.includes("dns") ||
    l.includes("waf") ||
    l.includes("auth") ||
    l.includes("cert") ||
    l.includes("policy") ||
    l.includes("layer") ||
    l.includes("grpc") ||
    l.includes("rest") ||
    l.includes("graphql") ||
    l.includes("socket") ||
    l.includes("sse") ||
    l.includes("poll") ||
    l.includes("heartbeat")
  ) {
    return { top: "#fde0c2", left: "#f4c08d", right: "#e3a66f", kind: "edge" };
  }
  if (
    l.includes("user") ||
    l.includes("client") ||
    l.includes("alice") ||
    l.includes("bob") ||
    l.includes("author") ||
    l.includes("reader") ||
    l.includes("creator") ||
    l.includes("viewer") ||
    l.includes("follower") ||
    l.includes("rider") ||
    l.includes("driver") ||
    l.includes("buyer") ||
    l.includes("browser") ||
    l.includes("writer") ||
    l.includes("searcher") ||
    l.includes("developer") ||
    l.includes("on-call") ||
    l.includes("rps") ||
    l.includes("bot") ||
    l.includes("query") ||
    l.includes("read") ||
    l.includes("write") ||
    l.includes("load") ||
    l === "key"
  ) {
    return { top: "#f6efe4", left: "#e4d9ca", right: "#d3c5b2", kind: "user" };
  }
  return { top: "#d0e3f8", left: "#a8c5e8", right: "#8eafd8", kind: "server" };
}

function packetMeta(stepText: string, downCount: number): { color: string; kind: string } {
  const t = stepText.toLowerCase();
  if (downCount > 0) return { color: "#ef6a61", kind: "FAILOVER" };
  if (/\b(write|writes|store|stores|save|saves|persist|persists|insert|append|commit|commits|flush|flushes|index)\b/.test(t)) {
    return { color: "#b9a0e0", kind: "WRITE" };
  }
  if (/\b(reply|replies|return|returns|response|stream|streams|ack|receive|receives|drain|serve|serves|hit)\b/.test(t)) {
    return { color: "#7fc278", kind: "RESPONSE" };
  }
  return { color: "#f3b47f", kind: "REQUEST" };
}

function IsoGlyph({ kind, isDown, isLive }: { kind: NodeKind; isDown?: boolean; isLive?: boolean }) {
  const led = isDown ? "#e5534b" : isLive ? "#45b357" : "#4b5563";
  const ledCls = isLive && !isDown ? "dts-led-pulse" : undefined;
  if (kind === "shield") {
    return (
      <g transform="translate(0,-15)" aria-hidden="true">
        <path
          d="M0,-9 L11,-4 V4 C11,10.5 6,14.5 0,17 C-6,14.5 -11,10.5 -11,4 V-4 Z"
          fill="#f8d5cf"
          stroke="#1d1b18"
          strokeWidth={1.3}
          strokeLinejoin="round"
        />
        <path
          d="M0,-5.5 L7,-2.2 V3.5 C7,8 3.8,10.8 0,12.5 Z"
          fill="#ffffff"
          opacity={0.45}
        />
        <rect x={-3.5} y={1} width={7} height={6} rx={1.2} fill="#1d1b18" opacity={0.8} />
        <path d="M-2.2,1 V-1.2 A2.2,2.2 0 0,1 2.2,-1.2 V1" fill="none" stroke="#1d1b18" strokeWidth={1.2} />
      </g>
    );
  }
  if (kind === "queue") {
    return (
      <g transform="translate(0,-13)" aria-hidden="true">
        {[-9, 0, 9].map((ox, i) => (
          <g key={ox} transform={`translate(${ox}, ${i === 1 ? -1.5 : 0.5})`}>
            <polygon points="-5,0 0,2.5 0,9 -5,6.5" fill="#e9c88a" stroke="#1d1b18" strokeWidth={1.05} strokeLinejoin="round" />
            <polygon points="5,0 0,2.5 0,9 5,6.5" fill="#d3ab65" stroke="#1d1b18" strokeWidth={1.05} strokeLinejoin="round" />
            <polygon points="0,-2.5 5,0 0,2.5 -5,0" fill="#fff6e2" stroke="#1d1b18" strokeWidth={1.05} strokeLinejoin="round" />
          </g>
        ))}
        <circle cx={9} cy={-5.5} r={1.8} fill={led} className={ledCls} />
      </g>
    );
  }
  if (kind === "db") {
    return (
      <g transform="translate(0,-16)" aria-hidden="true">
        <path d="M-12.5,0 v14 a12.5,4.8 0 0,0 25,0 v-14 z" fill="#cbb9e6" stroke="#1d1b18" strokeWidth={1.3} strokeLinejoin="round" />
        <path d="M-12.5,0 v14 a12.5,4.8 0 0,0 7,4.2 v-14 z" fill="#ffffff" opacity={0.28} />
        <ellipse cx={0} cy={0} rx={12.5} ry={4.8} fill="#efe9f9" stroke="#1d1b18" strokeWidth={1.3} />
        <path d="M-12.5,4.8 a12.5,4.8 0 0,0 25,0" fill="none" stroke="#1d1b18" strokeWidth={0.95} opacity={0.68} />
        <path d="M-12.5,9.6 a12.5,4.8 0 0,0 25,0" fill="none" stroke="#1d1b18" strokeWidth={0.95} opacity={0.68} />
        <circle cx={7.5} cy={12} r={1.7} fill={led} className={ledCls} />
      </g>
    );
  }
  if (kind === "server") {
    return (
      <g transform="translate(0,-17)" aria-hidden="true">
        <polygon points="-13.5,-2.5 0,3 0,18 -13.5,12.5" fill="#90b4dc" stroke="#1d1b18" strokeWidth={1.25} strokeLinejoin="round" />
        <polygon points="13.5,-2.5 0,3 0,18 13.5,12.5" fill="#6f96c4" stroke="#1d1b18" strokeWidth={1.25} strokeLinejoin="round" />
        <polygon points="0,-8 13.5,-2.5 0,3 -13.5,-2.5" fill="#dceafa" stroke="#1d1b18" strokeWidth={1.25} strokeLinejoin="round" />
        <line x1={-10.5} y1={3} x2={-2} y2={6.2} stroke="#1d1b18" strokeWidth={1.1} opacity={0.58} />
        <line x1={-10.5} y1={7.5} x2={-2} y2={10.7} stroke="#1d1b18" strokeWidth={1.1} opacity={0.58} />
        <line x1={-10.5} y1={12} x2={-2} y2={15.2} stroke="#1d1b18" strokeWidth={1.1} opacity={0.58} />
        <circle cx={7.2} cy={5.5} r={1.9} fill={led} className={ledCls} />
        <circle cx={7.2} cy={10} r={1.5} fill="#ffffff" opacity={0.7} />
      </g>
    );
  }
  if (kind === "edge") {
    return (
      <g transform="translate(0,-12)" aria-hidden="true">
        <polygon points="-14.5,0 0,6 0,13.5 -14.5,7.5" fill="#f1b479" stroke="#1d1b18" strokeWidth={1.25} strokeLinejoin="round" />
        <polygon points="14.5,0 0,6 0,13.5 14.5,7.5" fill="#dd9a5d" stroke="#1d1b18" strokeWidth={1.25} strokeLinejoin="round" />
        <polygon points="0,-6 14.5,0 0,6 -14.5,0" fill="#fff0df" stroke="#1d1b18" strokeWidth={1.25} strokeLinejoin="round" />
        <path d="M-7,0 h14 M0,-3 v6" stroke="#1d1b18" strokeWidth={1.15} strokeLinecap="round" opacity={0.75} />
        <circle cx={8} cy={4} r={1.7} fill={led} className={ledCls} />
      </g>
    );
  }
  return (
    <g transform="translate(0,-13)" aria-hidden="true">
      <polygon points="-11.5,-11.5 11.5,-11.5 11.5,2 -11.5,2" fill="#fbf7f1" stroke="#1d1b18" strokeWidth={1.25} strokeLinejoin="round" />
      <rect x={-9} y={-9} width={18} height={8.5} rx={1.1} fill="#b7d2f0" stroke="#1d1b18" strokeWidth={0.9} />
      <circle cx={-6} cy={-6.8} r={0.9} fill="#ef6a61" />
      <circle cx={-3.5} cy={-6.8} r={0.9} fill="#e8a33a" />
      <circle cx={-1} cy={-6.8} r={0.9} fill="#4caf50" />
      <polygon points="-14.5,6.5 -11.5,2 11.5,2 14.5,6.5" fill="#dfd4c5" stroke="#1d1b18" strokeWidth={1.25} strokeLinejoin="round" />
      <line x1={-6.5} y1={4.4} x2={6.5} y2={4.4} stroke="#1d1b18" strokeWidth={0.9} opacity={0.55} />
    </g>
  );
}

const DONE_KEY = "algotrace:design-done";

function loadDone(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(DONE_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function DesignLab({ initialTopicId }: { initialTopicId?: string }) {
  const [topicId, setTopicId] = useState<string>(() => {
    const candidate = initialTopicId ?? readRoute()?.topic;
    return TOPICS.find((t) => t.id === candidate)?.id ?? "load-balancing";
  });
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [openMods, setOpenMods] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    for (const m of MODULES) map[m.id] = m.topicIds.includes(topicId) || m.id === "foundations";
    return map;
  });
  const [progressOpen, setProgressOpen] = useState(false);
  const [doneIds, setDoneIds] = useState<string[]>(() => loadDone());
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const topic: Topic = TOPICS.find((t) => t.id === topicId) ?? TOPICS[0];
  const safeIndex = Math.min(index, topic.steps.length - 1);
  const step = topic.steps[safeIndex];
  const isLast = safeIndex === topic.steps.length - 1;

  const activeModule = MODULES.find((m) => m.topicIds.includes(topic.id)) ?? MODULES[0];
  const lessonInMod = activeModule.topicIds.indexOf(topic.id) + 1;

  const markDone = (id: string) => {
    setDoneIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        window.localStorage.setItem(DONE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const goToStep = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(topic.steps.length - 1, nextIdx));
    setIndex(clamped);
    if (clamped === topic.steps.length - 1) markDone(topic.id);
  };

  useEffect(() => {
    writeRoute(`design/${topic.id}`);
  }, [topic.id]);

  useEffect(() => {
    if (!playing || isLast) return;
    const timer = window.setTimeout(() => {
      const next = Math.min(safeIndex + 1, topic.steps.length - 1);
      setIndex(next);
      if (next === topic.steps.length - 1) {
        setDoneIds((prev) => {
          if (prev.includes(topic.id)) return prev;
          const updated = [...prev, topic.id];
          try {
            window.localStorage.setItem(DONE_KEY, JSON.stringify(updated));
          } catch {
            // ignore storage errors
          }
          return updated;
        });
      }
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [playing, safeIndex, isLast, topic.id, topic.steps.length]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT")) {
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setPlaying(false);
        const next = Math.min(topic.steps.length - 1, safeIndex + 1);
        setIndex(next);
        if (next === topic.steps.length - 1) markDone(topic.id);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setPlaying(false);
        setIndex((i) => Math.max(0, i - 1));
      } else if (e.key === " ") {
        e.preventDefault();
        if (isLast) {
          setIndex(0);
          setPlaying(true);
        } else {
          setPlaying((p) => !p);
        }
      } else if (e.key === "r" || e.key === "R") {
        setIndex(0);
        setPlaying(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [topic.id, topic.steps.length, isLast, safeIndex]);

  const openTopic = (id: string) => {
    setTopicId(id);
    setIndex(0);
    setPlaying(false);
    const mod = MODULES.find((m) => m.topicIds.includes(id));
    if (mod) setOpenMods((prev) => ({ ...prev, [mod.id]: true }));
  };

  const at = (id?: string) => topic.nodes.find((n) => n[0] === id);
  const links = [...new Set(topic.steps.filter((s) => s.from && s.to).map((s) => `${s.from}|${s.to}`))];

  // Project flat coordinates onto a clean centered 620x340 isometric canvas
  const proj = (x: number, y: number) => ({
    cx: 60 + ((x - 60) / 390) * 500,
    cy: 72 + ((y - 35) / 190) * 204,
  });

  const downCount = step.down?.length ?? 0;
  const activeCount = topic.nodes.length - downCount;
  const progressPct = Math.round((doneIds.length / TOPICS.length) * 100);
  const pkt = packetMeta(step.text, downCount);
  const nextStepLabel = isLast
    ? "Replay lesson"
    : `Next: Step ${safeIndex + 2}`;

  const statusTone = downCount > 0
    ? { label: "FAILOVER", cls: "dts-tag--red" }
    : isLast
      ? { label: "RECAP", cls: "dts-tag--mint" }
      : pkt.kind === "WRITE"
        ? { label: "WRITE", cls: "dts-tag--violet" }
        : pkt.kind === "RESPONSE"
          ? { label: "RESPONSE", cls: "dts-tag--mint" }
          : { label: "REQUEST", cls: "dts-tag--sand" };

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[296px_minmax(0,1fr)_372px] lg:overflow-hidden">
      {/* LEFT COURSE SIDEBAR — exact designed-to-scale folder tree */}
      <aside className="hidden min-h-0 flex-col border-r border-[var(--line)] bg-[var(--paper)] px-5 pt-5 pb-3 lg:flex">
        <div className="flex items-center gap-2.5 text-[14.5px] font-extrabold text-[var(--ink)]">
          <FolderIcon color="slate" size={16} />
          <span>System Design</span>
          <span className="ml-auto text-[11px] font-semibold text-[var(--muted)]">
            {TOPICS.length} lessons
          </span>
        </div>

        <nav aria-label="Design modules" className="mt-4 min-h-0 flex-1 overflow-y-auto pr-1">
          {MODULES.map((mod) => {
            const isOpen = !!openMods[mod.id];
            const modDone = mod.topicIds.filter((id) => doneIds.includes(id)).length;
            return (
              <div key={mod.id} className="mb-1">
                <button
                  type="button"
                  onClick={() => setOpenMods((prev) => ({ ...prev, [mod.id]: !prev[mod.id] }))}
                  className="flex min-h-[34px] w-full items-center gap-2.5 py-1 text-left text-[13px] font-bold text-[var(--ink)]"
                >
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
                  )}
                  <FolderIcon color={mod.color} size={17} />
                  <span className="truncate">{mod.label}</span>
                  <span className="ml-auto pl-2 text-[11px] font-semibold tabular-nums text-[var(--muted-2)]">
                    {modDone}/{mod.topicIds.length}
                  </span>
                </button>

                {isOpen && (
                  <ul className="dts-tree-list space-y-1">
                    {mod.topicIds.map((id) => {
                      const t = TOPICS.find((x) => x.id === id);
                      if (!t) return null;
                      const isCur = t.id === topic.id;
                      const isDone = doneIds.includes(t.id);
                      return (
                        <li key={t.id} className="dts-tree-row">
                          <button
                            type="button"
                            onClick={() => openTopic(t.id)}
                            className={`flex min-h-[30px] w-full items-center gap-2 rounded-[8px] px-2.5 py-1 text-left text-[12.5px] transition-all ${
                              isCur
                                ? "dts-btn-pop"
                                : "border border-transparent font-medium text-[var(--ink)] hover:underline"
                            }`}
                          >
                            {isDone && !isCur ? (
                              <Check className="h-3.5 w-3.5 shrink-0 text-[var(--hl-green)]" />
                            ) : (
                              <Layers className="h-3 w-3 shrink-0 opacity-65" />
                            )}
                            <span className="truncate">{t.title}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom collapsible progress bar */}
        <div className="mt-2 -mx-2 rounded-t-lg border-t border-[var(--line)] bg-[var(--paper-2)] px-3 pt-2 pb-1">
          <button
            type="button"
            onClick={() => setProgressOpen((v) => !v)}
            className="flex h-9 w-full items-center justify-between text-[12.5px] font-extrabold uppercase tracking-wide text-[var(--ink)]"
          >
            <span>Progress</span>
            <span className="flex items-center gap-1.5 text-[12px] tabular-nums">
              {doneIds.length} / {TOPICS.length}
              <ChevronRight
                className={`h-3.5 w-3.5 text-[var(--muted)] transition-transform ${
                  progressOpen ? "rotate-90" : ""
                }`}
              />
            </span>
          </button>
          <div className="mb-2 h-3 w-full overflow-hidden rounded-[7px] border-[1.3px] border-[var(--stroke-2)] bg-[var(--bg-elevated)]">
            <div
              className="h-full border-r border-[var(--stroke-2)] transition-all duration-500"
              style={{
                width: `${progressPct}%`,
                background: "linear-gradient(var(--green), var(--green-2))",
              }}
            />
          </div>
          {progressOpen && (
            <ul className="max-h-40 space-y-1 overflow-y-auto pb-2 text-[11.5px]">
              {MODULES.map((m) => {
                const c = m.topicIds.filter((id) => doneIds.includes(id)).length;
                return (
                  <li key={m.id} className="flex items-center justify-between text-[var(--muted)]">
                    <span className="truncate">{m.label}</span>
                    <span className="font-semibold tabular-nums">
                      {c}/{m.topicIds.length}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>

      {/* CENTER SHEET — Lesson header, Isometric Stage, Timeline Stepper */}
      <main className="dts-sheet m-2.5 flex min-h-0 flex-col overflow-hidden p-3.5 lg:my-3 lg:ml-1 lg:mr-0 lg:p-4">
        {/* Mobile topic selector */}
        <div className="mb-2 flex items-center gap-2 lg:hidden">
          <select
            aria-label="Choose system design topic"
            value={topic.id}
            onChange={(e) => openTopic(e.target.value)}
            className="dts-btn-ghost h-8 flex-1 px-2 text-xs"
          >
            {TOPICS.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>
        </div>

        {/* Lesson header */}
        <div className="shrink-0 px-1 pt-1">
          <div className="text-[12px] font-medium text-[var(--ink-2)]">
            {activeModule.label} <span className="text-[var(--muted-2)]">/</span> Lesson {lessonInMod} of{" "}
            {activeModule.topicIds.length}
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
            <h1 className="flex items-center gap-2 text-[24px] font-extrabold tracking-tight text-[var(--ink)] sm:text-[28px]">
              {topic.title}
              <SpeakButton label={topic.title} text={`${topic.title}. ${topic.idea}`} />
            </h1>
            <div className="flex flex-wrap items-center gap-2">
              <span className="dts-tag dts-tag--sand">
                <Clock className="h-3 w-3" /> 5 min
              </span>
              <span className="dts-tag dts-tag--mint">
                <Signal className="h-3 w-3" /> Interactive
              </span>
              <span className="dts-tag dts-tag--violet">
                <BookOpen className="h-3 w-3" /> {topic.steps.length} steps
              </span>
            </div>
          </div>
          <p className="mt-1 truncate text-[12.5px] text-[var(--muted)]">{topic.idea}</p>
        </div>

        {/* Isometric Diagram Stage */}
        <div className="dts-stage-grid relative mt-3 flex min-h-[300px] flex-1 flex-col overflow-hidden">
          {/* Floating HUD Chips */}
          <div className="pointer-events-none absolute top-3 left-3 right-44 z-10 flex flex-wrap gap-2">
            <div className="dts-chip" data-level="good">
              <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">
                Healthy Nodes
              </span>
              <span className="text-[14px] font-extrabold tabular-nums text-[var(--ink)]">
                {activeCount} / {topic.nodes.length}
              </span>
            </div>
            <div className="dts-chip" data-level={downCount > 0 ? "bad" : "good"}>
              <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">
                Status
              </span>
              <span className="text-[14px] font-extrabold tabular-nums text-[var(--ink)]">
                {downCount > 0 ? `${downCount} offline` : "Nominal"}
              </span>
            </div>
            <div className="dts-chip hidden sm:flex" data-level="warn">
              <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--muted)]">
                Active Hop
              </span>
              <span className="text-[14px] font-extrabold tabular-nums text-[var(--ink)]">
                {step.from && step.to ? `${step.from.toUpperCase()} → ${step.to.toUpperCase()}` : "—"}
              </span>
            </div>
          </div>

          {/* Floating Stage Tool Buttons */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIndex(0);
                setPlaying(true);
              }}
              className="dts-tool"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Replay</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (isLast) {
                  setIndex(0);
                  setPlaying(true);
                } else {
                  setPlaying((p) => !p);
                }
              }}
              className={`dts-tool ${playing && !isLast ? "is-on" : ""}`}
            >
              {playing && !isLast ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{playing && !isLast ? "Pause" : "Play"}</span>
            </button>
          </div>

          {/* True Isometric-Styled SVG Diagram with cursor zoom + pan */}
          <ZoomStage
            wheelMode="always"
            hint="Scroll wheel to zoom at cursor · Drag to pan · Double-click to reset"
            className="flex-1"
            contentClassName="flex h-full items-center justify-center px-3 pt-16 pb-9"
            controlsClassName="right-3 bottom-2.5"
          >
            <svg
              viewBox="0 0 620 340"
              className="h-auto max-h-[365px] w-full max-w-[700px] select-none overflow-visible"
              role="img"
              aria-label={step.text}
            >
              <defs>
                <marker id="dts-arrow" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                  <polygon points="0 0, 7 3.5, 0 7" fill="var(--ink)" />
                </marker>
                <marker id="dts-arrow-live" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
                  <polygon points="0 0, 7 3.5, 0 7" fill="var(--accent)" />
                </marker>
              </defs>

              {/* Isometric cubic bezier edges with marching-ants flow + hover isolation */}
              {links.map((key) => {
                const [idA, idB] = key.split("|");
                const nodeA = at(idA);
                const nodeB = at(idB);
                if (!nodeA || !nodeB) return null;
                const a = proj(nodeA[2], nodeA[3]);
                const b = proj(nodeB[2], nodeB[3]);
                const isLive = key === `${step.from}|${step.to}`;
                const isBroken = step.down?.includes(idA) || step.down?.includes(idB);
                const isHovered = hoveredId !== null && (idA === hoveredId || idB === hoveredId);
                const dimEdge = hoveredId !== null && !isHovered && !isLive;
                const dx = b.cx - a.cx;
                const c1x = a.cx + dx * 0.45;
                const c2x = b.cx - dx * 0.45;
                const pathD = `M${a.cx},${a.cy} C${c1x},${a.cy} ${c2x},${b.cy} ${b.cx},${b.cy}`;
                return (
                  <g key={key} opacity={dimEdge ? 0.16 : 1} style={{ transition: "opacity 200ms ease" }}>
                    <path
                      d={pathD}
                      fill="none"
                      stroke={isBroken ? "var(--hl-red)" : isLive ? "var(--accent)" : isHovered ? "var(--ink)" : "var(--ink-2)"}
                      strokeWidth={isLive ? 2.8 : isHovered ? 2.2 : 1.6}
                      strokeDasharray={isBroken ? "6 5" : isLive ? "8 6" : "4 5"}
                      opacity={isBroken ? 0.72 : isLive ? 1 : 0.48}
                      className={isLive && !isBroken ? "dts-flow-ants" : undefined}
                      markerEnd={isLive ? "url(#dts-arrow-live)" : "url(#dts-arrow)"}
                    />
                  </g>
                );
              })}

              {/* Elevated dual-layer animated packet + floor shadow */}
              {step.from && step.to && at(step.from) && at(step.to) && (() => {
                const a = proj(at(step.from)![2], at(step.from)![3]);
                const b = proj(at(step.to)![2], at(step.to)![3]);
                const dx = b.cx - a.cx;
                const pathD = `M${a.cx},${a.cy} C${a.cx + dx * 0.45},${a.cy} ${b.cx - dx * 0.45},${b.cy} ${b.cx},${b.cy}`;
                const shadowD = `M${a.cx},${a.cy + 14} C${a.cx + dx * 0.45},${a.cy + 14} ${b.cx - dx * 0.45},${b.cy + 14} ${b.cx},${b.cy + 14}`;
                return (
                  <g key={`${topic.id}-${safeIndex}`}>
                    <ellipse rx={5.5} ry={2.4} fill="rgba(29,27,24,0.2)">
                      <animateMotion dur="1.4s" repeatCount="indefinite" path={shadowD} />
                    </ellipse>
                    <g>
                      <circle r={11} fill={pkt.color} opacity={0.28} />
                      <circle r={7} fill={pkt.color} stroke="#1d1b18" strokeWidth={1.7} />
                      <circle cx={-2} cy={-2} r={1.8} fill="#ffffff" opacity={0.75} />
                      <animateMotion dur="1.4s" repeatCount="indefinite" path={pathD} />
                    </g>
                  </g>
                );
              })()}

              {/* Isometric extruded bevelled pastel nodes with lift + hover focus */}
              {topic.nodes.map(([id, label, x, y]) => {
                const { cx, cy } = proj(x, y);
                const isDown = step.down?.includes(id);
                const isLive = id === step.from || id === step.to;
                const isHov = hoveredId === id;
                const liftY = isLive && !isDown ? -5 : isHov ? -3 : 0;
                const pal = roleStyle(label);
                const w = 52;
                const h = 24;
                const d = 14;
                return (
                  <g
                    key={id}
                    className="dts-iso-node cursor-pointer"
                    transform={`translate(${cx},${cy + liftY})`}
                    opacity={isDown ? 0.52 : hoveredId && !isHov && !isLive ? 0.68 : 1}
                    onMouseEnter={() => setHoveredId(id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    {/* Dynamic drop shadow ellipse staying grounded beneath lift */}
                    <ellipse
                      cx={0}
                      cy={h + d - 2 - liftY * 0.85}
                      rx={isLive ? w - 3 : w - 6}
                      ry={isLive ? 11.5 : 10}
                      fill={isLive ? "rgba(29,27,24,0.18)" : "rgba(29,27,24,0.11)"}
                    />
                    {/* Active ambient ring halo */}
                    {isLive && !isDown && (
                      <polygon
                        points={`0,${-h - 4} ${w + 6},0 0,${h + 4} ${-w - 6},0`}
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth={1.6}
                        opacity={0.38}
                      />
                    )}
                    {/* Left extruded face */}
                    <polygon
                      points={`${-w},0 0,${h} 0,${h + d} ${-w},${d}`}
                      fill={isDown ? "#f8d5cf" : pal.left}
                      stroke="#1d1b18"
                      strokeWidth={isLive ? 2 : 1.5}
                      strokeLinejoin="round"
                    />
                    {/* Right extruded face */}
                    <polygon
                      points={`${w},0 0,${h} 0,${h + d} ${w},${d}`}
                      fill={isDown ? "#ebbcb3" : pal.right}
                      stroke="#1d1b18"
                      strokeWidth={isLive ? 2 : 1.5}
                      strokeLinejoin="round"
                    />
                    {/* Top diamond face */}
                    <polygon
                      points={`0,${-h} ${w},0 0,${h} ${-w},0`}
                      fill={isDown ? "#fbebe7" : pal.top}
                      stroke={isDown ? "#c0392b" : isLive ? "var(--accent)" : "#1d1b18"}
                      strokeWidth={isLive || isDown ? 2.4 : 1.6}
                      strokeLinejoin="round"
                    />
                    {/* Subtle inner bevel sheen */}
                    <polygon
                      points={`0,${-h + 4} ${w - 8},0 0,${h - 4} ${-w + 8},0`}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={1}
                      opacity={0.5}
                    />
                    {/* Original 3D miniature icon on top of tile */}
                    <IsoGlyph kind={pal.kind} isDown={isDown} isLive={isLive} />
                    {/* Floating crisp pill label */}
                    <g transform={`translate(0, ${-h - 19})`}>
                      {(() => {
                        const txt = isDown ? `${label} ✕` : label;
                        const pillW = Math.max(74, Math.ceil(txt.length * 6.8 + 18));
                        return (
                          <>
                            <rect
                              x={-pillW / 2}
                              y={-11}
                              width={pillW}
                              height={21}
                              rx={10.5}
                              fill="var(--bg-elevated)"
                              stroke={isDown ? "#c0392b" : isLive ? "var(--accent)" : "#1d1b18"}
                              strokeWidth={1.4}
                            />
                            <text
                              textAnchor="middle"
                              y={3.5}
                              fontSize={10}
                              fontWeight={700}
                              fill={isDown ? "#c0392b" : "var(--ink)"}
                              fontFamily="var(--font-mono)"
                            >
                              {txt}
                            </text>
                          </>
                        );
                      })()}
                    </g>
                  </g>
                );
              })}
            </svg>
          </ZoomStage>

          {/* Stage bottom legend */}
          <div className="pointer-events-none absolute bottom-2.5 left-3.5 flex items-center gap-3.5 text-[10.5px] font-semibold text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full border border-[#1d1b18] bg-[#f3b47f]" />
              request
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full border border-[#1d1b18] bg-[#7fc278]" />
              response
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full border border-[#1d1b18] bg-[#b9a0e0]" />
              write
            </span>
            <span className="inline-flex items-center gap-1.5">
              <i className="h-2.5 w-2.5 rounded-full border border-[#1d1b18] bg-[#ef6a61]" />
              failover
            </span>
          </div>
        </div>

        {/* Bottom IN THIS LESSON Dot Timeline Stepper */}
        <div className="dts-card mt-3 shrink-0 px-3.5 py-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-extrabold uppercase tracking-wide text-[var(--ink)]">
              In this lesson
            </span>
            <span className="font-semibold tabular-nums text-[var(--muted)]">
              Step {safeIndex + 1} of {topic.steps.length}
            </span>
          </div>

          <div className="relative mt-2.5">
            <div
              className="absolute top-[13px] right-4 left-4 h-[1.5px] bg-[var(--line-strong)]"
              aria-hidden="true"
            >
              <div
                className="h-full bg-[var(--stroke-on)] transition-all duration-500"
                style={{
                  width: `${topic.steps.length > 1 ? (safeIndex / (topic.steps.length - 1)) * 100 : 100}%`,
                }}
              />
            </div>

            <ol
              className="relative grid gap-1"
              style={{ gridTemplateColumns: `repeat(${topic.steps.length}, minmax(0, 1fr))` }}
            >
              {topic.steps.map((st, i) => {
                const isDone = i < safeIndex;
                const isCur = i === safeIndex;
                return (
                  <li key={i} className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => {
                        setPlaying(false);
                        goToStep(i);
                      }}
                      className={`grid h-[26px] w-[26px] cursor-pointer place-items-center text-[11px] font-bold transition-all ${
                        isCur
                          ? "dts-btn-pop scale-105"
                          : isDone
                            ? "border-[1.3px] border-[var(--stroke-2)] bg-[var(--green-tile)] text-[var(--ink)]"
                            : "border-[1.3px] border-[var(--line-strong)] bg-[var(--card)] text-[var(--muted)] hover:bg-[var(--bg-elevated)]"
                      }`}
                      style={{ borderRadius: 9999 }}
                      aria-label={`Step ${i + 1}`}
                    >
                      {i + 1}
                    </button>
                    <span
                      className={`mt-1 hidden truncate text-center text-[10px] sm:block ${
                        isCur ? "font-bold text-[var(--ink)]" : "text-[var(--muted)]"
                      }`}
                    >
                      {st.from && st.to ? `${st.from.toUpperCase()}→${st.to.toUpperCase()}` : `Step ${i + 1}`}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </main>

      {/* RIGHT RAIL — Guide Card + YOU'LL LEARN Card */}
      <aside className="flex min-h-0 flex-col gap-3 p-2.5 lg:p-3 lg:pl-3.5">
        {/* Top Guide Card */}
        <section className="dts-card flex min-h-0 flex-1 flex-col p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11.5px] font-extrabold uppercase tracking-wide text-[var(--ink)]">
              Step {safeIndex + 1} / {topic.steps.length}
            </span>
            <span className={`dts-tag h-[22px] px-2.5 text-[10px] uppercase tracking-wider ${statusTone.cls}`}>
              {statusTone.label}
            </span>
          </div>

          <div key={`${topic.id}-${safeIndex}`} className="dts-step-in mt-3 min-h-0 flex-1 space-y-3 overflow-y-auto pr-1" aria-live="polite">
            <h2 className="flex items-start gap-2 text-[17px] font-extrabold leading-snug text-[var(--ink)]">
              <span>{step.from && step.to ? `${at(step.from)?.[1]} → ${at(step.to)?.[1]}` : topic.title}</span>
              <SpeakButton label="step" text={step.text} />
            </h2>
            <p className="text-[12.8px] leading-relaxed text-[var(--ink-2)]">{step.text}</p>

            <div className={`dts-callout ${downCount > 0 ? "dts-callout--warn" : "dts-callout--insight"}`}>
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[8px] border-[1.3px] border-[var(--stroke-2)] bg-[var(--bg-elevated)]">
                {downCount > 0 ? (
                  <Zap className="h-3.5 w-3.5 text-[var(--hl-red)]" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5 text-[var(--hl-purple)]" />
                )}
              </span>
              <div>
                <div className="text-[9.5px] font-extrabold uppercase tracking-wider text-[var(--muted)]">
                  {downCount > 0 ? "Failure Handling" : "Key Idea"}
                </div>
                <p className="mt-0.5 text-[12px] leading-relaxed text-[var(--ink-2)]">
                  {downCount > 0
                    ? `Traffic automatically reroutes around ${step.down?.map((id) => at(id)?.[1] ?? id).join(", ")} to keep the service available.`
                    : topic.idea}
                </p>
              </div>
            </div>
          </div>

          {/* Tactile Back / Next controls */}
          <div className="mt-4 flex items-center gap-2.5">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => {
                setPlaying(false);
                setIndex((i) => Math.max(0, i - 1));
              }}
              className="dts-btn-ghost inline-flex h-[38px] items-center gap-1.5 px-3.5 text-[12.5px]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
            <button
              type="button"
              onClick={() => {
                if (isLast) {
                  setIndex(0);
                  setPlaying(true);
                } else {
                  setPlaying(false);
                  goToStep(safeIndex + 1);
                }
              }}
              className="dts-btn-pop inline-flex h-[38px] min-w-0 flex-1 items-center justify-between gap-2 px-4 text-[12.5px]"
            >
              <span className="truncate">{nextStepLabel}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          </div>
          <div className="mt-2.5 flex items-center justify-center gap-2 text-[10px] text-[var(--muted-2)]">
            <kbd className="rounded border border-[var(--line-strong)] bg-[var(--bg-elevated)] px-1">←</kbd>
            <kbd className="rounded border border-[var(--line-strong)] bg-[var(--bg-elevated)] px-1">→</kbd>
            step ·
            <kbd className="rounded border border-[var(--line-strong)] bg-[var(--bg-elevated)] px-1">R</kbd>
            replay ·
            <kbd className="rounded border border-[var(--line-strong)] bg-[var(--bg-elevated)] px-1">Space</kbd>
            pause
          </div>
        </section>

        {/* Bottom YOU'LL LEARN Card */}
        <section className="dts-card shrink-0 p-3.5">
          <div className="text-[11.5px] font-extrabold uppercase tracking-wide text-[var(--ink)]">
            You&apos;ll learn
          </div>
          <ul className="mt-2 space-y-1.5 text-[11.5px]">
            {topic.steps.slice(0, 4).map((s, i) => {
              const hit = i <= safeIndex;
              return (
                <li
                  key={i}
                  className={`flex items-start gap-2.5 transition-colors ${
                    hit ? "text-[var(--ink)]" : "text-[var(--muted)]"
                  }`}
                >
                  <span
                    className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border-[1.3px] ${
                      hit
                        ? "border-[#1f3b1c] bg-[#a6d38b] text-[#12240f]"
                        : "border-[var(--line-strong)] bg-[var(--bg-elevated)]"
                    }`}
                  >
                    {hit && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </span>
                  <span className="line-clamp-1">{s.text}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </aside>
    </div>
  );
}
