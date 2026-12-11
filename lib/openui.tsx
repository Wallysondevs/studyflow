"use client";

import { useEffect } from "react";
import {
  action,
  createLibrary,
  defineAction,
  defineComponent,
  useTriggerAction,
} from "@openuidev/react-lang";
import { z } from "zod/v4";
import {
  answerQuestion,
  registerTask,
  resetChecks,
  retryQuiz,
  toggleTask,
  useQuizState,
  useStudyProgress,
  useTaskDone,
} from "./progress";

const TakeQuiz = defineAction({
  name: "TakeQuiz",
  description: "Open a quick quiz for one module.",
  params: z.object({
    moduleId: z.string(),
    moduleTitle: z.string(),
  }),
});

const OpenConcepts = defineAction({
  name: "OpenConcepts",
  description: "Open the concept breakdown for one module.",
  params: z.object({
    moduleId: z.string(),
    moduleTitle: z.string(),
  }),
});

const AdaptSchedule = defineAction({
  name: "AdaptSchedule",
  description: "Open a rebalanced schedule at a new weekly hour budget.",
  params: z.object({
    moduleId: z.string(),
    moduleTitle: z.string(),
    targetHours: z.number(),
  }),
});

const ApplyPlan = defineAction({
  name: "ApplyPlan",
  description: "Replace the roadmap with this weekly hour budget.",
  params: z.object({
    hoursPerWeek: z.number(),
  }),
});

function formatMinutes(minutes: number) {
  const safe = Math.max(0, Math.round(minutes));
  const hours = Math.floor(safe / 60);
  const rest = safe % 60;
  if (hours <= 0) return `${rest}m`;
  if (rest === 0) return `${hours}h`;
  return `${hours}h ${rest}m`;
}

const kindLabel: Record<string, string> = {
  read: "Read",
  practice: "Practice",
  build: "Build",
  review: "Review",
};

const SkillBar = defineComponent({
  name: "SkillBar",
  description: "One row in the skill time chart. share is an integer percent of the plan.",
  props: z.object({
    name: z.string(),
    share: z.number(),
    note: z.string(),
  }),
  component: ({ props }) => {
    const width = Math.max(6, Math.min(100, Math.round(props.share || 0)));
    return (
      <div className="skill">
        <div className="skill-top">
          <span>{props.name}</span>
          <strong>{Math.round(props.share || 0)}%</strong>
        </div>
        <div className="skill-track" aria-hidden="true">
          <span className="skill-fill" style={{ width: `${width}%` }} />
        </div>
        <p>{props.note}</p>
      </div>
    );
  },
});

