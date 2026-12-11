import { buildStudyPlan, type QuizQuestion, type StudyPlan } from "./curriculum";
import type { GenerateInput } from "./types";

function quote(value: string) {
  const clean = value.replace(/\s+/g, " ").trim();
  return `"${clean.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

function presentChoices(question: QuizQuestion, index: number) {
  const shift = (index + 1) % 4;
  const choices = [0, 1, 2, 3].map((choice) => question.choices[(choice + shift) % 4]);
  const answer = (question.answer - shift + 4) % 4;
  return { choices, answer };
}

export function hourOptions(hours: number) {
  const less = hours <= 2 ? 2 : Math.max(2, hours - 2);
  const more = hours >= 12 ? 12 : Math.min(12, hours + 3);
  return { less, more };
}

function findModule(plan: StudyPlan, moduleId?: string, moduleTitle?: string) {
  return (
    plan.modules.find((module) => module.id === moduleId) ||
    plan.modules.find((module) => module.title === moduleTitle) ||
    plan.modules[0]
  );
}

export function compileRoadmap(plan: StudyPlan) {
  const { less, more } = hourOptions(plan.hoursPerWeek);
  const lines: string[] = [];
  const skillIds = plan.skills.map((_, index) => `sk${index + 1}`);
  const moduleIds = plan.modules.map((_, index) => `mod${index + 1}`);
  lines.push(
    `root = Roadmap(${quote(plan.topic)}, ${quote(plan.level)}, ${plan.weeks}, ${plan.hoursPerWeek}, ${quote(plan.summary)}, [${skillIds.join(", ")}], [${moduleIds.join(", ")}])`,
  );
  plan.skills.forEach((skill, index) => {
    lines.push(`sk${index + 1} = SkillBar(${quote(skill.name)}, ${skill.share}, ${quote(skill.note)})`);
  });
  let taskNumber = 1;
  plan.modules.forEach((module, index) => {
    const taskIds: string[] = [];
    const taskLines: string[] = [];
    module.tasks.forEach((task) => {
      const id = `t${taskNumber}`;
      taskNumber += 1;
      taskIds.push(id);
      taskLines.push(
        `${id} = Task(${quote(task.id)}, ${quote(task.title)}, ${quote(task.detail)}, ${task.minutes}, ${quote(task.kind)})`,
      );
    });
    lines.push(
      `mod${index + 1} = Module(${quote(module.id)}, ${quote(`Week ${index + 1}`)}, ${quote(module.title)}, ${quote(module.outcome)}, ${module.hours}, [${taskIds.join(", ")}], ${less}, ${more}, @TakeQuiz(${quote(module.id)}, ${quote(module.title)}), @OpenConcepts(${quote(module.id)}, ${quote(module.title)}), @AdaptSchedule(${quote(module.id)}, ${quote(module.title)}, ${less}), @AdaptSchedule(${quote(module.id)}, ${quote(module.title)}, ${more}))`,
    );
    lines.push(...taskLines);
  });
  return lines.join("\n");
}

export function compileQuiz(plan: StudyPlan, moduleId?: string, moduleTitle?: string) {
  const module = findModule(plan, moduleId, moduleTitle);
  const ids = module.quiz.map((_, index) => `qq${index + 1}`);
  const lines = [
    `root = Quiz(${quote(plan.topic)}, ${quote(module.title)}, [${ids.join(", ")}])`,
  ];
  module.quiz.forEach((question, index) => {
    const presented = presentChoices(question, index);
    const choices = presented.choices.map((choice) => quote(choice)).join(", ");
    lines.push(
      `qq${index + 1} = Question(${index}, ${quote(question.prompt)}, [${choices}], ${presented.answer}, ${quote(question.explanation)})`,
    );
  });
  return lines.join("\n");
}

export function compileConcepts(plan: StudyPlan, moduleId?: string, moduleTitle?: string) {
  const module = findModule(plan, moduleId, moduleTitle);
  const conceptIds = module.concepts.map((_, index) => `cc${index + 1}`);
  const exerciseIds = module.exercises.map((_, index) => `ex${index + 1}`);
  const pitfallIds = module.pitfalls.map((_, index) => `pf${index + 1}`);
  const intro = `${module.outcome} Use this page beside the work, then go back to the roadmap and check off what you finished.`;
  const lines = [
    `root = ConceptGuide(${quote(plan.topic)}, ${quote(module.title)}, ${quote(intro)}, [${conceptIds.join(", ")}], [${exerciseIds.join(", ")}], [${pitfallIds.join(", ")}])`,
  ];
  module.concepts.forEach((concept, index) => {
    lines.push(`cc${index + 1} = ConceptCard(${quote(concept.title)}, ${quote(concept.body)}, ${quote(concept.why)})`);
  });
  module.exercises.forEach((exercise, index) => {
    lines.push(`ex${index + 1} = Exercise(${quote(exercise.title)}, ${quote(exercise.brief)}, ${exercise.minutes})`);
  });
  module.pitfalls.forEach((pitfall, index) => {
    lines.push(`pf${index + 1} = Pitfall(${quote(pitfall.title)}, ${quote(pitfall.mistake)}, ${quote(pitfall.fix)})`);
  });
  return lines.join("\n");
}

export function compileSchedule(current: StudyPlan, next: StudyPlan) {
  const weekIds = next.modules.map((_, index) => `wp${index + 1}`);
  const summary =
    next.hoursPerWeek < current.hoursPerWeek
      ? `Each week of ${next.topic} drops from ${current.hoursPerWeek}h to ${next.hoursPerWeek}h. Stretch tasks go, and the remaining sessions are shorter. The core read, practice, and build stay.`
      : next.hoursPerWeek > current.hoursPerWeek
        ? `Each week of ${next.topic} grows from ${current.hoursPerWeek}h to ${next.hoursPerWeek}h. The same spine stays, with more time on the build and a stretch task you can finish instead of skipping.`
        : `The weekly budget stays at ${next.hoursPerWeek}h. The weeks are restated so the build still has a protected block.`;
  const lines = [
    `root = Schedule(${quote(next.topic)}, ${current.hoursPerWeek}, ${next.hoursPerWeek}, ${quote(summary)}, [${weekIds.join(", ")}], @ApplyPlan(${next.hoursPerWeek}))`,
  ];
  next.modules.forEach((module, index) => {
    const items = module.tasks.map((task) => quote(`${task.minutes} min · ${task.title}`)).join(", ");
    lines.push(
      `wp${index + 1} = WeekPlan(${quote(`Week ${index + 1}`)}, ${quote(module.title)}, ${module.hours}, [${items}])`,
    );
  });
  return lines.join("\n");
}

export function buildDemoProgram(input: GenerateInput) {
  const base = {
    topic: input.topic,
    level: input.level,
    weeks: input.weeks,
    hoursPerWeek: input.hoursPerWeek,
  };
  if (input.screen === "quiz") {
    return compileQuiz(buildStudyPlan(base), input.moduleId, input.moduleTitle);
  }
  if (input.screen === "concepts") {
    return compileConcepts(buildStudyPlan(base), input.moduleId, input.moduleTitle);
  }
  if (input.screen === "schedule") {
    const target = input.targetHours ?? hourOptions(input.hoursPerWeek).less;
    const current = buildStudyPlan(base);
    const next = buildStudyPlan({ ...base, hoursPerWeek: target });
    return compileSchedule(current, next);
  }
  return compileRoadmap(buildStudyPlan(base));
}
