import type { Screen } from "./types";

export const promptExamples: Record<Screen, string> = {
  roadmap: `root = Roadmap("SQL basics", "Beginner", 2, 4, "Learn to ask precise questions of a single table.", [sk1, sk2], [mod1])
sk1 = SkillBar("Queries", 60, "SELECT, filter, and sort")
sk2 = SkillBar("Joins", 40, "Keys and how rows multiply")
mod1 = Module("w1", "Week 1", "Single-table queries", "Write filters without guessing.", 4, [t1, t2], 2, 7, @TakeQuiz("w1", "Single-table queries"), @OpenConcepts("w1", "Single-table queries"), @AdaptSchedule("w1", "Single-table queries", 2), @AdaptSchedule("w1", "Single-table queries", 7))
t1 = Task("sql-w1-select", "Read a SELECT walkthrough", "Cover SELECT, WHERE, ORDER BY, and LIMIT.", 70, "read")
t2 = Task("sql-w1-drill", "Answer ten filter questions", "Write each query before you check it.", 170, "practice")`,
  quiz: `root = Quiz("SQL basics", "Single-table queries", [qq1])
qq1 = Question(0, "Which clause filters rows before they are grouped?", ["SELECT", "WHERE", "ORDER BY", "LIMIT"], 1, "WHERE decides which rows survive. ORDER BY and LIMIT happen later, and SELECT chooses columns.")`,
  concepts: `root = ConceptGuide("SQL basics", "Single-table queries", "Use these cards beside the drills.", [cc1], [ex1], [pf1])
cc1 = ConceptCard("WHERE is a test per row", "Each row is kept or dropped before you sort.", "If you filter after you think you sorted, the result set is not the one you meant.")
ex1 = Exercise("Predict ten rows", "Write the query, then the expected ids, then run it.", 20)
pf1 = Pitfall("Filtering in your head", "You skip WHERE and delete rows in a spreadsheet later.", "Put the condition in the query so the result is repeatable.")`,
  schedule: `root = Schedule("SQL basics", 4, 2, "Cut each week to two hours and keep the drills.", [wp1], @ApplyPlan(2))
wp1 = WeekPlan("Week 1", "Single-table queries", 2, ["40 min · Read SELECT and WHERE", "80 min · Ten filter questions"])`,
};