const Task = defineComponent({
  name: "Task",
  description: "A checkable study task. kind is exactly read, practice, build, or review. id is a stable slug.",
  props: z.object({
    id: z.string(),
    title: z.string(),
    detail: z.string(),
    minutes: z.number(),
    kind: z.enum(["read", "practice", "build", "review"]),
  }),
  component: ({ props }) => {
    const done = useTaskDone(props.id);
    useEffect(() => {
      registerTask(props.id, props.minutes || 0);
    }, [props.id, props.minutes]);
    return (
      <div className={done ? "task is-done" : "task"}>
        <button
          type="button"
          className="check"
          aria-pressed={done}
          data-testid="task-check"
          onClick={() => toggleTask(props.id)}
        >
          <span className="check-box" aria-hidden="true">
            {done ? (
              <svg viewBox="0 0 16 16" width="12" height="12">
                <path d="M3 8.2 6.2 11.4 13 4.6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : null}
          </span>
          <span className="task-copy">
            <span className="task-title">{props.title}</span>
            <span className="task-detail">{props.detail}</span>
          </span>
        </button>
        <span className={`kind kind-${props.kind}`}>{kindLabel[props.kind] || props.kind}</span>
        <span className="minutes">{Math.round(props.minutes || 0)}m</span>
      </div>
    );
  },
});

const Module = defineComponent({
  name: "Module",
  description:
    "One week card. Include every task, then wire quiz, concepts, and both schedule actions. lessHours and moreHours must match the targetHours inside the matching actions.",
  props: z.object({
    id: z.string(),
    weekLabel: z.string(),
    title: z.string(),
    outcome: z.string(),
    hours: z.number(),
    tasks: z.array(Task.ref),
    lessHours: z.number(),
    moreHours: z.number(),
    quizAction: action(),
    conceptsAction: action(),
    lessAction: action(),
    moreAction: action(),
  }),
  component: ({ props, renderNode }) => {
    const trigger = useTriggerAction();
    return (
      <article className="module">
        <header className="module-top">
          <div>
            <p className="week-pill">{props.weekLabel}</p>
            <h3 className="serif">{props.title}</h3>
            <p className="outcome">{props.outcome}</p>
          </div>
          <p className="budget">
            <strong>{props.hours}h</strong>
            <span>this week</span>
          </p>
        </header>
        <div className="tasks">{renderNode(props.tasks)}</div>
        <div className="module-actions">
          <button
            type="button"
            className="btn btn-primary"
            data-testid="open-quiz"
            onClick={() => trigger(`Quiz: ${props.title}`, undefined, props.quizAction)}
          >
            Take quick quiz
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            data-testid="open-concepts"
            onClick={() => trigger(`Concepts: ${props.title}`, undefined, props.conceptsAction)}
          >
            Concept breakdown
          </button>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => trigger(`Shorter week for ${props.title}`, undefined, props.lessAction)}
          >
            Tighten to {props.lessHours}h
          </button>
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => trigger(`Longer week for ${props.title}`, undefined, props.moreAction)}
          >
            Expand to {props.moreHours}h
          </button>
        </div>
      </article>
    );
  },
});

const Roadmap = defineComponent({
  name: "Roadmap",
  description:
    "The study workspace. Put the root statement first and reference skill rows and week modules so the screen streams in.",
  props: z.object({
    topic: z.string(),
    level: z.string(),
    weeks: z.number(),
    hoursPerWeek: z.number(),
    summary: z.string(),
    skills: z.array(SkillBar.ref),
    modules: z.array(Module.ref),
  }),
  component: ({ props, renderNode }) => {
    const progress = useStudyProgress();
    const ratio = progress.total ? Math.round((progress.done / progress.total) * 100) : 0;
    return (
      <section className="screen roadmap">
        <header className="screen-head">
          <p className="screen-kicker">
            {props.level} · {props.weeks} weeks · {props.hoursPerWeek} h/week
          </p>
          <h2 className="serif screen-title">{props.topic}</h2>
          <p className="screen-summary">{props.summary}</p>
          <div className="stat-row">
            <div className="stat">
              <span>Weeks</span>
              <strong>{props.weeks}</strong>
            </div>
            <div className="stat">
              <span>Weekly budget</span>
              <strong>{props.hoursPerWeek}h</strong>
            </div>
            <div className="stat">
              <span>Tasks checked</span>
              <strong>
                {progress.done}
                <em>/{progress.total || "–"}</em>
              </strong>
            </div>
            <div className="stat">
              <span>Time checked off</span>
              <strong>{formatMinutes(progress.minutesDone)}</strong>
            </div>
          </div>
          <div className="progress-block">
            <div className="progress-meta">
              <span>{progress.total ? `${ratio}% of this plan` : "Tasks appear as the plan streams in"}</span>
              <button type="button" className="text-btn" onClick={resetChecks}>
                Reset checks
              </button>
            </div>
            <div className="bar" role="progressbar" aria-valuenow={ratio} aria-valuemin={0} aria-valuemax={100}>
              <span className="bar-fill" style={{ width: `${ratio}%` }} />
            </div>
          </div>
        </header>
        <div className="chart-panel">
          <div className="section-label">
            <h3 className="serif">Where the hours go</h3>
            <p>A share of the whole plan, not a grade.</p>
          </div>
          <div className="skill-list">{renderNode(props.skills)}</div>
        </div>
        <div className="section-label">
          <h3 className="serif">Week by week</h3>
          <p>Check a task when you finish it. The quiz and concept pages open from the card.</p>
        </div>
        <div className="modules">{renderNode(props.modules)}</div>
      </section>
    );
  },
});

