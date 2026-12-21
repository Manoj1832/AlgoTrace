"use client";

import { Square, Volume2 } from "lucide-react";
import { useEffect, useId, useSyncExternalStore } from "react";
import { chunkText } from "@/utils/speech";

// One voice for the whole page: `active` is the id of the button that is speaking.
let active: string | null = null;
const listeners = new Set<() => void>();
const set = (id: string | null) => {
  active = id;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
const supported = () => typeof window !== "undefined" && "speechSynthesis" in window;

function stop() {
  set(null);
  window.speechSynthesis.cancel();
}

if (supported()) window.addEventListener("pagehide", stop);

function speak(id: string, text: string) {
  stop();
  const chunks = chunkText(text);
  if (!chunks.length) return;
  set(id);
  // Voices may load late; if none are listed yet the browser default is used.
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find((v) => v.lang === "en-IN") ?? voices.find((v) => v.lang.startsWith("en"));
  const next = (i: number) => {
    if (active !== id) return;
    if (i >= chunks.length) return set(null);
    const u = new SpeechSynthesisUtterance(chunks[i]);
    u.lang = voice?.lang ?? "en-US";
    if (voice) u.voice = voice;
    u.onend = () => next(i + 1);
    u.onerror = () => {
      if (active === id) set(null);
    };
    window.speechSynthesis.speak(u);
  };
  next(0);
}

export function SpeakButton({ text, label }: { text: string; label: string }) {
  const id = useId();
  const speaking = useSyncExternalStore(subscribe, () => active === id, () => false);
  // Stop when the content leaves the screen (next question, subject switch).
  useEffect(
    () => () => {
      if (active === id) stop();
    },
    [id, text],
  );
  if (!supported()) return null;
  const title = speaking ? "Stop reading" : `Read aloud: ${label}`;
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={speaking}
      onClick={() => (speaking ? stop() : speak(id, text))}
      className="ml-1.5 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md align-middle text-(--accent) hover:bg-(--accent-soft) aria-pressed:bg-(--accent-soft)"
    >
      {speaking ? <Square size={13} aria-hidden="true" /> : <Volume2 size={15} aria-hidden="true" />}
    </button>
  );
}
