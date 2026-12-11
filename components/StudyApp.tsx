"use client";

import { useEffect, useRef, useState } from "react";
import type { Preset } from "@/lib/curriculum";
import { Renderer, type OpenUIError } from "@openuidev/react-lang";
import { libraries } from "@/lib/openui";
import { beginQuizAttempt, startPlan, useStudyProgress } from "@/lib/progress";
import type { GenerateInput, PlanState, Screen } from "@/lib/types";
import { FocusTimer } from "./FocusTimer";
import { SetupScreen } from "./SetupScreen";

type View = {
  id: string;
  screen: Screen;
  label: string;
  response: string;
  streaming: boolean;
  error: string;
  parseNotes: string[];
  request: GenerateInput;
};

const SCREEN_LABEL: Record<Screen, string> = {
  roadmap: "Roadmap",
  quiz: "Quick quiz",
  concepts: "Concept breakdown",
  schedule: "Adapted schedule",
};

const initialPlan: PlanState = {
  topic: "",
  level: "Intermediate",
  weeks: 4,
  hoursPerWeek: 5,
};

function Mark() {
  return (
    <svg className="brand-mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" />
      <path d="M8 21.5c2.4-5 4.6-7.5 8-7.5s5.2 2.6 8 7.5" />
      <circle cx="16" cy="11.5" r="1.7" />
    </svg>
  );
}