const Question = defineComponent({
  name: "Question",
  description: "One multiple-choice question. answerIndex is the 0-based index of the correct choice. Provide exactly 4 choices.",
  props: z.object({
    index: z.number(),
    prompt: z.string(),
    choices: z.array(z.string()),
    answerIndex: z.number(),
    explanation: z.string(),
  }),
  component: ({ props }) => {
    const quiz = useQuizState();
    const choices = Array.isArray(props.choices) ? props.choices : [];
    const record = quiz.byIndex[props.index];
    const letters = "ABCDEFGH";
    return (
      <article className="q-card">
        <p className="q-index">Question {props.index + 1}</p>
        <h3 className="q-prompt">{props.prompt}</h3>
        <div className="choices">
          {choices.map((choice, choiceIndex) => {
            const selected = record?.selected === choiceIndex;
            const correct = choiceIndex === props.answerIndex;
            const state = !record ? "" : correct ? " is-correct" : selected ? " is-wrong" : "";
            return (
              <button
                key={`${props.index}-${choiceIndex}`}
                type="button"
                className={`choice${state}${record ? " is-locked" : ""}`}
                disabled={Boolean(record)}
                data-testid="quiz-choice"
                onClick={() => answerQuestion(props.index, choiceIndex, correct)}
              >
                <span className="choice-key">{letters[choiceIndex] || choiceIndex + 1}</span>
                <span>{choice}</span>
              </button>
            );
          })}
        </div>
        {record ? (
          <p className={record.correct ? "explain is-good" : "explain is-bad"}>
            <strong>{record.correct ? "Correct. " : "Not quite. "}</strong>
            {props.explanation}
          </p>
        ) : null}
      </article>
    );
  },
});

const Quiz = defineComponent({
  name: "Quiz",
  description: "A short graded quiz for one module. Four questions is the right length.",
  props: z.object({
    topic: z.string(),
    moduleTitle: z.string(),
    questions: z.array(Question.ref),
  }),
  component: ({ props, renderNode }) => {
    const quiz = useQuizState();
    const total = Array.isArray(props.questions) ? props.questions.length : 0;
    const records = Object.values(quiz.byIndex);
    const answered = records.length;
    const correct = records.filter((record) => record.correct).length;
    const done = total > 0 && answered >= total;
    const remark =
      answered === 0
        ? "Choose an answer to see it graded immediately."
        : !done
          ? `${answered} of ${total} answered · ${correct} correct so far.`
          : correct === total
            ? "Clean sweep. Teach the idea to someone else before you move on."
            : correct >= Math.ceil(total * 0.75)
              ? "Solid. Reread the ones you missed, then come back to the tasks."
              : correct >= Math.ceil(total * 0.5)
                ? "Halfway. Open the concept breakdown before you retry."
                : "This module needs another pass. Read the concept cards, then try the quiz again.";
    return (
      <section className="screen quiz">
        <header className="screen-head">
          <p className="screen-kicker">Quick quiz · {props.topic}</p>
          <h2 className="serif screen-title">{props.moduleTitle}</h2>
          <div className="score-card">
            <div>
              <span>Correct</span>
              <strong>
                {correct}
                <em>/{total || "–"}</em>
              </strong>
            </div>
            <p>{remark}</p>
            {done ? (
              <button type="button" className="btn btn-secondary" onClick={retryQuiz}>
                Try again
              </button>
            ) : null}
          </div>
        </header>
        <div className="questions">{renderNode(props.questions)}</div>
      </section>
    );
  },
});

