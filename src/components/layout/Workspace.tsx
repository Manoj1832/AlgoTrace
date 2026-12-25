"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Code2,
  Cpu,
  ExternalLink,
  FileText,
  Flag,
  Layers,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Pencil,
  Search,
  Sun,
} from "lucide-react";
import {
  Group,
  Panel,
  Separator,
  useDefaultLayout,
  useGroupRef,
  usePanelRef,
} from "react-resizable-panels";
import { MotionConfig } from "framer-motion";
import { Theme } from "@astryxdesign/core/theme";
import { themes, defaultThemeSlug } from "@/astryx-themes";
import type { ListView } from "@/engine/lists/model";
import type { ProblemDefinition } from "@/engine/types";
import { Fundamentals } from "../study/Fundamentals";
import { LessonView } from "../visualizers/LessonView";
import { useTraceSteps } from "@/engine/lessons/useTraceSteps";
import { usePlayback } from "@/engine/playback/usePlayback";
import { CATALOG } from "@/problems/catalog";
import { loadProblem } from "@/problems/registry";
import { useAppStore } from "@/stores/useAppStore";
import { cn } from "@/utils/cn";
import { Sidebar } from "./Sidebar";
import { CodePanel } from "@/components/editor/CodePanel";
import { VisualizerHost } from "@/components/visualizers/VisualizerHost";
import { InputTraceBar } from "@/components/visualizers/InputTraceBar";
import { PlaybackControls } from "@/components/simulation/PlaybackControls";
import { DryRunTable } from "@/components/simulation/DryRunTable";
import { CustomInputModal } from "@/components/simulation/CustomInputModal";
import { VariableDiff } from "../visualizers/VariableDiff";
import { DesignLab } from "../study/DesignLab";
import { readRoute, writeRoute } from "@/utils/route";
import { QuestionModal } from "@/components/simulation/QuestionModal";
import { CommandSearch, type SearchSelection } from "./CommandSearch";
import { AlgoTraceLogo } from "./FolderIcon";
import { ZoomStage } from "./ZoomCanvas";

type CenterTab = "dry-run" | "intuition" | "complexity" | "edge-cases" | "interview" | "notes";
type MobileTab = "visualize" | "code" | "notes";

const emptySubscribe = () => () => {};

const safeLocalStorage = {
  getItem: (key: string) =>
    typeof window !== "undefined" ? window.localStorage.getItem(key) : null,
  setItem: (key: string, value: string) => {
    if (typeof window !== "undefined") window.localStorage.setItem(key, value);
  },
};

function VerticalGrip() {
  return (
    <div className="trace-grip-pill-v" aria-hidden="true">
      <span className="trace-grip-dot" />
      <span className="trace-grip-dot" />
      <span className="trace-grip-dot" />
      <span className="trace-grip-dot" />
    </div>
  );
}

function HorizontalGrip() {
  return (
    <div className="trace-grip-pill-h" aria-hidden="true">
      <span className="trace-grip-dot" />
      <span className="trace-grip-dot" />
      <span className="trace-grip-dot" />
      <span className="trace-grip-dot" />
    </div>
  );
}

