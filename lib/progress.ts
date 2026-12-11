import { useSyncExternalStore } from "react";

const STORAGE_KEY = "studyflow.tasks.v1";

type Entry = { id: string; minutes: number; done: boolean };

export type ProgressSnapshot = {
  total: number;
  done: number;
  minutesTotal: number;
  minutesDone: number;
};

const listeners = new Set<() => void>();
const entries = new Map<string, Entry>();

const emptyProgress: ProgressSnapshot = {
  total: 0,
  done: 0,
  minutesTotal: 0,
  minutesDone: 0,
};

let progressSnapshot: ProgressSnapshot = emptyProgress;

function emitProgress() {
  let total = 0;
  let done = 0;
  let minutesTotal = 0;
  let minutesDone = 0;
  for (const entry of entries.values()) {
    total += 1;
    minutesTotal += entry.minutes;
    if (entry.done) {
      done += 1;
      minutesDone += entry.minutes;
    }
  }
  progressSnapshot = { total, done, minutesTotal, minutesDone };
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function readMap(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as Record<string, boolean>;
  } catch {
    return {};
  }
}

function writeMap(map: Record<string, boolean>) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Private mode and full storage should not break the study session.
  }
}

export function isTaskDone(id: string) {
  return Boolean(readMap()[id]);
}

export function startPlan() {
  entries.clear();
  emitProgress();
}

export function registerTask(id: string, minutes: number) {
  const done = isTaskDone(id);
  const prev = entries.get(id);
  if (prev && prev.minutes === minutes && prev.done === done) return;
  entries.set(id, { id, minutes, done });
  emitProgress();
}

export function toggleTask(id: string) {
  const map = readMap();
  map[id] = !map[id];
  writeMap(map);
  const entry = entries.get(id);
  if (entry) entry.done = Boolean(map[id]);
  emitProgress();
}

export function resetChecks() {
  const map = readMap();
  for (const id of entries.keys()) delete map[id];
  writeMap(map);
  for (const entry of entries.values()) entry.done = false;
  emitProgress();
}

export function useStudyProgress() {
  return useSyncExternalStore(subscribe, () => progressSnapshot, () => emptyProgress);
}

export function useTaskDone(id: string) {
  return useSyncExternalStore(subscribe, () => isTaskDone(id), () => false);
}

type QuizRecord = { selected: number; correct: boolean };

type QuizSnapshot = {
  generation: number;
  byIndex: Record<number, QuizRecord>;
};

const emptyQuiz: QuizSnapshot = { generation: 0, byIndex: {} };
let quizGeneration = 0;
let quizScope = "";
let quizSnapshot: QuizSnapshot = emptyQuiz;

export function beginQuizAttempt() {
  quizGeneration += 1;
  quizScope = "";
  quizSnapshot = { generation: quizGeneration, byIndex: {} };
  listeners.forEach((listener) => listener());
}

export function ensureQuiz(scope: string) {
  if (scope === quizScope) return;
  quizScope = scope;
  quizSnapshot = { generation: quizGeneration, byIndex: {} };
  listeners.forEach((listener) => listener());
}

export function answerQuestion(index: number, selected: number, correct: boolean) {
  if (quizSnapshot.byIndex[index]) return;
  quizSnapshot = {
    generation: quizGeneration,
    byIndex: { ...quizSnapshot.byIndex, [index]: { selected, correct } },
  };
  listeners.forEach((listener) => listener());
}

export function retryQuiz() {
  quizSnapshot = { generation: quizGeneration, byIndex: {} };
  listeners.forEach((listener) => listener());
}

export function useQuizState() {
  return useSyncExternalStore(subscribe, () => quizSnapshot, () => emptyQuiz);
}