const ConceptCard = defineComponent({
  name: "ConceptCard",
  description: "One idea: a title, a short explanation, and why it matters for the work.",
  props: z.object({
    title: z.string(),
    body: z.string(),
    why: z.string(),
  }),
  component: ({ props }) => (
    <article className="c-card">
      <h3 className="serif">{props.title}</h3>
      <p>{props.body}</p>
      <p className="why">
        <span>Why it matters</span>
        {props.why}
      </p>
    </article>
  ),
});

const Exercise = defineComponent({
  name: "Exercise",
  description: "A short practical exercise with a time box in minutes.",
  props: z.object({
    title: z.string(),
    brief: z.string(),
    minutes: z.number(),
  }),
  component: ({ props }) => (
    <article className="exercise">
      <div>
        <h3>{props.title}</h3>
        <p>{props.brief}</p>
      </div>
      <span className="minutes">{Math.round(props.minutes || 0)}m</span>
    </article>
  ),
});

const Pitfall = defineComponent({
  name: "Pitfall",
  description: "A common mistake and the concrete fix.",
  props: z.object({
    title: z.string(),
    mistake: z.string(),
    fix: z.string(),
  }),
  component: ({ props }) => (
    <article className="pitfall">
      <h3>{props.title}</h3>
      <p>
        <span>The trap</span>
        {props.mistake}
      </p>
      <p>
        <span>Do this instead</span>
        {props.fix}
      </p>
    </article>
  ),
});

const ConceptGuide = defineComponent({
  name: "ConceptGuide",
  description: "A concept breakdown screen: intro, concept cards, exercises, and pitfalls. Not a transcript.",
  props: z.object({
    topic: z.string(),
    moduleTitle: z.string(),
    intro: z.string(),
    concepts: z.array(ConceptCard.ref),
    exercises: z.array(Exercise.ref),
    pitfalls: z.array(Pitfall.ref),
  }),
  component: ({ props, renderNode }) => (
    <section className="screen concepts">
      <header className="screen-head">
        <p className="screen-kicker">Concept breakdown · {props.topic}</p>
        <h2 className="serif screen-title">{props.moduleTitle}</h2>
        <p className="screen-summary">{props.intro}</p>
      </header>
      <div className="section-label">
        <h3 className="serif">Ideas to keep</h3>
      </div>
      <div className="concepts-grid">{renderNode(props.concepts)}</div>
      <div className="section-label">
        <h3 className="serif">Try this</h3>
      </div>
      <div className="exercise-list">{renderNode(props.exercises)}</div>
      <div className="section-label">
        <h3 className="serif">Common traps</h3>
      </div>
      <div className="pitfall-list">{renderNode(props.pitfalls)}</div>
    </section>
  ),
});