export function Workspace() {
  const [section, setSection] = useState(() => {
    const s = readRoute()?.section;
    return s === "cs" ? "CS Fundamentals" : s === "design" ? "System Design" : "DSA";
  });
  const dsa = section === "DSA";
  const {
    language,
    setLanguage,
    theme,
    toggleTheme,
    mode,
    setMode,
    solvedIds,
    revisionIds,
    bookmarkedIds,
    notes,
    setNote,
    toggleSolved,
    toggleRevision,
    toggleBookmark,
    lastVisitedId,
    visitProblem,
  } = useAppStore();

  const [activeId, setActiveId] = useState<number>(() => {
    const linked = readRoute()?.problem;
    return CATALOG.some((c) => c.id === linked) ? linked! : lastVisitedId || 167;
  });
  const [problem, setProblem] = useState<ProblemDefinition | null>(null);
  const [loadedId, setLoadedId] = useState<number | null>(null);
  const [activeApproachId, setActiveApproachId] = useState<string>("");
  const [customInput, setCustomInput] = useState<Record<string, unknown> | null>(null);
  const [exampleIdx, setExampleIdx] = useState(0);
  const [inputModalOpen, setInputModalOpen] = useState(false);
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [designTopicId, setDesignTopicId] = useState<string | undefined>(() => readRoute()?.topic);
  const [designKey, setDesignKey] = useState(0);
  const [fullscreenPane, setFullscreenPane] = useState<"none" | "viz" | "code">("none");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>("visualize");
  const [centerTab, setCenterTab] = useState<CenterTab>("dry-run");
  const [bottomCollapsed, setBottomCollapsed] = useState(false);
  const [solutionRevealed, setSolutionRevealed] = useState(true);
  const [hintRevealed, setHintRevealed] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);
  const loading = loadedId !== activeId;

  useEffect(() => {
    if (section === "DSA") writeRoute(`dsa/${activeId}`);
    else if (section === "System Design" && readRoute()?.section !== "design") writeRoute("design");
  }, [section, activeId]);

  // A hand-edited or pasted hash loads that page.
  useEffect(() => {
    const onHash = () => {
      if (readRoute()) window.location.reload();
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  // react-resizable-panels refs & persisted layouts (client-only safe)
  const hGroupRef = useGroupRef();
  const vGroupRef = useGroupRef();
  const bottomPanelRef = usePanelRef();

  const hLayout = useDefaultLayout({
    id: "trace-h-layout-v2",
    storage: safeLocalStorage,
  });
  const vLayout = useDefaultLayout({
    id: "trace-v-layout-v2",
    storage: safeLocalStorage,
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    root.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    let cancelled = false;

    loadProblem(activeId).then((loaded) => {
      if (cancelled) return;
      setProblem(loaded);
      setLoadedId(activeId);
      if (loaded) {
        const optimal = loaded.approaches.find((a) => a.isOptimal) ?? loaded.approaches[0];
        setActiveApproachId(optimal.id);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [activeId]);

  useEffect(() => {
    if (!dsa || mode !== "interview") return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [mode,dsa]);

  const handleSelectProblem = (id: number) => {
    setActiveId(id);
    setCustomInput(null);
    setExampleIdx(0);
    setHintRevealed(false);
    setElapsedSec(0);
    setSolutionRevealed(mode === "learn");
    visitProblem(id);
    setDrawerOpen(false); // Auto-close overlay drawer after selection
  };

  const handleResetH = () => {
    hGroupRef.current?.setLayout({ left: 64, code: 36 });
  };

  const handleResetV = () => {
    setBottomCollapsed(false);
    vGroupRef.current?.setLayout({ viz: 72, bottom: 28 });
  };

  const handleToggleBottom = () => {
    const panel = bottomPanelRef.current;
    if (!panel) return;
    if (bottomCollapsed) {
      panel.expand();
      setBottomCollapsed(false);
    } else {
      panel.collapse();
      setBottomCollapsed(true);
    }
  };

  const catalogEntry = useMemo(
    () => CATALOG.find((c) => c.id === activeId) ?? CATALOG[0],
    [activeId]
  );

  const activeApproach = useMemo(() => {
    if (!problem) return null;
    return (
      problem.approaches.find((a) => a.id === activeApproachId) ??
      problem.approaches[0]
    );
  }, [problem, activeApproachId]);

  const activeInput = useMemo(() => {
    if (customInput) return customInput;
    if (!problem) return {};
    return problem.examples[exampleIdx]?.input ?? problem.examples[0]?.input ?? {};
  }, [problem, customInput, exampleIdx]);

  const {steps,traceError:simulationError,pending} = useTraceSteps(activeApproach,activeInput);
  const playback = usePlayback(steps, dsa && !inputModalOpen && !questionModalOpen && !drawerOpen && !searchOpen);
  const { restart: restartPlayback, pause: pausePlayback } = playback;

  const handleSearchSelect = (sel: SearchSelection) => {
    pausePlayback();
    setDrawerOpen(false);
    setQuestionModalOpen(false);
    setInputModalOpen(false);
    if (sel.kind === "design" && sel.topicId) {
      setDesignTopicId(sel.topicId);
      setDesignKey((k) => k + 1);
      setSection("System Design");
      writeRoute(`design/${sel.topicId}`);
    } else if (sel.kind === "dsa" && sel.problemId) {
      setSection("DSA");
      handleSelectProblem(sel.problemId);
    }
  };

  useEffect(() => {
    restartPlayback();
  }, [activeId, activeApproachId, customInput, exampleIdx, restartPlayback]);

  // Trace Engine v2: pause playback when switching Java <-> Python (preserving step cursor)
  useEffect(() => {
    pausePlayback();
  }, [language, pausePlayback]);

  const isSolved = solvedIds.includes(activeId);
  const isRevision = revisionIds.includes(activeId);
  const isBookmarked = bookmarkedIds.includes(activeId);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const activeLines = playback.currentStep
    ? language === "java"
      ? playback.currentStep.javaLines
      : playback.currentStep.pythonLines
    : [];

  const lesson = playback.currentStep?.lesson;
  const listView = Boolean(playback.currentStep?.dataStructures.listView);
  let nextLink = -1;
  if (listView) {
    for (let i = playback.stepIndex + 1; i < steps.length; i++) {
      if ((steps[i].dataStructures.listView as ListView)?.change) {
        nextLink = i;
        break;
      }
    }
  }
  const dryRunRows = lesson || listView ? steps.slice(0, playback.stepIndex+1).reverse() : steps.filter((s) => s.dryRun);
  const noteText = notes[activeId] ?? "";

  const leftVizContent = loading ? (
    <div className="dts-sheet flex h-full items-center justify-center text-xs text-[var(--muted)]">
      Loading problem...
    </div>
  ) : !problem || !activeApproach ? (
    <div className="dts-sheet flex h-full items-center justify-center p-4 text-xs text-[var(--muted)]">
      Problem not found.
    </div>
  ) : (
    <div className="dts-sheet flex h-full min-h-0 flex-col overflow-hidden">
      {/* Compact top toolbar — optimized for 1366x768 */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <h1 className="truncate text-[16px] font-extrabold tracking-tight text-[var(--ink)]">
            {problem.id}. {problem.title}
          </h1>
          <span
            className={cn(
              "dts-tag h-[22px] px-2.5 text-[10.5px]",
              problem.difficulty === "Easy"
                ? "dts-tag--mint"
                : problem.difficulty === "Medium"
                  ? "dts-tag--sand"
                  : "dts-tag--red"
            )}
          >
            {problem.difficulty}
          </span>
          <button
            type="button"
            onClick={() => setQuestionModalOpen(true)}
            className="dts-btn-ghost inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 px-2.5 text-[11px]"
          >
            <FileText className="h-3.5 w-3.5" />
            <span>View question</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <select
            id="example-select"
            name="example"
            value={customInput ? "custom" : String(exampleIdx)}
            onChange={(e) => {
              if (e.target.value === "custom") setInputModalOpen(true);
              else {
                setCustomInput(null);
                setExampleIdx(Number(e.target.value));
              }
            }}
            aria-label="Select example"
            className="dts-btn-ghost h-7 cursor-pointer px-2 text-[11px] focus:outline-none"
          >
            {problem.examples.map((ex, i) => (
              <option key={ex.name} value={String(i)}>
                Example {i + 1}
              </option>
            ))}
            {customInput && <option value="custom">Custom</option>}
          </select>

          <button
            type="button"
            onClick={() => setInputModalOpen(true)}
            className="dts-btn-ghost inline-flex h-7 cursor-pointer items-center gap-1.5 px-2.5 text-[11px]"
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>Edit input</span>
          </button>

          <div className="hidden lg:block">
            <button
              type="button"
              onClick={() =>
                setFullscreenPane(fullscreenPane === "viz" ? "none" : "viz")
              }
              title={fullscreenPane === "viz" ? "Exit fullscreen" : "Fullscreen visualization"}
              aria-label={fullscreenPane === "viz" ? "Exit fullscreen" : "Fullscreen visualization"}
              className="dts-btn-ghost grid h-7 w-7 cursor-pointer place-items-center"
            >
              {fullscreenPane === "viz" ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Scrollable visualization canvas on isometric grid stage with cursor zoom + pan */}
      <ZoomStage
        wheelMode="smart"
        hint="Scroll wheel (or Ctrl+wheel) to zoom at cursor · Drag to pan · Double-click to reset"
        className="dts-stage-grid mx-3 mt-3"
        contentClassName="px-4 py-3 pb-10"
      >
        <div className="mx-auto max-w-2xl space-y-3">
          {/* Practice / Interview hint bar */}
          {mode !== "learn" && (
            <div className="flex items-center justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-1.5 text-xs">
              <span className="text-[var(--text-secondary)]">
                {hintRevealed
                  ? problem.explanation.hints[0]
                  : "Hint hidden — think through the pattern first."}
              </span>
              <button
                type="button"
                onClick={() => setHintRevealed((v) => !v)}
                className="shrink-0 font-semibold text-[var(--accent)] hover:underline"
              >
                {hintRevealed ? "Hide" : "Show hint"}
              </button>
            </div>
          )}

          {/* Compact always-visible Given Input strip (with live pointer highlight) */}
          {pending ? <p role="status">Preparing steps…</p> : lesson ?
            <LessonView key={activeId} id={activeId} input={activeInput} steps={steps} index={playback.stepIndex} jump={playback.jumpTo}/> :
            listView ? (
              <header className="flex items-center gap-3 text-xs">
                <p className="min-w-0 flex-1 overflow-x-auto font-mono whitespace-nowrap text-[var(--text-secondary)]">
                  Input {JSON.stringify(activeInput)}
                </p>
                {nextLink >= 0 && (
                  <button type="button" className="shrink-0 cursor-pointer font-semibold text-[var(--accent)] hover:underline"
                    onClick={() => playback.jumpTo(nextLink)}>Next link →</button>
                )}
              </header>
            ) : <InputTraceBar input={activeInput} step={playback.currentStep} />}

          {/* Visible failure diagnostic (never emits a partial answer on error) */}
          {simulationError && (
            <div
              role="alert"
              className="rounded-md border border-[var(--hl-red)] bg-[var(--hl-red-bg)] px-3 py-2 text-xs text-[var(--text-primary)]"
            >
              <div className="font-semibold text-[var(--hl-red)]">
                Simulation stopped without partial result
              </div>
              <div className="mt-0.5 font-mono text-[11px]">{simulationError}</div>
            </div>
          )}

          {/* SVG Visualizer Stage */}
          {!pending && !lesson && !simulationError && playback.currentStep && (
            <VisualizerHost
              type={problem.visualizer}
              step={playback.currentStep}
            />
          )}

          {!pending && !lesson && !listView && !simulationError && playback.currentStep && playback.previousStep && (
            <VariableDiff prev={playback.previousStep.variables} next={playback.currentStep.variables} />
          )}

          {/* Condition + Explanation Banner (ARIA live region for step changes) */}
          {!lesson && !listView && playback.currentStep && (
            <div className="flex justify-center">
              <div
                role="status"
                aria-live="polite"
                className="inline-flex flex-wrap items-center justify-center gap-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-center text-xs shadow-2xs sm:text-[13px]"
              >
                {playback.currentStep.condition && (
                  <>
                    <span className="font-mono font-semibold text-[var(--text-primary)]">
                      {playback.currentStep.condition}
                    </span>
                    <span className="text-[var(--accent)]">→</span>
                  </>
                )}
                <span className="font-semibold text-[var(--text-primary)]">
                  {playback.currentStep.explanation}
                </span>
              </div>
            </div>
          )}
        </div>
      </ZoomStage>

      {/* Permanently visible playback controls footer */}
      <div className="mt-2 shrink-0 border-t border-[var(--line)] px-4 py-2.5">
        {playback.view === "output" && !playback.currentVisibleInView && (
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]">
            <span>Hidden in Output view — showing current raw step until Next/Previous.</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => playback.jumpNextDecision()}
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                Next decision
              </button>
              <button
                type="button"
                onClick={() => playback.setView("full")}
                className="font-semibold text-[var(--accent)] hover:underline"
              >
                Show full
              </button>
            </div>
          </div>
        )}
        <PlaybackControls
          stepIndex={playback.stepIndex}
          totalSteps={playback.totalSteps}
          isPlaying={playback.isPlaying}
          speed={playback.speed}
          view={playback.view}
          onViewChange={playback.setView}
          onTogglePlay={playback.togglePlay}
          onPrev={playback.prev}
          onNext={playback.next}
          onRestart={playback.restart}
          onJumpTo={playback.jumpTo}
          onJumpNextDecision={playback.jumpNextDecision}
          onJumpNextOutput={playback.jumpNextOutput}
          onStepInto={playback.stepInto}
          onStepOver={playback.stepOver}
          onStepOut={playback.stepOut}
          onSpeedChange={playback.setSpeed}
        />
      </div>
    </div>
  );

  const bottomTabsPanel = problem && activeApproach ? (
    <div className="dts-sheet flex h-full min-h-0 flex-col overflow-hidden">
      {/* Header row with WAI-ARIA underline tabs + collapse toggle */}
      <div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] px-3.5">
        <div
          className="flex items-center gap-4 overflow-x-auto"
          role="tablist"
          aria-label="Problem details"
        >
          {(
            [
              { id: "dry-run", label: "Dry run" },
              { id: "intuition", label: "Intuition" },
              { id: "complexity", label: "Complexity" },
              { id: "edge-cases", label: "Edge cases" },
              { id: "interview", label: "Follow-ups" },
              { id: "notes", label: "Notes" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={centerTab === t.id}
              onClick={() => {
                setCenterTab(t.id);
                if (bottomCollapsed) {
                  bottomPanelRef.current?.expand();
                  setBottomCollapsed(false);
                }
              }}
              className={cn(
                "shrink-0 border-b-2 py-2 text-xs font-semibold transition-colors",
                centerTab === t.id
                  ? "border-[var(--accent)] text-[var(--text-primary)]"
                  : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleToggleBottom}
          className="ml-2 rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
          title={bottomCollapsed ? "Expand panel" : "Collapse panel"}
          aria-label={bottomCollapsed ? "Expand bottom panel" : "Collapse bottom panel"}
        >
          {bottomCollapsed ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Scrollable tab body */}
      {!bottomCollapsed && (
        <div className="min-h-0 flex-1 overflow-auto p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          {centerTab === "dry-run" && (
            <DryRunTable
              rows={dryRunRows}
              columns={activeApproach.dryRunColumns}
              activeStepIndex={playback.stepIndex}
              onSelectStep={playback.jumpTo}
            />
          )}

          {centerTab === "intuition" && (
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <div className="mb-1 text-xs font-medium text-[var(--text-muted)]">
                  Problem
                </div>
                <p className="text-[var(--text-primary)]">{problem.explanation.problem}</p>
                <div className="mb-1 mt-3 text-xs font-medium text-[var(--text-muted)]">
                  Why it works
                </div>
                <p>{problem.explanation.whyItWorks}</p>
              </div>
              <div>
                <div className="mb-1 text-xs font-medium text-[var(--text-muted)]">
                  Intuition
                </div>
                <ul className="list-disc space-y-1 pl-4 text-[var(--text-primary)]">
                  {problem.explanation.intuition.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
                <div className="mb-1 mt-3 text-xs font-medium text-[var(--hl-red)]">
                  Common mistake
                </div>
                <ul className="list-disc space-y-1 pl-4">
                  {problem.explanation.commonMistake.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {centerTab === "complexity" && (
            <div className="space-y-2.5">
              <table className="w-full border-collapse font-mono text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-left text-[var(--text-muted)]">
                    <th className="py-1.5 pr-4">Approach</th>
                    <th className="py-1.5 pr-4">Time</th>
                    <th className="py-1.5">Space</th>
                  </tr>
                </thead>
                <tbody>
                  {problem.approaches.map((a) => (
                    <tr key={a.id} className="border-b border-[var(--border-subtle)] last:border-b-0">
                      <td className="py-1.5 pr-4 font-sans font-medium text-[var(--text-primary)]">
                        {a.name}
                      </td>
                      <td className="py-1.5 pr-4 font-semibold text-[var(--accent)]">
                        {a.timeComplexity}
                      </td>
                      <td className="py-1.5 font-semibold text-[var(--hl-purple)]">
                        {a.spaceComplexity}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="flex flex-wrap gap-2">
                {problem.references.map((ref) => (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    {ref.label} <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {centerTab === "edge-cases" && (
            <ul className="list-disc space-y-1 pl-4 text-[var(--text-primary)]">
              {problem.explanation.edgeCases.map((ec, i) => (
                <li key={i}>{ec}</li>
              ))}
            </ul>
          )}

          {centerTab === "interview" && (
            <div className="space-y-2">
              {problem.explanation.followUps.map((f, i) => (
                <div
                  key={i}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] p-2.5"
                >
                  <div className="font-semibold text-[var(--text-primary)]">
                    Q: {f.question}
                  </div>
                  <div className="mt-1">A: {f.answer}</div>
                </div>
              ))}
            </div>
          )}

          {centerTab === "notes" && (
            <textarea
              id="problem-notes"
              name="problemNotes"
              value={noteText}
              onChange={(e) => setNote(activeId, e.target.value)}
              rows={4}
              placeholder="Write your notes here (saved locally)..."
              className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-base)] p-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          )}
        </div>
      )}
    </div>
  ) : null;

  return (
    <MotionConfig reducedMotion="user">
      <Theme theme={themes[defaultThemeSlug]} mode={theme}>
      <div className="dts-window flex h-[100dvh] w-screen flex-col overflow-hidden text-[var(--ink)]">
        {/* Global Top Header — exact designed-to-scale 54px warm-paper topbar */}
        <header
          className="flex min-h-[54px] shrink-0 flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--paper)] px-3 py-1.5 lg:px-4"
          style={{ boxShadow: "0 1px 0 rgba(80,60,35,0.06)" }}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2">
              <AlgoTraceLogo size={26} />
              <span className="text-[16px] font-extrabold tracking-tight text-[var(--ink)]">
                Algo<span className="dts-mark">Trace</span>
              </span>
            </div>
            {dsa && (
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="dts-btn-ghost inline-flex h-8 cursor-pointer items-center gap-1.5 px-2.5 text-[11.5px]"
              >
                <Menu className="h-3.5 w-3.5" />
                <span>Problems</span>
              </button>
            )}
          </div>

          <nav
            className="order-last flex w-full items-center justify-center gap-1.5 sm:gap-2 lg:order-none lg:w-auto"
            aria-label="Study sections"
          >
            {(
              [
                { name: "DSA", Icon: Code2 },
                { name: "CS Fundamentals", Icon: Cpu },
                { name: "System Design", Icon: Layers },
              ] as const
            ).map(({ name, Icon }) => {
              const active = section === name;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    pausePlayback();
                    setDrawerOpen(false);
                    setQuestionModalOpen(false);
                    setInputModalOpen(false);
                    setSection(name);
                  }}
                  className={cn(
                    "inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[9px] px-3 text-[12px] font-bold transition-all",
                    active
                      ? "dts-btn-pop"
                      : "border border-transparent text-[var(--ink-2)] hover:bg-[var(--bg-hover)] hover:text-[var(--ink)]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{name}</span>
                </button>
              );
            })}
          </nav>

          <section className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search lessons and problems"
              className="dts-btn-ghost inline-flex h-[34px] cursor-pointer items-center gap-2 px-2.5 text-[11.5px] text-[var(--muted)] sm:w-[210px] lg:w-[240px]"
            >
              <Search className="h-3.5 w-3.5 shrink-0 text-[var(--ink-2)]" />
              <span className="hidden min-w-0 flex-1 truncate text-left sm:inline">
                Search lessons…
              </span>
              <kbd className="hidden rounded-[5px] border border-b-2 border-[var(--line-strong)] bg-[var(--paper-2)] px-1.5 py-0.5 text-[9.5px] font-bold text-[var(--muted)] md:inline-block">
                Ctrl K
              </kbd>
            </button>

            {dsa && (
              <>
                <select
                  aria-label="DSA mode"
                  value={mode}
                  onChange={(e) => {
                    const next = e.target.value as typeof mode;
                    setMode(next);
                    setSolutionRevealed(next === "learn");
                    setHintRevealed(false);
                    setElapsedSec(0);
                  }}
                  className="dts-btn-ghost h-[34px] cursor-pointer px-2 text-[11.5px] focus:outline-none"
                >
                  <option value="learn">Learn</option>
                  <option value="practice">Practice</option>
                  <option value="interview">Interview</option>
                </select>
                {mode === "interview" && (
                  <span className="dts-tag dts-tag--sand h-[30px] font-mono text-[11px]">
                    <Clock className="h-3 w-3" />
                    {formatTimer(elapsedSec)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => toggleSolved(activeId)}
                  title={isSolved ? "Solved (click to undo)" : "Mark as solved"}
                  aria-label={isSolved ? "Solved" : "Mark solved"}
                  className="dts-btn-ghost grid h-[34px] w-[34px] cursor-pointer place-items-center"
                >
                  <CheckCircle2
                    className={cn(
                      "h-4 w-4",
                      isSolved ? "text-[var(--hl-green)]" : "text-[var(--muted)]"
                    )}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => toggleBookmark(activeId)}
                  title="Bookmark problem"
                  aria-label="Bookmark"
                  className="dts-btn-ghost grid h-[34px] w-[34px] cursor-pointer place-items-center"
                >
                  <Bookmark
                    className={cn(
                      "h-4 w-4",
                      isBookmarked
                        ? "fill-[var(--accent)] text-[var(--accent)]"
                        : "text-[var(--muted)]"
                    )}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => toggleRevision(activeId)}
                  title="Mark for revision"
                  aria-label="Revision"
                  className="dts-btn-ghost hidden h-[34px] w-[34px] cursor-pointer place-items-center sm:grid"
                >
                  <Flag
                    className={cn(
                      "h-4 w-4",
                      isRevision ? "text-[var(--hl-orange)]" : "text-[var(--muted)]"
                    )}
                  />
                </button>
              </>
            )}

            <button
              type="button"
              onClick={toggleTheme}
              title="Toggle light / dark theme"
              aria-label="Toggle theme"
              className="dts-btn-ghost grid h-[34px] w-[34px] cursor-pointer place-items-center"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-[var(--ink)]" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--ink)]" />
              )}
            </button>
          </section>
        </header>
        {section === "System Design" ? (
          <DesignLab key={designKey} initialTopicId={designTopicId} />
        ) : !dsa ? (
          <Fundamentals />
        ) : (
          <>

        {/* Temporary Overlay Problems Drawer (auto-closes on select / Escape) */}
        {drawerOpen && (
          <div
            className="fixed inset-0 z-50 flex"
            role="dialog"
            aria-modal="true"
            aria-label="Problems browser"
          >
            <div className="h-full w-[300px] max-w-[85vw] bg-[var(--bg-surface)] shadow-2xl">
              <Sidebar
                activeProblemId={activeId}
                onSelectProblem={handleSelectProblem}
                onCloseMobile={() => setDrawerOpen(false)}
              />
            </div>
            <button
              type="button"
              aria-label="Close problems drawer"
              className="flex-1 bg-black/35"
              onClick={() => setDrawerOpen(false)}
            />
          </div>
        )}

        {/* Mobile Tab Switcher (hidden on lg+) */}
        <div className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:hidden">
          <div className="grid grid-cols-3">
            {(["visualize", "code", "notes"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setMobileTab(t)}
                className={cn(
                  "border-b-2 py-2 text-xs font-semibold capitalize transition-colors",
                  mobileTab === t
                    ? "border-[var(--accent)] text-[var(--accent)]"
                    : "border-transparent text-[var(--text-muted)]"
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop Resizable 2-Column Workspace (64% / 36%) */}
        <div className="hidden min-h-0 flex-1 overflow-hidden p-2 lg:flex">
          {mounted ? (
            <Group
              orientation="horizontal"
              groupRef={hGroupRef}
              defaultLayout={hLayout.defaultLayout}
              onLayoutChanged={hLayout.onLayoutChanged}
            >
              {/* Left Column: Vertical split (Viz 72% + Collapsible Dry Run 28%) */}
              {fullscreenPane !== "code" && (
                <Panel id="left" defaultSize="64%" minSize="34%">
                  <Group
                    orientation="vertical"
                    groupRef={vGroupRef}
                    defaultLayout={vLayout.defaultLayout}
                    onLayoutChanged={vLayout.onLayoutChanged}
                  >
                    <Panel id="viz" defaultSize="72%" minSize="38%">
                      {leftVizContent}
                    </Panel>

                    <Separator
                      className="trace-sep-horizontal"
                      onDoubleClick={handleResetV}
                      title="Drag to resize • Double-click to reset"
                    >
                      <HorizontalGrip />
                    </Separator>

                    <Panel
                      id="bottom"
                      panelRef={bottomPanelRef}
                      defaultSize="28%"
                      minSize="12%"
                      collapsible
                      collapsedSize={38}
                      onResize={(size) => {
                        setBottomCollapsed(size.inPixels <= 44);
                      }}
                    >
                      {bottomTabsPanel}
                    </Panel>
                  </Group>
                </Panel>
              )}

              {fullscreenPane === "none" && (
                <Separator
                  className="trace-sep-vertical"
                  onDoubleClick={handleResetH}
                  title="Drag to resize • Double-click to reset (64% / 36%)"
                >
                  <VerticalGrip />
                </Separator>
              )}

              {/* Right Column: Compact Code + Pinned Variables (36%) */}
              {fullscreenPane !== "viz" && problem && activeApproach && (
                <Panel id="code" defaultSize="36%" minSize="20%">
                  <div className="dts-sheet h-full w-full overflow-hidden">
                    <CodePanel
                      language={language}
                      onLanguageChange={setLanguage}
                      approaches={problem.approaches}
                      activeApproachId={activeApproach.id}
                      onApproachChange={setActiveApproachId}
                      activeLines={activeLines}
                      isFullscreen={fullscreenPane === "code"}
                      onToggleFullscreen={() =>
                        setFullscreenPane(fullscreenPane === "code" ? "none" : "code")
                      }
                      theme={theme}
                      currentStep={playback.currentStep}
                      prevStep={playback.stepIndex > 0 ? steps[playback.stepIndex - 1] : null}
                      hidden={mode !== "learn" && !solutionRevealed}
                      onReveal={() => setSolutionRevealed(true)}
                    />
                  </div>
                </Panel>
              )}
            </Group>
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-[var(--text-muted)]">
              Loading workspace...
            </div>
          )}
        </div>

        {/* Mobile Stacked View */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:hidden">
          {mobileTab === "visualize" && (
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <div className={lesson?"min-h-0 flex-4 overflow-hidden":"min-h-0 flex-[3] overflow-hidden"}>{leftVizContent}</div>
              <div className={cn("min-h-0 overflow-hidden border-t border-(--border-subtle)",bottomCollapsed?"h-10 shrink-0":lesson?"flex-1":"flex-2")}>
                {bottomTabsPanel}
              </div>
            </div>
          )}
          {mobileTab === "code" && problem && activeApproach && (
            <div className="min-h-0 flex-1 overflow-hidden">
              <CodePanel
                language={language}
                onLanguageChange={setLanguage}
                approaches={problem.approaches}
                activeApproachId={activeApproach.id}
                onApproachChange={setActiveApproachId}
                activeLines={activeLines}
                isFullscreen={false}
                onToggleFullscreen={() => {}}
                theme={theme}
                currentStep={playback.currentStep}
                prevStep={playback.stepIndex > 0 ? steps[playback.stepIndex - 1] : null}
                hidden={mode !== "learn" && !solutionRevealed}
                onReveal={() => setSolutionRevealed(true)}
              />
            </div>
          )}
          {mobileTab === "notes" && (
            <div className="flex-1 overflow-y-auto bg-[var(--bg-surface)] p-4">
              <h2 className="mb-2 text-xs font-semibold text-[var(--text-muted)]">
                Personal notes — #{catalogEntry.id} {catalogEntry.title}
              </h2>
              <textarea
                value={noteText}
                onChange={(e) => setNote(activeId, e.target.value)}
                rows={12}
                placeholder="Write your notes, patterns, and edge cases..."
                className="w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-base)] p-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Custom Input Modal */}
        {problem && (
          <CustomInputModal
            key={`${problem.id}-${inputModalOpen ? "open" : "closed"}`}
            open={inputModalOpen}
            onClose={() => setInputModalOpen(false)}
            fields={problem.inputFields}
            currentInput={activeInput}
            validate={problem.validateInput}
            onApply={(parsed) => setCustomInput(parsed)}
          />
        )}

        {/* LeetCode-style Question Description Modal */}
        {problem && (
          <QuestionModal
            key={`q-${problem.id}`}
            isOpen={questionModalOpen}
            onOpenChange={setQuestionModalOpen}
            problem={problem}
            activeExampleIdx={exampleIdx}
            hasCustomInput={customInput !== null}
            onSelectExample={(idx) => {
              setCustomInput(null);
              setExampleIdx(idx);
            }}
          />
        )}
        </>
        )}
        <CommandSearch
          open={searchOpen}
          solvedIds={solvedIds}
          onClose={() => setSearchOpen(false)}
          onSelect={handleSearchSelect}
        />
      </div>
    </Theme>
    </MotionConfig>
  );
}