export function StudyApp() {
  const [plan, setPlan] = useState<PlanState>(initialPlan);
  const [phase, setPhase] = useState<"setup" | "workspace">("setup");
  const [views, setViews] = useState<View[]>([]);
  const [formError, setFormError] = useState("");
  const [demo, setDemo] = useState(true);
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [model, setModel] = useState("gpt-4o-mini");
  const [showLang, setShowLang] = useState(false);
  const [streamMode, setStreamMode] = useState<"demo" | "live" | null>(null);
  const [ready, setReady] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const progress = useStudyProgress();

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("studyflow.session.v1");
      if (!raw) return;
      const saved = JSON.parse(raw) as { plan?: PlanState; response?: string };
      if (!saved.plan?.topic || !saved.response?.includes("root =")) return;
      setPlan(saved.plan);
      setViews([
        {
          id: "restored",
          screen: "roadmap",
          label: saved.plan.topic,
          response: saved.response,
          streaming: false,
          error: "",
          parseNotes: [],
          request: { ...saved.plan, screen: "roadmap" },
        },
      ]);
      setPhase("workspace");
    } catch {
      // Ignore a damaged saved plan and show the setup screen.
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    const roadmap = [...views].reverse().find((view) => view.screen === "roadmap" && !view.streaming && view.response.includes("root ="));
    if (!roadmap || !plan.topic) return;
    try {
      window.localStorage.setItem("studyflow.session.v1", JSON.stringify({ plan, response: roadmap.response }));
    } catch {
      // Storage can be full or blocked; checks are saved separately.
    }
  }, [views, plan]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/status")
      .then((response) => response.json())
      .then((data: { live?: boolean; model?: string }) => {
        if (cancelled) return;
        const live = Boolean(data.live);
        setConfigured(live);
        if (live) setDemo(false);
        if (data.model) setModel(data.model);
      })
      .catch(() => {
        if (!cancelled) setConfigured(false);
      });
    return () => {
      cancelled = true;
      abortRef.current?.abort();
    };
  }, []);

  async function generate(
    nextPlan: PlanState,
    screen: Screen,
    extra: Partial<GenerateInput> = {},
    stack: "push" | "top" | "all" = "push",
  ) {
    const topic = nextPlan.topic.replace(/\s+/g, " ").trim();
    if (!topic) {
      setFormError("Add a topic, or pick a preset.");
      setPhase("setup");
      return;
    }
    setFormError("");
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    if (screen === "roadmap") startPlan();
    if (screen === "quiz") beginQuizAttempt();

    const request: GenerateInput = {
      ...nextPlan,
      topic,
      screen,
      demo: configured !== true || demo,
      moduleId: extra.moduleId,
      moduleTitle: extra.moduleTitle,
      targetHours: extra.targetHours,
    };
    const view: View = {
      id: crypto.randomUUID(),
      screen,
      label: extra.moduleTitle && screen !== "roadmap" ? extra.moduleTitle : SCREEN_LABEL[screen],
      response: "",
      streaming: true,
      error: "",
      parseNotes: [],
      request,
    };
    setPlan({ ...nextPlan, topic });
    setPhase("workspace");
    setViews((current) => {
      if (stack === "all" || screen === "roadmap") return [view];
      if (stack === "top") return [...current.slice(0, -1), view];
      return [...current, view];
    });

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
        signal: controller.signal,
      });
      const contentType = response.headers.get("content-type") || "";
      if (!response.ok || contentType.includes("application/json")) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "This screen could not be built.");
      }
      setStreamMode(response.headers.get("x-studyflow-mode") === "live" ? "live" : "demo");
      if (!response.body) throw new Error("The screen stream was empty.");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        const snapshot = accumulated;
        setViews((current) =>
          current.map((item) => (item.id === view.id ? { ...item, response: snapshot } : item)),
        );
      }
      accumulated += decoder.decode();
      if (!accumulated.includes("root")) {
        throw new Error("No OpenUI screen came back. Turn on Demo mode, or check the model settings.");
      }
      setViews((current) =>
        current.map((item) => (item.id === view.id ? { ...item, response: accumulated, streaming: false } : item)),
      );
    } catch (error) {
      if (controller.signal.aborted) return;
      const message = error instanceof Error ? error.message : "This screen could not be built.";
      setViews((current) =>
        current.map((item) => (item.id === view.id ? { ...item, streaming: false, error: message } : item)),
      );
    }
  }

  function onAction(event: { type: string; params?: Record<string, unknown> }) {
    const params = event.params ?? {};
    const moduleId = typeof params.moduleId === "string" ? params.moduleId : undefined;
    const moduleTitle = typeof params.moduleTitle === "string" ? params.moduleTitle : undefined;
    const asNumber = (value: unknown) => {
      const number = typeof value === "number" ? value : Number(value);
      return Number.isFinite(number) ? number : undefined;
    };
    if (event.type === "TakeQuiz") {
      void generate(plan, "quiz", { moduleId, moduleTitle });
    } else if (event.type === "OpenConcepts") {
      void generate(plan, "concepts", { moduleId, moduleTitle });
    } else if (event.type === "AdaptSchedule") {
      void generate(plan, "schedule", { moduleId, moduleTitle, targetHours: asNumber(params.targetHours) });
    } else if (event.type === "ApplyPlan") {
      const hours = asNumber(params.hoursPerWeek) ?? plan.hoursPerWeek;
      void generate({ ...plan, hoursPerWeek: hours }, "roadmap", {}, "all");
    }
  }

  function noteErrors(viewId: string, errors: OpenUIError[]) {
    const notes = errors.filter((error) => error.severity !== "warning").map((error) => error.message).slice(0, 2);
    setViews((current) =>
      current.map((item) => (item.id === viewId && !item.streaming ? { ...item, parseNotes: notes } : item)),
    );
  }

  const current = views[views.length - 1];
  const demoLocked = configured === false;
  const demoOn = configured !== true || demo;
  const modeLabel =
    streamMode === "live" ? `Live · ${model}` : configured === null ? "Checking model" : "Demo stream";

  if (!ready) return <div className="app" />;

  return (
    <div className="app">
      <header className="topbar">
        <button type="button" className="brand" onClick={() => setPhase("setup")}>
          <Mark />
          <span>StudyFlow</span>
        </button>
        <p className="top-context">
          {phase === "workspace" && plan.topic ? (
            <>
              <strong>{plan.topic}</strong>
              <span>
                {progress.total ? `${progress.done}/${progress.total} tasks` : "Building the workspace"}
              </span>
            </>
          ) : (
            <span>A study plan you can actually finish</span>
          )}
        </p>
        <FocusTimer />
        <div className="mode-switch">
          <button
            type="button"
            className={demoOn ? "demo-toggle is-on" : "demo-toggle"}
            aria-pressed={demoOn}
            disabled={demoLocked}
            onClick={() => setDemo((value) => !value)}
          >
            <span className="knob" aria-hidden="true" />
            Demo
          </button>
          <small>{demoLocked ? "No API key on the server" : modeLabel}</small>
        </div>
      </header>

      {phase === "setup" || !current ? (
        <SetupScreen
          plan={plan}
          error={formError}
          onChange={setPlan}
          onBuild={() => void generate(plan, "roadmap", {}, "all")}
          onPreset={(preset: Preset) => {
            const next = {
              topic: preset.topic,
              level: preset.level,
              weeks: preset.weeks,
              hoursPerWeek: preset.hoursPerWeek,
            };
            setPlan(next);
            void generate(next, "roadmap", {}, "all");
          }}
        />
      ) : (
        <main className="workspace">
          <div className="subbar">
            <div className="subbar-left">
              {views.length > 1 ? (
                <button
                  type="button"
                  className="text-btn"
                  onClick={() => {
                    abortRef.current?.abort();
                    setViews((items) => items.slice(0, -1));
                  }}
                >
                  Back
                </button>
              ) : (
                <button type="button" className="text-btn" onClick={() => setPhase("setup")}>
                  Edit plan
                </button>
              )}
              <div>
                <p className="screen-name">{SCREEN_LABEL[current.screen]}</p>
                <p className="screen-sub">{current.label}</p>
              </div>
            </div>
            <div className="subbar-right">
              <span className={current.streaming ? "stream-pill is-live" : "stream-pill"} data-streaming={current.streaming ? "true" : "false"}>
                {current.streaming ? "Streaming OpenUI" : streamMode === "live" ? "Live model" : "Demo mode"}
              </span>
              <button type="button" className="text-btn" onClick={() => setShowLang((value) => !value)} aria-pressed={showLang}>
                {showLang ? "Hide Lang" : "OpenUI Lang"}
              </button>
              <button
                type="button"
                className="text-btn"
                onClick={() =>
                  void generate(plan, current.screen, current.request, current.screen === "roadmap" ? "all" : "top")
                }
              >
                Rebuild
              </button>
            </div>
          </div>

          {showLang ? (
            <pre className="lang-drawer" data-testid="lang-source">
              {current.response || "Waiting for the first statement…"}
            </pre>
          ) : null}

          <div className="surface">
            {current.error ? (
              <div className="error-banner" role="alert">
                <p>{current.error}</p>
                <button type="button" className="btn btn-secondary" onClick={() => void generate(plan, current.screen, current.request, current.screen === "roadmap" ? "all" : "top")}>
                  Try again
                </button>
              </div>
            ) : null}
            {current.streaming && !current.response.trim() ? <Skeleton /> : null}
            {current.response.trim() ? (
              <Renderer
                key={current.id}
                response={current.response}
                library={libraries[current.screen]}
                isStreaming={current.streaming}
                onAction={onAction}
                onError={(errors) => noteErrors(current.id, errors)}
              />
            ) : null}
            {!current.streaming && current.parseNotes.length > 0 ? (
              <p className="parse-note">{current.parseNotes.join(" ")}</p>
            ) : null}
          </div>
        </main>
      )}
      {phase === "setup" && views.length > 0 ? (
        <div className="return-bar">
          <button type="button" className="text-btn" onClick={() => setPhase("workspace")}>
            Return to the workspace
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Skeleton() {
  return (
    <div className="skeleton" aria-hidden="true">
      <span className="sk-line sk-title" />
      <span className="sk-line" />
      <span className="sk-line sk-short" />
      <div className="sk-grid">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