const WeekPlan = defineComponent({
  name: "WeekPlan",
  description: "One rebalanced week. items are short task lines, already sized for the new budget.",
  props: z.object({
    label: z.string(),
    focus: z.string(),
    hours: z.number(),
    items: z.array(z.string()),
  }),
  component: ({ props }) => (
    <article className="week-plan">
      <header>
        <p className="week-pill">{props.label}</p>
        <h3 className="serif">{props.focus}</h3>
        <strong>{props.hours}h</strong>
      </header>
      <ul>
        {(Array.isArray(props.items) ? props.items : []).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </article>
  ),
});

const Schedule = defineComponent({
  name: "Schedule",
  description: "A rebalanced weekly plan. fromHours is the current budget and toHours is the proposed one. applyAction uses ApplyPlan with toHours.",
  props: z.object({
    topic: z.string(),
    fromHours: z.number(),
    toHours: z.number(),
    summary: z.string(),
    weeks: z.array(WeekPlan.ref),
    applyAction: action(),
  }),
  component: ({ props, renderNode }) => {
    const trigger = useTriggerAction();
    const tighter = props.toHours < props.fromHours;
    return (
      <section className="screen schedule">
        <header className="screen-head">
          <p className="screen-kicker">Adapted schedule · {props.topic}</p>
          <h2 className="serif screen-title">
            {props.fromHours}h <span aria-hidden="true">→</span> {props.toHours}h a week
          </h2>
          <p className="screen-summary">{props.summary}</p>
          <div className="apply-row">
            <p>{tighter ? "Shorter weeks, same destination." : "More room for the build and the stretch work."}</p>
            <button
              type="button"
              className="btn btn-primary"
              data-testid="apply-plan"
              onClick={() => trigger(`Use ${props.toHours} hours per week`, undefined, props.applyAction)}
            >
              Use this plan
            </button>
          </div>
        </header>
        <div className="week-list">{renderNode(props.weeks)}</div>
      </section>
    );
  },
});

const roadmapRules = [
  "Output only OpenUI Lang. No markdown fences, no prose before or after.",
  "The first line must be root = Roadmap(...). Later lines define the referenced skills, modules, and tasks.",
  "One statement per line. Do not wrap a statement across lines.",
  "Create exactly one Module per week, labeled Week 1 onward, with 4 Task rows unless the hour budget is very small.",
  "Task kind is exactly one of: read, practice, build, review.",
  "Task ids are lowercase slugs that stay stable if the plan is regenerated, like py-foundations-setup.",
  "SkillBar share values are integers that sum to 100.",
  "Every module wires all four actions. lessHours matches the AdaptSchedule target for the shorter plan, and moreHours matches the longer plan.",
  "Tasks are concrete study sessions, not slogans. Say what to read, build, or explain.",
];

const quizRules = [
  "Output only OpenUI Lang. No markdown fences, no prose.",
  "The first line is root = Quiz(...).",
  "Write 4 questions. Each has exactly 4 choices and one answerIndex.",
  "Do not put the correct choice in the same position every time.",
  "Explanations say why the right answer is right. Test the idea, not a trivia detail from a title.",
  "Question index values are 0, 1, 2, and 3 in order.",
];

const conceptRules = [
  "Output only OpenUI Lang. No markdown fences, no prose.",
  "The first line is root = ConceptGuide(...).",
  "Write 3 concept cards, 2 exercises, and 2 pitfalls.",
  "Each card is short enough to use during a study session. Name the mistake and the fix in every pitfall.",
];

const scheduleRules = [
  "Output only OpenUI Lang. No markdown fences, no prose.",
  "The first line is root = Schedule(...).",
  "Keep the same topic and week count. Change the depth so the new weekly hours are believable.",
  "Week items are concrete tasks with a minute mark, sized for toHours.",
  "applyAction is @ApplyPlan(toHours) using the new weekly number.",
];

export const roadmapLibrary = createLibrary({
  root: "Roadmap",
  components: [Roadmap, SkillBar, Module, Task],
  actions: [TakeQuiz, OpenConcepts, AdaptSchedule],
  componentGroups: [
    {
      name: "Workspace",
      components: ["Roadmap", "SkillBar", "Module", "Task"],
      notes: roadmapRules.map((rule) => `- ${rule}`),
    },
  ],
});

export const quizLibrary = createLibrary({
  root: "Quiz",
  components: [Quiz, Question],
  componentGroups: [
    {
      name: "Quiz",
      components: ["Quiz", "Question"],
      notes: quizRules.map((rule) => `- ${rule}`),
    },
  ],
});

export const conceptLibrary = createLibrary({
  root: "ConceptGuide",
  components: [ConceptGuide, ConceptCard, Exercise, Pitfall],
  componentGroups: [
    {
      name: "Concepts",
      components: ["ConceptGuide", "ConceptCard", "Exercise", "Pitfall"],
      notes: conceptRules.map((rule) => `- ${rule}`),
    },
  ],
});

export const scheduleLibrary = createLibrary({
  root: "Schedule",
  components: [Schedule, WeekPlan],
  actions: [ApplyPlan],
  componentGroups: [
    {
      name: "Schedule",
      components: ["Schedule", "WeekPlan"],
      notes: scheduleRules.map((rule) => `- ${rule}`),
    },
  ],
});

export const libraries = {
  roadmap: roadmapLibrary,
  quiz: quizLibrary,
  concepts: conceptLibrary,
  schedule: scheduleLibrary,
};
