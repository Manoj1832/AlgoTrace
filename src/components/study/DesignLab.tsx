"use client";

import { useEffect, useState } from "react";
import { readRoute, writeRoute } from "@/utils/route";
import { TOPICS } from "./designTopics";
import { SpeakButton } from "./SpeakButton";

const button = "cursor-pointer rounded-md border border-(--border-strong) px-3 py-1.5 text-xs font-semibold disabled:opacity-40";

/** Step-through system design diagrams. */
export function DesignLab() {
  const [topicId, setTopicId] = useState(() => TOPICS.find((t) => t.id === readRoute()?.topic)?.id ?? TOPICS[0].id);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const topic = TOPICS.find((t) => t.id === topicId)!;
  const step = topic.steps[index];
  const last = index === topic.steps.length - 1;
  const at = (id?: string) => topic.nodes.find((n) => n[0] === id)!;

  useEffect(() => writeRoute(`design/${topicId}`), [topicId]);
  useEffect(() => {
    if (!playing || last) return;
    const timer = setTimeout(() => setIndex((i) => i + 1), 3500);
    return () => clearTimeout(timer);
  }, [playing, index, last]);

  const open = (id: string) => {
    setTopicId(id);
    setIndex(0);
    setPlaying(false);
  };
  const links = [...new Set(topic.steps.map((s) => `${s.from}|${s.to}`))];

  return (
    <div className="mx-auto w-full max-w-3xl space-y-3 overflow-y-auto p-4">
      <nav aria-label="Design topics" className="flex flex-wrap gap-2">
        {TOPICS.map((t) => (
          <button key={t.id} type="button" aria-pressed={t.id === topicId} onClick={() => open(t.id)}
            className={`${button} aria-pressed:border-(--accent) aria-pressed:text-(--accent)`}>
            {t.title}
          </button>
        ))}
      </nav>
      <h1 className="text-2xl font-bold">
        {topic.title}
        <SpeakButton label={topic.title} text={`${topic.title}. ${topic.idea}`} />
      </h1>
      <p className="text-(--text-secondary)">{topic.idea}</p>

      <svg viewBox="0 0 520 260" className="w-full rounded-lg border border-(--border-subtle) bg-(--bg-surface)" role="img" aria-label={step.text}>
        {links.map((key) => {
          const [a, b] = key.split("|").map(at);
          const live = key === `${step.from}|${step.to}`;
          return <line key={key} x1={a[2]} y1={a[3]} x2={b[2]} y2={b[3]} stroke={live ? "var(--accent)" : "var(--border-strong)"} strokeWidth={live ? 3 : 1.5} />;
        })}
        {step.from && step.to && (
          <circle key={`${topicId}-${index}`} r={7} fill="var(--accent)">
            <animateMotion dur="1.4s" repeatCount="indefinite" path={`M${at(step.from)[2]},${at(step.from)[3]} L${at(step.to)[2]},${at(step.to)[3]}`} />
          </circle>
        )}
        {topic.nodes.map(([id, label, x, y]) => {
          const down = step.down?.includes(id);
          const live = id === step.from || id === step.to;
          return (
            <g key={id} opacity={down ? 0.45 : 1}>
              <rect x={x - 52} y={y - 22} width={104} height={44} rx={8} fill="var(--bg-elevated)"
                stroke={down ? "var(--hl-red)" : live ? "var(--accent)" : "var(--border-strong)"} strokeWidth={live || down ? 2.5 : 1} />
              <text x={x} y={y + 4} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--text-primary)">
                {down ? `${label} ✕` : label}
              </text>
            </g>
          );
        })}
      </svg>

      <p aria-live="polite" className="min-h-14 leading-6">
        <strong>Step {index + 1} of {topic.steps.length}.</strong> {step.text}
        <SpeakButton label="step" text={step.text} />
      </p>
      <div className="flex gap-2">
        <button type="button" className={button} disabled={index === 0} onClick={() => { setPlaying(false); setIndex(index - 1); }}>Back</button>
        <button type="button" className={button} onClick={() => { if (last) setIndex(0); setPlaying(last || !playing); }}>
          {playing && !last ? "Pause" : last ? "Replay" : "Play"}
        </button>
        <button type="button" className={button} disabled={last} onClick={() => { setPlaying(false); setIndex(index + 1); }}>Next</button>
      </div>
    </div>
  );
}
