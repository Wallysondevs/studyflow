import { createParser } from "@openuidev/lang-core";
import { PRESETS, buildStudyPlan } from "../lib/curriculum";
import { buildDemoProgram } from "../lib/demo-lang";
import { libraries } from "../lib/openui";
import { promptExamples } from "../lib/prompt-examples";
import type { GenerateInput, Screen } from "../lib/types";

function walk(value: unknown, found: { typeName: string }[]) {
  if (!value || typeof value !== "object") return;
  const node = value as { type?: string; typeName?: string; props?: Record<string, unknown> };
  if (node.type === "element" && node.typeName) {
    found.push({ typeName: node.typeName });
    for (const child of Object.values(node.props ?? {})) {
      if (Array.isArray(child)) child.forEach((item) => walk(item, found));
      else walk(child, found);
    }
  }
}

function check(screen: Screen, source: string, label: string) {
  const library = libraries[screen];
  const result = createParser(library.toJSONSchema(), library.root).parse(source);
  const nodes: { typeName: string }[] = [];
  walk(result.root, nodes);
  const problems = result.meta.errors.map((error) => error.message);
  if (!result.root || problems.length || result.meta.unresolved.length || result.meta.orphaned.length) {
    console.error(`FAIL ${label}`);
    console.error(JSON.stringify({
      problems,
      unresolved: result.meta.unresolved,
      orphaned: result.meta.orphaned,
      incomplete: result.meta.incomplete,
    }, null, 2));
    process.exitCode = 1;
    return;
  }
  console.log(`ok ${label} (${nodes.length} components)`);
}

const screens: Screen[] = ["roadmap", "quiz", "concepts", "schedule"];
for (const screen of screens) {
  check(screen, promptExamples[screen], `example ${screen}`);
}

for (const preset of PRESETS) {
  const base = {
    topic: preset.topic,
    level: preset.level,
    weeks: preset.weeks,
    hoursPerWeek: preset.hoursPerWeek,
  } satisfies Omit<GenerateInput, "screen">;
  check("roadmap", buildDemoProgram({ ...base, screen: "roadmap" }), `${preset.id} roadmap`);
  const plan = buildStudyPlan(base);
  const first = plan.modules[0];
  check("quiz", buildDemoProgram({ ...base, screen: "quiz", moduleId: first.id, moduleTitle: first.title }), `${preset.id} quiz`);
  check("concepts", buildDemoProgram({ ...base, screen: "concepts", moduleId: first.id, moduleTitle: first.title }), `${preset.id} concepts`);
  check("schedule", buildDemoProgram({ ...base, screen: "schedule", targetHours: Math.max(2, preset.hoursPerWeek - 2), moduleTitle: first.title }), `${preset.id} schedule`);
}

for (const weeks of [2, 6, 8]) {
  check(
    "roadmap",
    buildDemoProgram({ topic: "Python for Data Science", level: "Beginner", weeks, hoursPerWeek: 3, screen: "roadmap" }),
    `python ${weeks}w`,
  );
}

check(
  "roadmap",
  buildDemoProgram({ topic: "Introductory piano", level: "Beginner", weeks: 4, hoursPerWeek: 3, screen: "roadmap" }),
  "generic roadmap",
);

if (process.exitCode) {
  throw new Error("OpenUI Lang verification failed");
}
