import type { Level, TaskKind } from "./types";

export type QuizQuestion = {
  prompt: string;
  choices: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explanation: string;
};

export type TaskSeed = {
  slug: string;
  title: string;
  detail: string;
  minutes: number;
  kind: TaskKind;
  stretch?: boolean;
};

export type ModuleSeed = {
  sourceId: string;
  title: string;
  outcome: string;
  tasks: TaskSeed[];
  concepts: { title: string; body: string; why: string }[];
  exercises: { title: string; brief: string; minutes: number }[];
  pitfalls: { title: string; mistake: string; fix: string }[];
  quiz: QuizQuestion[];
};

export type SkillSeed = { name: string; share: number; note: string };

export type PlannedTask = {
  id: string;
  title: string;
  detail: string;
  minutes: number;
  kind: TaskKind;
};

export type PlannedModule = {
  id: string;
  sourceId: string;
  title: string;
  outcome: string;
  hours: number;
  tasks: PlannedTask[];
  concepts: ModuleSeed["concepts"];
  exercises: ModuleSeed["exercises"];
  pitfalls: ModuleSeed["pitfalls"];
  quiz: QuizQuestion[];
};

export type StudyPlan = {
  topic: string;
  level: Level;
  weeks: number;
  hoursPerWeek: number;
  summary: string;
  skills: SkillSeed[];
  modules: PlannedModule[];
};

export type Preset = {
  id: string;
  topic: string;
  blurb: string;
  level: Level;
  weeks: number;
  hoursPerWeek: number;
};

export const PRESETS: Preset[] = [
  {
    id: "python",
    topic: "Python for Data Science",
    blurb: "Load a table, clean it, chart a finding, and say what you would not claim.",
    level: "Intermediate",
    weeks: 4,
    hoursPerWeek: 5,
  },
  {
    id: "react",
    topic: "TypeScript & React",
    blurb: "Type real data, compose components, and ship a small screen with honest states.",
    level: "Intermediate",
    weeks: 4,
    hoursPerWeek: 6,
  },
  {
    id: "linux",
    topic: "Linux & DevOps Basics",
    blurb: "Get comfortable in the shell, with Git, and with a container you can run locally.",
    level: "Beginner",
    weeks: 4,
    hoursPerWeek: 4,
  },
  {
    id: "systems",
    topic: "System Design",
    blurb: "Practice the questions behind a design: scale, data, failure, and tradeoffs.",
    level: "Advanced",
    weeks: 4,
    hoursPerWeek: 5,
  },
];

function q(
  prompt: string,
  choices: [string, string, string, string],
  answer: 0 | 1 | 2 | 3,
  explanation: string,
): QuizQuestion {
  return { prompt, choices, answer, explanation };
}

const python: { summary: string; skills: SkillSeed[]; modules: ModuleSeed[] } = {
  summary:
    "Four focused weeks from a working Python setup to a small data study you can defend: load a table, clean it, chart one finding, and compare it with a simple baseline.",
  skills: [
    { name: "Python fluency", share: 25, note: "Syntax, structures, and scripts you can re-read" },
    { name: "Tables with pandas", share: 30, note: "Filter, group, and handle missing values" },
    { name: "Charts that claim something", share: 20, note: "Pick a chart from the question, not the gallery" },
    { name: "Baselines", share: 25, note: "A simple model and an honest score" },
  ],
  modules: [
    {
      sourceId: "foundations",
      title: "Python you can re-read",
      outcome: "Write small scripts without guessing at syntax, and know where a value lives.",
      tasks: [
        { slug: "setup", kind: "read", minutes: 40, title: "Install Python and open a notebook", detail: "Use a local virtual environment. Print the version and the path so you know which interpreter is running." },
        { slug: "drills", kind: "practice", minutes: 80, title: "Lists, dicts, and loops on paper first", detail: "Predict 12 expressions, then run them. Cover indexing, slicing, dict lookup, and a for-loop that builds a new list." },
        { slug: "csv", kind: "build", minutes: 110, title: "Summarize a CSV with the stdlib", detail: "Read a small CSV you type yourself (about 20 rows). Print the row count, the column names, and one frequency count." },
        { slug: "recite", kind: "review", minutes: 50, title: "Close the notes and explain a script", detail: "Talk through your script out loud: what is a list, what is a dict, and what the loop accumulates." },
        { slug: "comprehensions", kind: "practice", minutes: 70, title: "Rewrite one loop as a comprehension", detail: "Keep the loop version. The comprehension must produce the same list. This is optional depth if the week is long.", stretch: true },
      ],
      concepts: [
        { title: "Names point at objects", body: "A variable is a name bound to an object. Assigning the name again does not copy the object. If two names refer to the same list, a mutation shows up through both.", why: "Most early bugs are aliasing, not syntax." },
        { title: "Order versus lookup", body: "Use a list when position and duplicates matter. Use a dict when you need a value by key. A set is for membership, not for records.", why: "Picking the structure first makes the later pandas step feel familiar." },
        { title: "The data stack is layered", body: "Python runs the logic. The csv module is enough to start. pandas is a table tool you add next, not a different language. A notebook is an interface, not the runtime.", why: "It keeps you from treating the notebook as the only place code can live." },
      ],
      exercises: [
        { title: "Predict, then run", brief: "Write the result of three slices and one failed dict lookup before you execute them. Note every mismatch in a sentence.", minutes: 25 },
        { title: "Same result, two styles", brief: "Build a list of squared numbers with a loop and with a comprehension. Print both and assert they match.", minutes: 20 },
      ],
      pitfalls: [
        { title: "Mutating while you iterate", mistake: "Deleting or appending to a list inside a for-loop over that same list skips or repeats items.", fix: "Build a new list, or iterate over a copy." },
        { title: "Numbers that are still strings", mistake: "CSV values arrive as text. '10' + '2' is '102', not 12.", fix: "Convert with int or float at the boundary, and keep the raw row if you need to debug." },
      ],
      quiz: [
        q("What does a list comprehension return?", ["A new list computed from an iterable", "The original list, mutated in place", "A single boolean", "A compiled regular expression"], 0, "A comprehension builds a new list. The source stays as it was unless you mutate objects yourself."),
        q("You need the score for student id S104. Which structure fits?", ["A dict keyed by student id", "A set of score characters", "A string of every score concatenated", "A boolean flag"], 0, "A dict maps a key to a value. A set only answers 'is this item present?'."),
        q("A CSV file starts with a header row. Before you average a column you should:", ["Treat the header as names, not as a data row", "Delete every non-numeric file in the folder", "Sort the file on disk by size", "Convert the CSV to a PDF"], 0, "The header names the columns. If you parse it as data, the first 'number' is a word and the average breaks."),
        q("What is the most useful first habit for a data project on your laptop?", ["Pin the package versions and note the Python version", "Reinstall Python before every session", "Store the dataset only as screenshots", "Avoid a virtual environment so imports always succeed"], 0, "A pinned environment is what lets you re-run the study next week. Reinstalling and screenshots do not."),
      ],
    },
    {
      sourceId: "pandas",
      title: "pandas as a workbench",
      outcome: "Filter, group, and repair a small table without fighting the index.",
      tasks: [
        { slug: "frame", kind: "read", minutes: 40, title: "Read how a DataFrame differs from a sheet", detail: "Focus on columns, the index, missing values, and why a chain of selections can copy or view." },
        { slug: "filter", kind: "practice", minutes: 90, title: "Select, filter, and fill on a toy table", detail: "Build a 30-row frame. Select two columns, filter one category, and decide what NaN should become." },
        { slug: "groupby", kind: "build", minutes: 110, title: "Group by a category and compute two stats", detail: "Produce a count and a mean per group. Sort by the count. Write one sentence about the largest group." },
        { slug: "questions", kind: "review", minutes: 50, title: "List what the grouped table cannot say", detail: "Write three questions the summary can answer and two it cannot, such as a cause you never measured." },
        { slug: "join", kind: "practice", minutes: 70, title: "Join a second lookup table", detail: "Add a small dimension table and merge it on a key. Check the row count before and after.", stretch: true },
      ],
      concepts: [
        { title: "A column is a series", body: "A DataFrame is a dict of aligned columns plus an index. Selecting one column gives a Series. Selecting a list of columns gives a DataFrame.", why: "The shape of the result tells you which methods exist." },
        { title: "loc is the precise tool", body: "df.loc[row_mask, column] sets values in a known place. Chained brackets often trigger SettingWithCopy and may update a temporary copy.", why: "Silent failed assignments are the classic pandas time sink." },
        { title: "Groupby shrinks the grain", body: "After a groupby, each row is a group, not an original record. Means hide the spread unless you also keep a count or a distribution.", why: "You will over-claim if you forget what one row represents." },
      ],
      exercises: [
        { title: "Row-count checkpoint", brief: "Print len(df) before a filter, after the filter, and after a merge. Explain any change you did not expect.", minutes: 20 },
        { title: "Missing on purpose", brief: "Set three values to NaN. Impute one column with the median and drop rows for another. Say which choice changes the story.", minutes: 25 },
      ],
      pitfalls: [
        { title: "SettingWithCopy", mistake: "df[df.a > 1]['b'] = 0 may warn and leave the original frame unchanged.", fix: "Assign with df.loc[df.a > 1, 'b'] = 0 and confirm with a filter afterwards." },
        { title: "A merge that multiplies rows", mistake: "Joining on a key that is not unique in the lookup table duplicates facts and inflates sums.", fix: "Check the key is unique, and compare row counts before and after the merge." },
      ],
      quiz: [
        q("Which assignment is the reliable way to update a filtered column?", ["df.loc[mask, 'score'] = 0", "df[mask]['score'] = 0", "df.score = mask", "df.columns = 0"], 0, "loc names the rows and the column together. Chained brackets may write to a copy and leave the frame unchanged."),
        q("After groupby('city').mean(numeric_only=True), what is one row?", ["One city, not one original record", "One original person", "One missing value", "The whole ungrouped table"], 0, "A grouped mean has one row per group. The original records have been aggregated, so a row is a city, not a person."),
        q("A left merge doubles your row count. What is the first thing to check?", ["Whether the key is unique on the right table", "Whether the CSV has a UTF-8 BOM only", "Whether the notebook theme is dark", "Whether Python is 32-bit"], 0, "Duplicate keys on the right multiply matching left rows. Row counts are the quickest evidence."),
        q("Why keep a count next to a grouped mean?", ["The mean hides how many rows and how spread out they are", "count() sorts the frame by the index name", "A count converts text to numbers", "Groupby otherwise returns a chart"], 0, "A mean of 2 rows and a mean of 2,000 rows are not the same evidence. The count tells you which one you have."),
      ],
    },
    {
      sourceId: "charts",
      title: "Charts that make one claim",
      outcome: "Choose a chart from the question, title it with the finding, and refuse a misleading axis.",
      tasks: [
        { slug: "types", kind: "read", minutes: 35, title: "Match questions to chart types", detail: "Comparison, trend, and distribution. Write one example question for a bar, a line, and a histogram." },
        { slug: "three", kind: "practice", minutes: 80, title: "Draw the same table three ways", detail: "From last week's frame, make a bar of counts, a line only if you truly have an order, and a histogram of one numeric column." },
        { slug: "title", kind: "build", minutes: 100, title: "Retitle one chart as a sentence", detail: "Replace 'Chart 1' with a claim, such as 'Orders cluster on weekdays'. Annotate the unit." },
        { slug: "axis", kind: "review", minutes: 55, title: "Find one axis that exaggerates", detail: "Truncate a bar axis, notice how the story changes, then restore a zero baseline where the length is the message." },
        { slug: "small-multiples", kind: "build", minutes: 80, title: "Split one chart by category", detail: "Make small multiples instead of stuffing five series into one legend.", stretch: true },
      ],
      concepts: [
        { title: "The question picks the chart", body: "Bars compare categories. Lines follow an ordered axis, usually time. Histograms show the shape of one numeric variable. A scatter shows two numerics together.", why: "A pretty chart of the wrong type answers a question you did not ask." },
        { title: "The title is the claim", body: "Name the finding, not the chart type. 'Revenue by region' is a label. 'North is half of revenue' is a claim a reader can accept or challenge.", why: "You are practicing arguments, not decoration." },
        { title: "Length and position encode amount", body: "Starting a bar chart above zero inflates differences. A line chart can zoom, but you should say so. Dual axes often imply a relationship the scales invented.", why: "A misleading axis is the most common way a true table becomes a false sentence." },
      ],
      exercises: [
        { title: "One question, one chart", brief: "Write the question at the top of the cell before you plot. If the chart does not answer it, delete the chart.", minutes: 20 },
        { title: "Baseline swap", brief: "Save two versions of a bar chart, one with a truncated axis. Show both to a friend and ask which difference looks larger.", minutes: 20 },
      ],
      pitfalls: [
        { title: "A line through categories", mistake: "Connecting unordered categories with a line implies a trend and a slope that do not exist.", fix: "Use a bar for categories. Save lines for time or another true sequence." },
        { title: "Dual axis storytelling", mistake: "Two series on different scales can be drawn to look correlated.", fix: "Use one axis, index both series to a common start, or show two charts." },
      ],
      quiz: [
        q("You want to compare counts across five cities. What should you draw?", ["A bar chart", "A line chart connecting the cities", "A histogram of city names", "A map with no legend and no data"], 0, "Cities are categories. Bars compare them. A line would pretend there is an order and a slope."),
        q("Which title is a claim rather than a filename?", ["Weekday orders are double weekend orders", "orders_plot_final_v3", "Bar chart of orders", "Data"], 0, "A claim states the finding. The others are labels or file names and do not say what the reader should notice."),
        q("When is a bar chart's zero baseline the wrong thing to drop?", ["When the bar length is how the reader compares amounts", "When the chart is a histogram of time zones only", "When the title is a question", "When you used pandas"], 0, "People read bar length as amount. If the axis starts at 90, a small gap looks like a collapse."),
        q("You have a date column and one number per day. Which chart fits a trend?", ["A line chart with time on the horizontal axis", "A pie of every day", "A bar of unrelated categories sorted by name", "A 3D ribbon"], 0, "A line is for an ordered axis such as time. A pie of dozens of days cannot show a trend."),
      ],
    },
    {
      sourceId: "baseline",
      title: "A study you can defend",
      outcome: "Finish a small end-to-end pass: question, cleaning, one chart, a baseline, and three caveats.",
      tasks: [
        { slug: "split", kind: "read", minutes: 40, title: "Read why a baseline and a split exist", detail: "A mean or majority-class predictor is the bar. Training and scoring on the same rows flatters you." },
        { slug: "score", kind: "practice", minutes: 80, title: "Score a baseline before a fancier model", detail: "On a toy table, predict the mean or the most common class. Write the error in one number you can explain." },
        { slug: "pass", kind: "build", minutes: 130, title: "Assemble the one-page study", detail: "Question, cleaning steps, one chart, the baseline, and three caveats. Keep it in a script or a short notebook." },
        { slug: "readout", kind: "review", minutes: 50, title: "Write a 150-word readout", detail: "A teammate should see the finding, the evidence, and what you refuse to claim. No model name-dropping." },
        { slug: "second-model", kind: "build", minutes: 90, title: "Compare one step past the baseline", detail: "Fit a simple linear or logistic model with scikit-learn and report only whether it beat the baseline.", stretch: true },
      ],
      concepts: [
        { title: "The baseline is the plot", body: "If a model cannot beat 'predict the average' or 'always pick the common class', it has not earned complexity.", why: "You need a number that makes 'better' meaningful." },
        { title: "Do not grade the homework you just saw", body: "Fit on one set of rows and score on rows the fit did not use. A random split is enough at this stage. A time split is better when the rows are ordered in time.", why: "In-sample scores are souvenirs, not evidence." },
        { title: "Caveats are part of the result", body: "Say what was not measured, how missing values were handled, and who is absent from the table. A finding without a limit is an advertisement.", why: "This is the difference between a demo and a study." },
      ],
      exercises: [
        { title: "Beat the mean", brief: "Compute the mean predictor's error. Then try one rule you invent by hand. Keep the rule only if the error drops.", minutes: 30 },
        { title: "Three caveats", brief: "Force yourself to write exactly three limits of the study. If you cannot, you do not understand the table yet.", minutes: 20 },
      ],
      pitfalls: [
        { title: "Scoring the training rows", mistake: "A model that memorizes the training rows looks perfect and fails on the next batch.", fix: "Hold out rows before you fit, and report that score next to the baseline." },
        { title: "A metric you cannot say aloud", mistake: "Quoting a score you cannot define hides whether the model is useful.", fix: "Prefer a metric you can explain in one sentence, such as 'average absolute error in dollars'." },
      ],
      quiz: [
        q("What is a useful baseline for predicting a number?", ["Predict the training mean, then try to beat that error", "Predict a random class label and ignore the error", "Always report 100% accuracy", "Fit the largest model first and skip the comparison"], 0, "The mean is a dumb, honest benchmark. A fancier model has to beat it on rows it did not fit."),
        q("Why split rows before you celebrate a score?", ["So the score is not just memory of the rows you fit", "Because pandas cannot average a full column", "So the chart title can be empty", "Because CSV headers must be scored separately"], 0, "In-sample scores reward memorization. Held-out rows are a small stand-in for new data."),
        q("Which caveat belongs in the readout?", ["The table has no record of why people left, so the mean is not a cause", "The notebook used a serif font", "The file was saved on a Tuesday", "The chart was blue"], 0, "A caveat limits what the number means. Font and color are not limits of the evidence."),
        q("A model matches the baseline and is much harder to explain. What should you ship in the write-up?", ["The baseline, and a note that the complex model did not win", "Only the complex model, because it has more parameters", "Neither number", "The training-set accuracy of the complex model alone"], 0, "Complexity has to buy accuracy. If it does not, the baseline is the honest result."),
      ],
    },
  ],
};

const react: { summary: string; skills: SkillSeed[]; modules: ModuleSeed[] } = {
  summary:
    "A practical pass through TypeScript and React: model a small domain with types, compose a screen, handle state and events, and render loading and error without pretending the happy path is the product.",
  skills: [
    { name: "Types", share: 35, note: "Unions, narrowing, and no escape hatch" },
    { name: "Components", share: 25, note: "Props in, markup out" },
    { name: "State and events", share: 25, note: "What to store, what to derive" },
    { name: "Remote data", share: 15, note: "Loading, error, and empty" },
  ],
  modules: [
    {
      sourceId: "types",
      title: "Types that describe real data",
      outcome: "Model a small domain without any, and narrow unions on purpose.",
      tasks: [
        { slug: "handbook", kind: "read", minutes: 50, title: "Read primitives, unions, and narrowing", detail: "Stop at generics. You want everyday types: string, number, objects, unions, and if-based narrowing." },
        { slug: "domain", kind: "build", minutes: 90, title: "Type a User and an Order", detail: "Include an optional field and a status union: 'draft' | 'paid' | 'refunded'. Export the types from one module." },
        { slug: "narrow", kind: "practice", minutes: 80, title: "Narrow a union in a function", detail: "Write a function that takes string | number and returns a label. The any type is not allowed in this file." },
        { slug: "explain", kind: "review", minutes: 40, title: "Explain unknown versus any out loud", detail: "Give one example where unknown forced a check that any would have skipped." },
        { slug: "generics", kind: "read", minutes: 60, title: "Read one generic, identity<T>", detail: "Implement a typed pick function only if the week still has room.", stretch: true },
      ],
      concepts: [
        { title: "Types describe values, they do not run", body: "TypeScript erases types at build time. A type error is a design error you can see before the browser does. It is not a runtime validator by itself.", why: "You still validate data that crosses the network." },
        { title: "any turns the checker off", body: "any is assignable to everything and everything is assignable to it. unknown is the honest top type: you must narrow before you use the value.", why: "A file full of any compiles and still crashes." },
        { title: "Unions are the domain", body: "status: 'paid' | 'refunded' beats status: string. The editor then exhausts the cases. A stringly status will not.", why: "Most UI bugs are impossible states you allowed." },
      ],
      exercises: [
        { title: "Ban any for an hour", brief: "Turn on noImplicitAny if it is not already. Fix three errors by narrowing, not by casting.", minutes: 30 },
        { title: "Impossible state", brief: "Model a request as a union of loading, success, and error instead of three independent booleans.", minutes: 25 },
      ],
      pitfalls: [
        { title: "Casting away the error", mistake: "as SomeType silences the checker without making the value true.", fix: "Narrow with a predicate, or validate at the boundary and then trust the result." },
        { title: "Optional everything", mistake: "A type where every field is optional describes nothing. Callers must guard forever.", fix: "Make the fields required that a valid object always has. Use a union for the states that differ." },
      ],
      quiz: [
        q("Which type forces you to narrow before you read a property?", ["unknown", "any", "never, used as a value you construct by hand", "A comment that says 'trust me'"], 0, "unknown allows almost no operations until you prove the type. any allows all of them and hides the bug."),
        q("What is a better type for an order status than string?", ["A union of the statuses you actually handle", "any", "object", "boolean"], 0, "A union limits the value to the cases your UI handles. A plain string accepts typos."),
        q("What does TypeScript erase when the program runs?", ["The types", "The JavaScript functions", "The JSX", "The network responses"], 0, "Types are a compile-time check. They are not present as validators unless you wrote runtime checks."),
        q("A value came from JSON.parse. What should you treat it as at first?", ["unknown, until you check the shape", "any, so the rest of the file is quiet", "The exact domain type, with a cast", "never"], 0, "JSON.parse returns a value the checker cannot see. Validate it, then use the domain type."),
      ],
    },
    {
      sourceId: "components",
      title: "Components with typed props",
      outcome: "Build a small section from presentational components whose props read like a contract.",
      tasks: [
        { slug: "props", kind: "read", minutes: 40, title: "Read how props flow into JSX", detail: "A component is a function of props. Children are a prop. State does not belong in a component that only displays." },
        { slug: "three", kind: "build", minutes: 110, title: "Build three presentational components", detail: "Price, StatusPill, and OrderRow. Each takes a typed props object. No data fetching inside them." },
        { slug: "compose", kind: "practice", minutes: 80, title: "Compose them into one section", detail: "A parent passes an Order[]. The row does not fetch. The parent owns the list." },
        { slug: "props-vs-state", kind: "review", minutes: 40, title: "Mark what is a prop and what is state", detail: "On your section, label each value. If the parent already has it, it is a prop." },
        { slug: "children", kind: "practice", minutes: 50, title: "Add a typed children slot to a Card", detail: "Constrain children to React.ReactNode and use the card in two places.", stretch: true },
      ],
      concepts: [
        { title: "Props are the API", body: "The props type is the contract. A presentational component should be usable from a story or a test with plain data and no network.", why: "You can then change data sources without rewriting markup." },
        { title: "Compose, do not clone", body: "A row component used ten times beats a page component with ten copies of the markup. Pass the difference in as props.", why: "Duplicated JSX drifts. Props stay honest." },
        { title: "Children are just a prop", body: "children lets a parent decide the inside. It is not a second system. Type it, and do not reach into a child's internals.", why: "It keeps the layout component reusable." },
      ],
      exercises: [
        { title: "Render from a fixture", brief: "Export a const sampleOrders and render the section from that array only. No fetch.", minutes: 20 },
        { title: "Rename a prop", brief: "Rename amount to total. Let the type error show you every callsite, and fix those rather than casting.", minutes: 15 },
      ],
      pitfalls: [
        { title: "Fetching inside a row", mistake: "Each row starts its own request, multiplies traffic, and is painful to test.", fix: "Fetch once in a parent or a hook, and pass data down." },
        { title: "Props that are also state", mistake: "Copying props into state snapshots the first value and then ignores updates.", fix: "Render from props. Use state only for values the component itself changes, like an open menu." },
      ],
      quiz: [
        q("A presentational row should get its order from:", ["Props passed by the parent", "A fetch inside the row", "A global mutable variable", "document.getElementById"], 0, "Presentational components take data in. Fetching inside each row multiplies requests and hides the data source."),
        q("What is children in React?", ["A prop the parent supplies as nested JSX", "A special global array", "The component's own state", "A CSS rule"], 0, "children is the nested content, passed like any other prop and typed as ReactNode when you want to allow markup."),
        q("You copied props into useState on first render. What goes wrong?", ["Later prop updates do not show up", "TypeScript deletes the component", "The list key becomes the index always", "Events stop reaching the browser"], 0, "That state is a snapshot from the first render. Render the prop directly unless you are intentionally editing a draft."),
        q("Why is the props type worth writing explicitly?", ["It is the contract other components compile against", "It makes the bundle larger on purpose", "It replaces runtime validation of every click", "It disables JSX"], 0, "Callers get errors when they pass the wrong shape. The type does not remove the need to validate network data."),
      ],
    },
    {
      sourceId: "state",
      title: "State, lists, and forms",
      outcome: "Store only what you cannot derive, and type the events you actually handle.",
      tasks: [
        { slug: "usestate", kind: "read", minutes: 40, title: "Read useState and list keys", detail: "Keys must be stable ids from the data, not the array index, when the list can reorder or shrink." },
        { slug: "filter", kind: "build", minutes: 100, title: "Build a filterable list", detail: "Store the query string. Derive the visible rows during render. Do not store the filtered array." },
        { slug: "form", kind: "practice", minutes: 90, title: "Add a controlled form", detail: "Type the change event. Submit adds one typed record. Reset the inputs from state, not from the DOM." },
        { slug: "derive", kind: "review", minutes: 40, title: "Delete one piece of duplicated state", detail: "Find a value you both store and could compute. Delete the state and compute it." },
        { slug: "reducer", kind: "practice", minutes: 70, title: "Move the form to useReducer", detail: "Only if the state transitions are getting hard to follow. Name the actions.", stretch: true },
      ],
      concepts: [
        { title: "State is memory, not a cache of props", body: "Store the query, the draft, the selection. Compute the filtered list while rendering. Two copies drift apart.", why: "Derived state is the most common source of 'the UI is stale'." },
        { title: "Keys identify rows", body: "A key tells React which row moved. The index is not an identity if you sort or delete. Use the record's id.", why: "Wrong keys reuse input state on the wrong row." },
        { title: "Controlled inputs", body: "The React state is the value. The input displays it. onChange writes the next string back. You can then validate before you submit.", why: "Uncontrolled inputs hide the draft you need to check." },
      ],
      exercises: [
        { title: "Sort without losing input", brief: "Put a text input in each row. Sort the list. Confirm with stable keys that the draft stays on the same record.", minutes: 25 },
        { title: "Empty query", brief: "Show the full list when the query is empty, and a specific empty message when the filter matches nothing.", minutes: 15 },
      ],
      pitfalls: [
        { title: "Storing the filtered list", mistake: "You update the source and forget to recompute the stored filter, so the screen lies.", fix: "Store the query. Filter during render." },
        { title: "Index keys on a changing list", mistake: "Deleting row 0 makes row 1's local state appear on the new row 0.", fix: "Key by a stable id from the data." },
      ],
      quiz: [
        q("Where should a filtered list live?", ["Compute it during render from the query and the source", "In a second useState you update by hand", "In localStorage only", "Inside the key prop"], 0, "The filtered list is derived. Storing it creates a second source of truth that you will forget to update."),
        q("A list can be reordered. What should you use as key?", ["A stable id from the record", "The array index", "Math.random() on each render", "The row's current index times the query length"], 0, "The index changes when you sort or delete. A random key remounts every row every render. An id stays with the record."),
        q("In a controlled input, what owns the displayed value?", ["React state, passed to value", "The DOM, exclusively, with no state", "The CSS file", "The key of the parent list"], 0, "You pass value and update it in onChange. The input shows whatever state says."),
        q("Which value is a good candidate for state?", ["The search query the user is typing", "A full name you can concatenate from first and last on each render", "The length of an array you already have", "A boolean that is always the opposite of another boolean you store"], 0, "Store the query. Concatenation, length, and a mirrored boolean can be computed and should not be stored."),
      ],
    },
    {
      sourceId: "data",
      title: "Loading, error, and a small screen",
      outcome: "Fetch one endpoint, type the response, and render every state a person can actually hit.",
      tasks: [
        { slug: "states", kind: "read", minutes: 35, title: "Read the loading, error, and success split", detail: "Model it as a union so you cannot show data and an error spinner at once by accident." },
        { slug: "fetch", kind: "build", minutes: 120, title: "Fetch a public JSON list and type it", detail: "Use a free endpoint you can open in a browser. Validate the few fields you render. Keep a fixture for offline." },
        { slug: "states-ui", kind: "practice", minutes: 80, title: "Render empty, error, and loading", detail: "Force each state once: a delayed response, a bad URL, and a successful empty array." },
        { slug: "note", kind: "review", minutes: 40, title: "Write what you would test", detail: "Name three checks: loading renders, error renders the message, success renders one row from the fixture." },
        { slug: "abort", kind: "practice", minutes: 50, title: "Abort the fetch on unmount", detail: "Pass an AbortController and ignore the abort error so a fast navigation does not set state later.", stretch: true },
      ],
      concepts: [
        { title: "One state, not three flags", body: "isLoading, error, and data can contradict. A union — loading, or failure with a message, or ready with items — cannot.", why: "Impossible combinations are where spinners get stuck." },
        { title: "Validate at the edge", body: "The network is unknown. Check the fields you use, then hand a typed array to the presentational components.", why: "A cast is not a check. A missing title should not crash the row." },
        { title: "Empty is a success", body: "An empty list is not an error and not loading. Give it a sentence and, if it makes sense, a next action.", why: "People otherwise think the app is broken when it is merely quiet." },
      ],
      exercises: [
        { title: "Break it on purpose", brief: "Point the fetch at a bad URL and at a JSON object when you expected an array. Make both show a useful message.", minutes: 25 },
        { title: "Fixture render", brief: "Render the success state from a local fixture with the network disabled. This is the state your tests should use.", minutes: 20 },
      ],
      pitfalls: [
        { title: "setState after unmount", mistake: "A slow response calls setState after the component is gone and warns, or updates the wrong screen.", fix: "Abort the request in the effect cleanup, and do not treat abort as a user-facing error." },
        { title: "Only designing the happy path", mistake: "The screen looks finished until the request fails, and then it renders nothing.", fix: "Build the error and empty views before you polish the successful list." },
      ],
      quiz: [
        q("Which model prevents loading and error from being true together?", ["A union: loading, or error, or ready", "Three independent booleans", "A single string of CSS classes", "Storing the raw Response only"], 0, "A union has one case at a time. Independent booleans allow combinations you will forget to handle."),
        q("An empty array came back with status 200. What should the screen do?", ["Show an empty state, not an error", "Throw the response away and spin forever", "Cast the array to an error", "Reload the page in a loop"], 0, "Empty is a successful result. It needs its own message so the screen does not look frozen."),
        q("Why keep a local fixture of the JSON?", ["You can render success without the network, including in tests", "Fixtures replace TypeScript", "The browser cannot fetch otherwise", "It disables AbortController"], 0, "A fixture lets you build and test the success UI while the endpoint is down or slow."),
        q("A fetch finishes after the user has left the screen. What should have happened?", ["The request was aborted on cleanup", "setState runs anyway because it is harmless in every case", "The type checker blocks the network", "The empty state becomes the error state automatically"], 0, "Cleanup should abort. Setting state on an unmounted screen is a race, and the type system does not stop the request for you."),
      ],
    },
  ],
};

const linux: { summary: string; skills: SkillSeed[]; modules: ModuleSeed[] } = {
  summary:
    "A local, hands-on start in Linux and DevOps: the shell as a workbench, permissions and processes, Git and SSH without leaking a key, and one container you can build and run yourself.",
  skills: [
    { name: "Shell", share: 30, note: "Navigate, pipe, and read man pages" },
    { name: "Permissions and processes", share: 20, note: "rwx, ps, and stopping the right process" },
    { name: "Git and SSH", share: 25, note: "History you can explain, keys that stay private" },
    { name: "Containers", share: 25, note: "Image, container, logs, and a tiny app" },
  ],
  modules: [
    {
      sourceId: "shell",
      title: "The shell as a workbench",
      outcome: "Move around a filesystem and combine small commands without fear of a prompt.",
      tasks: [
        { slug: "tour", kind: "read", minutes: 40, title: "Tour pwd, ls, cd, cp, mv, and man", detail: "For each command, read the first screen of the manual and try one flag. Stay inside a practice folder." },
        { slug: "pipes", kind: "practice", minutes: 70, title: "Pipe a folder of sample logs", detail: "Create three log files. Use cat, grep, sort, uniq, and wc to answer 'which line appears most?'." },
        { slug: "script", kind: "build", minutes: 80, title: "Write a script that counts lines", detail: "A bash script takes a path, refuses to run if the file is missing, and prints the line count." },
        { slug: "predict", kind: "review", minutes: 40, title: "Predict output before you run it", detail: "Write the expected output of five commands, run them, and note every surprise." },
        { slug: "find", kind: "practice", minutes: 50, title: "Find files newer than a day", detail: "Use find with -mtime and -name. Print paths only.", stretch: true },
      ],
      concepts: [
        { title: "Everything is a path", body: "Commands read and write files, or they read stdin and write stdout. The prompt is a place where you connect those streams.", why: "Pipes make sense once you see every command as a stream transformer." },
        { title: "The manual is the interface", body: "man ls beats a random blog for flags. The first screen tells you what the command will and will not do.", why: "You will remember how to look things up longer than you remember flags." },
        { title: "A script is a saved prompt", body: "If you typed a sequence twice, put it in a file with a usage line. Quote every variable that holds a path.", why: "Unquoted paths break on spaces and can become dangerous." },
      ],
      exercises: [
        { title: "Build a log and query it", brief: "Append ten lines with echo. Then use grep and wc to count one word. Do it in one pipeline.", minutes: 20 },
        { title: "Quote the path", brief: "Make a folder with a space in the name. Pass it to your script quoted and unquoted, and see which one fails safely.", minutes: 15 },
      ],
      pitfalls: [
        { title: "Unquoted variables", mistake: "rm -rf $DIR splits on spaces and can expand into more arguments than you meant.", fix: "Quote \"$DIR\". Prefer rm on an explicit path you just printed." },
        { title: "Running experiments in your home directory", mistake: "A bad glob in ~ can touch real files.", fix: "mkdir a sandbox, cd into it, and practice there." },
      ],
      quiz: [
        q("What does a pipe (|) do?", ["Sends the stdout of one command to the stdin of the next", "Runs the second command only on Sundays", "Copies a file to a USB drive", "Changes file permissions"], 0, "A pipe connects streams. It does not copy files or change modes."),
        q("Why quote \"$DIR\" in a script?", ["So spaces in the path stay one argument", "Because quotes turn the script into Python", "So the shell ignores the rest of the file", "Because man pages require it for ls only"], 0, "Unquoted expansion splits on spaces. Quoting keeps the path together."),
        q("Where should you practice destructive commands?", ["A sandbox directory you created for the exercise", "The root of the filesystem", "Your SSH directory", "Wherever the last command left you"], 0, "A sandbox limits the blast radius. / and ~/.ssh are the wrong places to experiment."),
        q("You forget a flag. What is the first place to look?", ["The manual page for that command", "A random forum post from 2011", "The kernel source, starting at main", "Your shell history only"], 0, "man is the contract for the tool you have installed. Blogs often describe a different version."),
      ],
    },
    {
      sourceId: "perms",
      title: "Permissions and processes",
      outcome: "Read rwx, make a script executable on purpose, and stop a process you started.",
      tasks: [
        { slug: "rwx", kind: "read", minutes: 40, title: "Read user, group, and other permissions", detail: "Translate 644 and 755 into words. Note the difference between a file and a directory's execute bit." },
        { slug: "chmod", kind: "practice", minutes: 60, title: "Make a script executable without 777", detail: "chmod 755 the script, run it, then try 644 and see the failure. Do not use 777." },
        { slug: "process", kind: "build", minutes: 70, title: "Start a process and stop that one", detail: "Run sleep 300 in the background. Find it with ps, confirm the pid, and stop it. Do not kill a pid you did not start." },
        { slug: "review-perms", kind: "review", minutes: 35, title: "Explain why 777 is a bug", detail: "Write three sentences: who can write, why that matters on a shared machine, and what you would use instead." },
        { slug: "top", kind: "practice", minutes: 40, title: "Watch CPU with top or ps", detail: "Identify the busiest process and say whether it is one you launched.", stretch: true },
      ],
      concepts: [
        { title: "Three audiences", body: "Permissions are user, group, and other. Each gets read, write, and execute. 755 means the owner can write and everyone can read and execute.", why: "You can then choose access instead of opening the file to the world." },
        { title: "Execute means different things", body: "On a file, execute means run it. On a directory, execute means you may traverse it. A directory you cannot execute is one you cannot cd into.", why: "People chmod files and directories the same way and then get stuck." },
        { title: "A pid is a specific process", body: "kill needs a pid you identified. The name you remember might match more than one process. Read the command column before you signal.", why: "Stopping the wrong process is the whole risk." },
      ],
      exercises: [
        { title: "Decode a mode", brief: "Run ls -l on your script and say, in words, what the owner and everyone else may do.", minutes: 10 },
        { title: "Stop only yours", brief: "Start two sleep processes. Stop one by pid. Prove the other is still in ps.", minutes: 15 },
      ],
      pitfalls: [
        { title: "chmod 777", mistake: "World-writable executables and directories let anyone change them on a shared system.", fix: "Use 755 for an executable you own, or 644 for a file others should only read." },
        { title: "kill by guess", mistake: "Killing a low pid or everything matching a vague name can stop a service you needed.", fix: "Copy the pid from ps after you read the command, then signal that pid." },
      ],
      quiz: [
        q("What does permission 755 mean for a file you own?", ["You can read, write, and execute; others can read and execute", "Nobody can read it", "Everyone can write it", "The file is a directory"], 0, "755 is rwxr-xr-x. Others do not get write. 777 would give them write, and that is the mode to avoid."),
        q("What does the execute bit mean on a directory?", ["You may enter and traverse it", "The directory runs as a program", "The directory is hidden", "Files inside become world-writable"], 0, "Directory execute is traverse permission. It does not turn the directory into a script."),
        q("Before you kill a pid, what should you read?", ["The command column so you know it is the process you started", "Only the first digit of the pid", "The file's chmod value", "The hostname"], 0, "The pid is just a number. The command tells you whether it is your sleep or something else."),
        q("Which mode is the wrong default for a shared script?", ["777", "755", "644 for a read-only note", "700 for a private script"], 0, "777 lets everyone modify it. 755, 644, and 700 are deliberate choices for different audiences."),
      ],
    },
    {
      sourceId: "git",
      title: "Git and SSH, without leaking a key",
      outcome: "Make a small history you can explain, and know which SSH file must never be copied.",
      tasks: [
        { slug: "flow", kind: "read", minutes: 40, title: "Read status, diff, add, commit, and branch", detail: "Ignore hosting features. Learn the local loop: see the change, stage what you mean, commit with a sentence." },
        { slug: "repo", kind: "build", minutes: 90, title: "Create a repo and a branch", detail: "Make two commits on main, branch, change a file, and merge it back. Read the log --oneline." },
        { slug: "ssh", kind: "practice", minutes: 50, title: "Generate a key and name the private file", detail: "ssh-keygen. The private key stays on the machine. The .pub file is the one you may share." },
        { slug: "message", kind: "review", minutes: 30, title: "Rewrite one vague commit message", detail: "Change a message you have not pushed, or just write the better sentence beside it: what changed and why." },
        { slug: "ignore", kind: "practice", minutes: 30, title: "Ignore .env and a log file", detail: "Add a .gitignore before the secret exists in a commit. Check git status.", stretch: true },
      ],
      concepts: [
        { title: "The index is a choice", body: "git add chooses what goes into the next commit. You do not have to commit every dirty file. status and diff are how you look first.", why: "Accidental commits are how secrets leak." },
        { title: "A commit is a snapshot with a sentence", body: "The message should say why. 'update' does not help future you. One purpose per commit makes the log readable.", why: "The log is the documentation you will actually have." },
        { title: "The private key is the secret", body: "id_ed25519 is private. id_ed25519.pub is public. Passwords and .env files are also secrets and do not belong in git.", why: "A public repository remembers forever." },
      ],
      exercises: [
        { title: "Stage one file only", brief: "Dirty two files. Commit one. Leave the other unstaged and prove it with git status.", minutes: 15 },
        { title: "Name the key files", brief: "List ~/.ssh and point at the private key and the public key. Do not paste the private key anywhere.", minutes: 10 },
      ],
      pitfalls: [
        { title: "Committing .env", mistake: "API keys in a commit stay in history even after you delete the file in a later commit.", fix: "Ignore .env first. If you already committed a key, revoke the key. Deleting the file is not enough." },
        { title: "Sharing the private key", mistake: "Copying id_ed25519 into chat or a ticket gives away the identity.", fix: "Share only the .pub file, and prefer a deploy key or an agent over copying keys around." },
      ],
      quiz: [
        q("Which file may you paste into a hosting site's SSH settings?", ["The .pub file", "The private key with no extension", "Your .env", "The known_hosts file from a teammate"], 0, "The .pub file is public by design. The private key and .env are secrets."),
        q("What does git add do?", ["Stages chosen changes for the next commit", "Pushes to the internet", "Deletes untracked files", "Rewrites every commit message"], 0, "add updates the index. The commit then records what you staged. It does not publish the branch."),
        q("You committed a real API key. Deleting the file in a new commit is:", ["Not enough, because the key is still in history and must be revoked", "A complete fix", "Only a problem on Windows", "Fine if the commit message says 'oops'"], 0, "History still contains the key. Revoke it, then clean history if you must. The urgent step is revocation."),
        q("A useful commit message answers:", ["What changed and why", "Only the filename", "The author's favorite editor", "The full diff, pasted twice"], 0, "The diff already shows the lines. The message should say the intent."),
      ],
    },
    {
      sourceId: "containers",
      title: "One container, end to end",
      outcome: "Build an image, run it, read its logs, and write a checklist you could repeat.",
      tasks: [
        { slug: "ideas", kind: "read", minutes: 40, title: "Read image, container, and Dockerfile", detail: "An image is the recipe's result. A container is a running instance. The Dockerfile is the repeatable build." },
        { slug: "build", kind: "build", minutes: 100, title: "Containerize a tiny static page or script", detail: "A one-file web server or a static file is enough. The image should build from the Dockerfile alone." },
        { slug: "run", kind: "practice", minutes: 60, title: "Run it and read the logs", detail: "Publish one port on localhost. Fetch the page. Read docker logs. Stop the container." },
        { slug: "checklist", kind: "review", minutes: 40, title: "Write a four-line deploy checklist", detail: "Build, run, health check, stop. Note how you would roll back: run the previous image tag." },
        { slug: "user", kind: "practice", minutes: 50, title: "Run the process as a non-root user", detail: "Add a USER line and confirm the process is not root inside the container.", stretch: true },
      ],
      concepts: [
        { title: "Image versus container", body: "You build an image once and run many containers from it. If you only have a container you edited by hand, you cannot rebuild it.", why: "The Dockerfile is the part you commit." },
        { title: "One process, one port", body: "Publish the port you mean, on localhost while you learn. Do not map every port because the example did.", why: "An open port is a service, whether you remember it or not." },
        { title: "Logs are the interface", body: "If the page does not load, read the container logs before you rebuild ten times. The process often says why it exited.", why: "Guessing at the Dockerfile is slower than reading the error." },
      ],
      exercises: [
        { title: "Break the port", brief: "Run on the wrong host port on purpose. Notice the browser error, then fix the mapping and reload.", minutes: 15 },
        { title: "Rebuild from scratch", brief: "Remove the container and the image. Build again from the Dockerfile only. If you cannot, the recipe is incomplete.", minutes: 20 },
      ],
      pitfalls: [
        { title: "Latest and nothing else", mistake: "An untagged latest build is hard to roll back because you cannot name the previous one.", fix: "Tag the image with a version or a git sha you wrote down." },
        { title: "Baking secrets into the image", mistake: "A key in the Dockerfile or a copied .env is visible to anyone with the image.", fix: "Pass configuration at run time, and keep secrets out of the build context." },
      ],
      quiz: [
        q("What is a container, relative to an image?", ["A running instance of an image", "The Dockerfile itself", "A git commit", "A permission bit"], 0, "You build an image from a Dockerfile and run one or more containers from that image."),
        q("Why tag an image with something other than only latest?", ["So you can run the previous build again", "Because latest cannot start", "So the container becomes a virtual machine", "Tags replace logs"], 0, "A specific tag is how you roll back. latest moves, and the old build becomes hard to name."),
        q("A key was copied into the image. What is wrong?", ["Anyone who can read the image can read the key", "Images cannot contain files", "Docker ignores COPY", "The key becomes public .pub material automatically"], 0, "Layers hold the files you copy. A secret in an image is no longer a secret."),
        q("The page does not load. What do you read first?", ["The container logs and the port mapping", "A new base image, chosen at random", "chmod 777 on the Dockerfile", "Your SSH private key"], 0, "Logs and the published port explain most local failures. The key and a new base image are unrelated."),
      ],
    },
  ],
};

const systems: { summary: string; skills: SkillSeed[]; modules: ModuleSeed[] } = {
  summary:
    "System design as a practice, not a poster: pin down requirements and rough scale, shape an API and the data, add a cache or a queue only for a reason, and review the design by its failures.",
  skills: [
    { name: "Requirements", share: 25, note: "What you will build, and what you will not" },
    { name: "Data and APIs", share: 30, note: "Contracts, keys, and idempotent writes" },
    { name: "Scale levers", share: 25, note: "Cache, queue, and the first bottleneck" },
    { name: "Failure", share: 20, note: "Timeouts, retries, and what the user sees" },
  ],
  modules: [
    {
      sourceId: "requirements",
      title: "Requirements before boxes",
      outcome: "Write a one-page brief with scale, success, and explicit non-goals.",
      tasks: [
        { slug: "split", kind: "read", minutes: 40, title: "Separate function, scale, and non-goals", detail: "A design starts with what the system must do, how big 'big' is, and what you are refusing to build." },
        { slug: "estimate", kind: "practice", minutes: 70, title: "Estimate QPS and storage on paper", detail: "Pick a familiar app. Daily active users, requests each, row size, and a year of storage. Show the zeros." },
        { slug: "brief", kind: "build", minutes: 90, title: "Write a one-page requirements note", detail: "Users, three functions, one success metric, and three non-goals. No component diagram yet." },
        { slug: "cut", kind: "review", minutes: 40, title: "Cut one feature you are attached to", detail: "Say what you would postpone and which metric would force you to build it later." },
        { slug: "slo", kind: "practice", minutes: 40, title: "Add one latency target", detail: "Write a p95 target for the main read and what happens if you miss it.", stretch: true },
      ],
      concepts: [
        { title: "Non-goals are design", body: "Saying you will not support offline mode, or multi-region writes, is a decision. It keeps the diagram small enough to reason about.", why: "Unbounded scope produces a poster of every technology you have heard of." },
        { title: "Orders of magnitude", body: "You want to know if you have 10 requests a second or 10,000. Exact precision is fake at this stage. The zeros decide whether a single database is enough.", why: "The first bottleneck depends on the zeros, not on the logo." },
        { title: "A metric you can observe", body: "'Fast' is not a requirement. 'p95 under 300 ms for the feed read' is. You should know how you would measure it.", why: "Otherwise every tradeoff is a matter of taste." },
      ],
      exercises: [
        { title: "Back of the envelope", brief: "Estimate writes per day and GB per year for your app. Round to one significant digit and label every assumption.", minutes: 25 },
        { title: "Non-goal list", brief: "Write three features a stakeholder might demand that you are explicitly not designing. One sentence each on why.", minutes: 15 },
      ],
      pitfalls: [
        { title: "Starting with microservices", mistake: "Drawing twelve services before you know the queries creates network failures you did not need.", fix: "Start with one deployable and a clear data model. Split when a measure says a piece must scale or fail alone." },
        { title: "Requirements that are slogans", mistake: "'Scalable, reliable, secure' fits every system and constrains nothing.", fix: "Replace each slogan with a number, a threat, or a non-goal." },
      ],
      quiz: [
        q("What belongs in the brief before a diagram?", ["Functions, a rough scale, a metric, and non-goals", "A vendor logo for every layer", "Twelve microservices", "The office seating chart"], 0, "The brief constrains the design. Boxes without non-goals expand until they include everything."),
        q("Why estimate with orders of magnitude?", ["The number of zeros decides whether one database is plausible", "Exact user counts are required before any sketch", "Estimates replace the API", "QPS is always 1"], 0, "10 QPS and 10,000 QPS are different designs. A false precise count is less useful than the right order."),
        q("Which line is a real requirement?", ["p95 of the feed read stays under 300 ms", "The system should be web scale", "Use a modern stack", "Make it pop"], 0, "A latency percentile can be measured. The other lines cannot tell you whether you succeeded."),
        q("When is a microservice split justified in this exercise?", ["When a measure says a piece must scale or fail separately", "At the start, so the diagram looks senior", "Because each table deserves a network hop", "Whenever a feature has a name"], 0, "A split has a cost: failure, latency, and ops. It needs a reason you can point at."),
      ],
    },
    {
      sourceId: "data",
      title: "APIs and the data behind them",
      outcome: "Design one workflow's API and the keys that make writes safe to retry.",
      tasks: [
        { slug: "resources", kind: "read", minutes: 40, title: "Read resources, ids, and idempotent writes", detail: "Creating the same order twice should not charge twice. A client-supplied idempotency key is one way." },
        { slug: "api", kind: "build", minutes: 90, title: "Write the API for one workflow", detail: "Create, read, and update. For each: method, path, body, success, and one error. Include the idempotency key on create." },
        { slug: "tables", kind: "practice", minutes: 80, title: "Sketch tables or documents and their keys", detail: "Primary key, one foreign key, and the index that serves your main read. Say what that read returns." },
        { slug: "retry", kind: "review", minutes: 40, title: "Retry a create in your head", detail: "Walk through a timeout after the server committed. Show that the retry does not create a second row." },
        { slug: "pagination", kind: "practice", minutes: 40, title: "Define pagination for the list endpoint", detail: "Cursor or page size, and a stable order. Say what happens if a row is inserted mid-scroll.", stretch: true },
      ],
      concepts: [
        { title: "The contract is the product", body: "Clients depend on paths, fields, and error codes. A diagram that does not name the request is not finished.", why: "You can implement against a contract. You cannot implement against a cloud shape." },
        { title: "Idempotent creates", body: "Networks time out. The client will retry. If create is not idempotent, retries double-charge, double-book, or double-send.", why: "This is the write-path bug that shows up the day you add a timeout." },
        { title: "Index the read you named", body: "The main read in the brief should be cheap. An index or a key design that matches that read is part of the API, not an afterthought.", why: "A correct query that scans the world will miss the latency target." },
      ],
      exercises: [
        { title: "Timeout after commit", brief: "Narrate: request arrives, row commits, response is lost, client retries with the same idempotency key. Write the second response.", minutes: 20 },
        { title: "Name the index", brief: "For your main list endpoint, write the index columns in order and an example query that uses them.", minutes: 15 },
      ],
      pitfalls: [
        { title: "POST that always inserts", mistake: "A retry after a lost response inserts a second resource and the user gets charged twice.", fix: "Require an idempotency key and return the original result on replay." },
        { title: "Listing 'the database' as the design", mistake: "A box labeled DB does not say the key, the index, or the read.", fix: "Name the entities, the primary keys, and the one index your hot read uses." },
      ],
      quiz: [
        q("Why do create endpoints need an idempotency key?", ["A retry after a lost response must not create a second resource", "So the database can skip indexes", "Because GET requests have bodies", "To make the API slower on purpose"], 0, "Clients retry when they do not see a response. Without a key, a committed create becomes a duplicate."),
        q("What should you design alongside the main list endpoint?", ["The index or key that makes that read cheap", "A second write region by default", "A message bus with no consumer", "An unbounded in-memory cache"], 0, "The hot read needs a supporting index. Extra regions and buses are separate decisions."),
        q("A diagram's only data note is a box labeled 'DB'. What is missing?", ["Entities, primary keys, and the hot read", "The font of the box", "A load balancer in front of the client", "A CDN for server logs only"], 0, "The data design is the keys and the access path. The label DB does not answer either."),
        q("The server committed and the client never saw the response. The client retries. A correct API:", ["Returns the original resource and does not insert again", "Inserts again and hopes the user notices", "Returns 500 forever", "Drops the first row"], 0, "That is the idempotent replay. The second call looks up the key and returns the same result."),
      ],
    },
    {
      sourceId: "levers",
      title: "Cache, queue, and the first bottleneck",
      outcome: "Add a cache or a queue only where you can say what is wrong without it.",
      tasks: [
        { slug: "levers", kind: "read", minutes: 40, title: "Read cache freshness, queues, and backpressure", detail: "A cache needs a rule for stale data. A queue needs a limit. A consumer that cannot keep up must push back." },
        { slug: "add", kind: "build", minutes: 80, title: "Add one cache and one queue, with reasons", detail: "For each, write the sentence: 'This exists so that ___'. If you cannot, delete the box." },
        { slug: "bottleneck", kind: "practice", minutes: 70, title: "Name the first bottleneck at 10x", detail: "Multiply your QPS by ten. Say which component saturates first and what you would measure to confirm." },
        { slug: "stale", kind: "review", minutes: 40, title: "Find data you must not cache loosely", detail: "Pick one field, such as a balance or a permission, and say why a stale copy is worse than a slow read." },
        { slug: "shard", kind: "practice", minutes: 50, title: "Say what you would shard on, if you had to", detail: "Name the key and the hotspot you would create if that key is skewed.", stretch: true },
      ],
      concepts: [
        { title: "A cache is a freshness decision", body: "Every cached value needs a TTL or an invalidation story. If the user cannot tolerate the staleness, do not cache it, or cache it only as a hint.", why: "Stale permissions and stale balances are incidents, not optimizations." },
        { title: "A queue is a shock absorber with a limit", body: "Queues smooth bursts. An unbounded queue hides a consumer that is down until the backlog is hours long. Cap it and define what the producer does when it is full.", why: "Backpressure is the design. The queue product is not." },
        { title: "One bottleneck at a time", body: "At 10x, one resource usually fails first: a hot row, a single primary, a lock. Name it. Optimizing the other boxes first does not move the user-visible limit.", why: "You practice triage, not decoration." },
      ],
      exercises: [
        { title: "Delete a box", brief: "Remove one component from your diagram. Write what gets worse. If the answer is 'nothing user-visible', leave it deleted.", minutes: 20 },
        { title: "Stale for ten seconds", brief: "List two fields. For each, say whether a 10-second stale read is acceptable and what the user would see.", minutes: 15 },
      ],
      pitfalls: [
        { title: "Cache without a rule", mistake: "You cache a profile 'for performance' and then cannot say when a renamed user updates.", fix: "Write the TTL or the event that invalidates the key. If you cannot, do not cache it yet." },
        { title: "Unbounded queues", mistake: "Producers keep publishing while consumers are down. The backlog becomes the outage.", fix: "Set a max depth. When it is hit, fail the producer or shed load in a way the API already describes." },
      ],
      quiz: [
        q("What must you write down before you add a cache?", ["How stale a value may be, and how it gets updated", "The vendor's marketing name", "A second queue in front of the cache", "That the cache is always consistent"], 0, "A cache is a freshness policy. 'Always consistent' is usually false, and a logo is not a policy."),
        q("An unbounded queue hides which problem?", ["Consumers that are slower than producers, until the backlog is huge", "The need for an API", "HTTP status codes", "Index design on the client"], 0, "The queue accepts work the consumer is not doing. Without a cap, the delay grows quietly."),
        q("You multiplied traffic by ten. What do you look for?", ["The first component that saturates, and how you would measure it", "A new microservice for every route", "A cache of every write, with no TTL", "More boxes until the page looks full"], 0, "One bottleneck dominates. Name it and the measure. Extra boxes do not find it."),
        q("Which value is a poor candidate for a loosely stale cache?", ["A permission or an account balance", "A blog post body that updates hourly", "A country list", "An avatar image"], 0, "A stale permission or balance is user-visible harm. Slow-changing public content is a normal cache."),
      ],
    },
    {
      sourceId: "review",
      title: "A review you can defend",
      outcome: "Walk one request's path, name failures, and notice the questions you cannot answer yet.",
      tasks: [
        { slug: "checklist", kind: "read", minutes: 35, title: "Read timeouts, retries, and observability", detail: "Every network call needs a timeout. Retries need a limit and a backoff. You need one signal that the user path is unhealthy." },
        { slug: "path", kind: "build", minutes: 90, title: "Narrate one request from client to data", detail: "Write the path in order: auth, service, cache or not, database, response. Name the timeout on each hop." },
        { slug: "failures", kind: "practice", minutes: 70, title: "List three failures and the user-visible behavior", detail: "Dependency down, slow dependency, and a duplicate retry. For each: what the user sees and what you log." },
        { slug: "present", kind: "review", minutes: 50, title: "Give a five-minute explanation", detail: "Record yourself or tell a friend. Write down every question you could not answer. Those are the next study tasks." },
        { slug: "dashboard", kind: "practice", minutes: 40, title: "Name three signals for a dashboard", detail: "Rate, error, and latency for the main route is enough. Say where each would come from.", stretch: true },
      ],
      concepts: [
        { title: "Timeouts bound the wait", body: "Without a timeout, a stuck dependency stalls every request behind it. The timeout is how you choose a slow failure over an infinite one.", why: "Infinite waits take the whole process down with them." },
        { title: "Retries multiply load", body: "A retry helps a lost packet. Retrying a down dependency, from every client, at once, is a thundering herd. Cap retries and back off.", why: "A well-meaning retry storm is a classic outage amplifier." },
        { title: "The path is the design", body: "If you cannot narrate one request, the boxes are decorative. The review is the narration plus the failures, not the layout.", why: "This is the skill interviews and real incidents both ask for." },
      ],
      exercises: [
        { title: "Hop by hop", brief: "Number the hops of the main read. Under each hop write the timeout in milliseconds. If you have no number, invent a starting point and label it as a guess.", minutes: 20 },
        { title: "Question log", brief: "After your five-minute explanation, write the three questions you dodged. Turn one into a study task.", minutes: 15 },
      ],
      pitfalls: [
        { title: "Retry with no limit", mistake: "Clients retry immediately and forever, so a partial outage becomes a full one.", fix: "Limit attempts, use exponential backoff, and do not retry errors that will not change, such as a bad request." },
        { title: "No timeout on the hop you do not own", mistake: "You set a timeout on your server and none on the client library's HTTP call, so the call waits on the default of forever.", fix: "Set an explicit timeout on every outbound call, shorter than the caller's budget." },
      ],
      quiz: [
        q("Why does every outbound call need a timeout?", ["So a stuck dependency fails in a bounded time", "So retries can run forever", "Because databases reject timed calls", "To increase tail latency on purpose"], 0, "A timeout turns an infinite wait into a handled failure. Without it, one stuck hop holds the request, and then the process."),
        q("What is wrong with unlimited immediate retries?", ["They multiply traffic against a dependency that is already failing", "They make idempotency unnecessary", "They replace timeouts", "They shrink the queue to zero always"], 0, "Retries are extra load. Unbounded immediate retries turn a blip into a stampede."),
        q("What does it mean to defend a design in this course?", ["Narrate one request, its failures, and the questions you still have", "Name as many products as possible", "Draw boxes until the page is full", "Skip the data model if the diagram is symmetrical"], 0, "The narration is the design. Unanswered questions are the study list, not a reason to add logos."),
        q("A caller's budget is 300 ms. The outbound timeout should be:", ["Shorter than 300 ms, so the caller can still respond", "Longer than 300 ms, so the callee always finishes", "Unset, so the callee decides", "Equal to the queue's maximum depth in messages"], 0, "The outbound hop has to finish inside the caller's budget or the caller cannot keep its promise."),
      ],
    },
  ],
};

const tracks = {
  python,
  react,
  linux,
  systems,
} as const;

export type TrackId = keyof typeof tracks;

export function resolveTrack(topic: string): TrackId | "generic" {
  const text = topic.toLowerCase();
  if (/python|pandas|numpy|data science|jupyter/.test(text)) return "python";
  if (/typescript|react|next\.js|frontend|jsx/.test(text)) return "react";
  if (/linux|devops|docker|kubernetes|shell|bash|unix/.test(text)) return "linux";
  if (/system design|distributed|scalability|architecture/.test(text)) return "systems";
  return "generic";
}

function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  return slug || "topic";
}

function fitMinutes(tasks: TaskSeed[], budget: number) {
  const sum = tasks.reduce((total, task) => total + task.minutes, 0) || 1;
  const scaled = tasks.map((task) => Math.max(10, Math.round((task.minutes * budget) / sum)));
  const drift = budget - scaled.reduce((total, minutes) => total + minutes, 0);
  scaled[scaled.length - 1] = Math.max(10, scaled[scaled.length - 1] + drift);
  return scaled;
}

function chooseTasks(tasks: TaskSeed[], hours: number) {
  const core = tasks.filter((task) => !task.stretch);
  if (hours >= 8) return tasks;
  if (hours <= 3) return core.slice(0, 3);
  return core;
}

function genericModules(topic: string, level: Level): { summary: string; skills: SkillSeed[]; modules: ModuleSeed[] } {
  const pace =
    level === "Beginner"
      ? "guided examples before you invent anything"
      : level === "Advanced"
        ? "critique and design, with less time on tours"
        : "worked examples, then a small artifact";
  return {
    summary: `A practical ${level.toLowerCase()} plan for ${topic}: map the territory, practice the core move, build something small, and prove you can explain it. The pace favors ${pace}.`,
    skills: [
      { name: "Map of the topic", share: 25, note: "The terms and tools you must recognize" },
      { name: "Core practice", share: 35, note: "The move you repeat until it is boring" },
      { name: "A small artifact", share: 25, note: "Something you made, not only watched" },
      { name: "Explanation", share: 15, note: "Teach it back without the notes" },
    ],
    modules: [
      {
        sourceId: "map",
        title: `Map ${topic}`,
        outcome: `Name the eight ideas and the tools a ${level.toLowerCase()} learner needs before diving into drills.`,
        tasks: [
          { slug: "syllabus", kind: "read", minutes: 45, title: `Skim one trusted syllabus for ${topic}`, detail: "Write the eight terms you must be able to define. Skip tool roundups that do not teach a term." },
          { slug: "hello", kind: "build", minutes: 80, title: "Complete one official hello-world", detail: `Set up the smallest toolchain ${topic} needs and keep a note of every command that worked.` },
          { slug: "sheet", kind: "practice", minutes: 70, title: "Make a one-page cheat sheet", detail: "In your own words, define the eight terms and add one example under each." },
          { slug: "recite", kind: "review", minutes: 40, title: "Recite the map from a blank page", detail: "Close the sheet. Reproduce it. Mark the terms you could not say." },
          { slug: "glossary", kind: "practice", minutes: 40, title: "Add the confusable pairs", detail: "Write two terms people mix up in this topic and the test that tells them apart.", stretch: true },
        ],
        concepts: [
          { title: "A map before a tunnel", body: `In ${topic}, tutorials assume a vocabulary. Listing the terms first tells you which lesson you are actually reading.`, why: "You stop restarting chapter one under a new title." },
          { title: "Your words, not the page's", body: "Copying a definition feels like learning. Restating it in a sentence you could say aloud is the check.", why: "The cheat sheet is retrieval practice, not a transcript." },
          { title: "The hello-world is a toolchain test", body: "The first win is a working setup. If the official example does not run, later drills will fail for reasons that are not the idea.", why: "You separate environment bugs from concept bugs." },
        ],
        exercises: [
          { title: "Eight terms", brief: `Write eight terms for ${topic} and a one-sentence definition you did not paste.`, minutes: 20 },
          { title: "Blank page", brief: "Wait twenty minutes, then rewrite the sheet from memory. Study only the missing lines.", minutes: 20 },
        ],
        pitfalls: [
          { title: "Collecting tutorials", mistake: "Saving five introductions feels like progress and never reaches a drill.", fix: "Finish one hello-world and the eight-term sheet before you open a second course." },
          { title: "Highlighting instead of recalling", mistake: "Rereading the same overview makes the words familiar without making them available.", fix: "Close the page and write the definitions. Familiarity is not recall." },
        ],
        quiz: [
          q(`You are starting ${topic}. What should you finish before a second course?`, ["One hello-world and a short list of terms in your own words", "A folder of bookmarked introductions", "A full production architecture", "Every tool in a 'awesome' list"], 0, "One working setup and a vocabulary you can restate beat a pile of tabs. The second course can wait until you know what you cannot explain."),
          q("Why rewrite notes from a blank page?", ["It tests recall, which rereading does not", "It makes the original source unnecessary forever", "It replaces practice", "It proves the toolchain is installed"], 0, "Retrieval is the study. Rereading only makes the text look familiar."),
          q("A hello-world fails. What is the useful split?", ["Environment versus the idea you meant to learn", "Quit the topic", "Switch operating systems immediately", "Memorize error codes with no change"], 0, "If the official example does not run, fix the setup before you decide the concept is hard."),
          q("Which term list is worth keeping?", ["Definitions you can say without looking", "A pasted glossary you have not read", "Every adjective in the docs", "Only product names"], 0, "The list is for retrieval. A paste you cannot say is a bookmark, not a map."),
        ],
      },
      {
        sourceId: "core",
        title: `Core moves in ${topic}`,
        outcome: "Repeat the central technique until you can do a fresh problem without the walkthrough.",
        tasks: [
          { slug: "worked", kind: "read", minutes: 40, title: "Study one worked example slowly", detail: `Cover the answer, predict the next step, then reveal it. Stay inside one core technique of ${topic}.` },
          { slug: "drills", kind: "practice", minutes: 100, title: "Do eight short drills", detail: "Attempt each before you look. Keep a tally of misses and the rule that would have prevented each one." },
          { slug: "artifact", kind: "build", minutes: 90, title: "Make a tiny artifact that uses the technique", detail: "It should be small enough to finish in the session and specific enough that you can demo it." },
          { slug: "misses", kind: "review", minutes: 40, title: "Rewrite the two mistakes as rules", detail: "Each rule is one sentence you could check next time, not a mood." },
          { slug: "mixed", kind: "practice", minutes: 60, title: "Mix old drills with new ones", detail: "Interleave three earlier problems so the technique is not tied to one page.", stretch: true },
        ],
        concepts: [
          { title: "Worked example, then a fresh one", body: "Study a solved problem, then do a near neighbor with the solution closed. Watching a second video is not the neighbor.", why: "Transfer only shows up on a problem you have not seen." },
          { title: "Misses are the curriculum", body: "The drills you miss name the next session. Repeating what you already get right is comfort, not practice.", why: "Deliberate practice is a choice of the hard slice." },
          { title: "A rule you can check", body: "Turn a mistake into a test: 'if I see X, I do Y'. A vague resolution will not fire in the moment.", why: "The next drill is where the rule either exists or does not." },
        ],
        exercises: [
          { title: "Predict the step", brief: "On a worked example, pause before each step and write what you think happens. Compare.", minutes: 25 },
          { title: "Miss log", brief: "After eight drills, circle the two misses that share a cause. Write the rule once.", minutes: 15 },
        ],
        pitfalls: [
          { title: "Tutorial autopilot", mistake: "Typing along feels fluent and collapses when the walkthrough is gone.", fix: "Redo the last exercise from a blank file before you continue." },
          { title: "Only easy reps", mistake: "A streak of problems you already understand does not move the skill.", fix: "Sort the miss log and start the next session there." },
        ],
        quiz: [
          q("When does a worked example become practice?", ["When you solve a similar problem with the solution closed", "When you rewatch it at 1.5x", "When you bookmark it", "When you change the syntax colors"], 0, "Practice is a fresh attempt without the guide. Rewatching is still the example."),
          q("What should the next session start with?", ["The kind of problem you missed", "The easiest problem, for confidence only", "A new topic, to stay entertained", "A longer video of the same demo"], 0, "The misses are the curriculum. Starting elsewhere avoids the work."),
          q("A useful mistake rule is:", ["A check you can apply next time: if X, do Y", "A promise to focus harder", "A screenshot of the error with no note", "The name of the tutorial series"], 0, "The rule has to fire on the next problem. Motivation and screenshots do not."),
          q("Typing along with a video mostly trains:", ["Following, until you try a blank file", "Long-term recall by itself", "System design", "Touch typing only"], 0, "Guided typing hides whether you can produce the steps. A blank file is the test."),
        ],
      },
      {
        sourceId: "apply",
        title: `Apply ${topic}`,
        outcome: "Ship a small piece of work and compare it with one reference, without expanding the scope.",
        tasks: [
          { slug: "pick", kind: "read", minutes: 30, title: "Pick a problem smaller than a weekend", detail: `Write the done definition in two sentences. If it needs a team or a paid service, shrink ${topic} down.` },
          { slug: "rough", kind: "build", minutes: 130, title: "Build a rough version", detail: "Stop at 'it works once'. Note the ugly parts instead of polishing them mid-build." },
          { slug: "compare", kind: "practice", minutes: 60, title: "Compare with one reference solution", detail: "List three gaps. Do not collect five references. One good comparison is the assignment." },
          { slug: "gap", kind: "review", minutes: 40, title: "Fix one gap and write what changed", detail: "Leave the other gaps on the list. Depth on one beats a rewrite." },
          { slug: "edge", kind: "practice", minutes: 50, title: "Add one edge case you skipped", detail: "Empty input, a bad value, or a failure path. Show what the user sees.", stretch: true },
        ],
        concepts: [
          { title: "A done definition", body: "If you cannot say what finished means, the project will absorb the week. Two sentences are enough: input, output, and what you will not build.", why: "Scope is the skill hiding inside every project week." },
          { title: "One reference", body: "Comparing your rough version with a single good example shows real gaps. Five examples become a new course.", why: "You are practicing judgment, not collecting tabs." },
          { title: "Fix one gap", body: "The list of gaps is a win. Closing all of them in the same session usually means a rewrite that teaches less.", why: "You can schedule the rest. You cannot relive the attention you spent thrashing." },
        ],
        exercises: [
          { title: "Two-sentence spec", brief: "Write what the artifact accepts and what it returns. Cross out one feature you wanted to add.", minutes: 15 },
          { title: "Gap list", brief: "After the comparison, write exactly three gaps. Star the one you will fix today.", minutes: 15 },
        ],
        pitfalls: [
          { title: "Scope creep as enthusiasm", mistake: "The rough version starts working and you add accounts, themes, and a deploy target.", fix: "Return to the two-sentence spec. Write extra ideas on the list, not in the code." },
          { title: "Rewrite from the reference", mistake: "Replacing your work with someone else's hides the gaps instead of teaching them.", fix: "Keep your version. Change one gap so you can say what you learned." },
        ],
        quiz: [
          q("A project week is going well and you want to add three features. What should you do?", ["Park them and finish the two-sentence spec", "Add them, because momentum is the goal", "Start over with a framework you have not used", "Watch a deployment talk instead"], 0, "The spec is the constraint that makes the week finish. Extra features go on a list."),
          q("How many reference solutions should you study before you edit?", ["One", "As many as you can open", "None, references are cheating", "Only comments on social media"], 0, "One good comparison reveals gaps. A pile of references becomes procrastination, and zero comparisons leaves your habits unchecked."),
          q("You found three gaps. The useful move is:", ["Fix one and write what changed", "Rewrite the project from scratch", "Ignore them and add a feature", "Switch topics"], 0, "One closed gap, with a sentence about the change, is the lesson. A rewrite throws the evidence away."),
          q("Which done definition is usable?", ["It accepts a small input and returns the result you named", "Make it production-ready", "Learn the topic properly", "Build the platform"], 0, "Done is observable. Slogans expand until the week is over."),
        ],
      },
      {
        sourceId: "prove",
        title: `Prove you can explain ${topic}`,
        outcome: "Take a mixed check without notes, then teach the misses.",
        tasks: [
          { slug: "mixed", kind: "practice", minutes: 80, title: "Take a mixed set with notes closed", detail: `Ten questions or a small task that mixes the weeks. No sheet, no video. This is a test of ${topic}, not of your tabs.` },
          { slug: "tag", kind: "review", minutes: 50, title: "Tag every miss with a concept", detail: "Group them. A cluster means the concept is weak. A one-off might be a slip." },
          { slug: "teach", kind: "build", minutes: 80, title: "Explain one cluster to a beginner", detail: "Write or say a five-minute explanation a newcomer could follow. Use one example, not a survey." },
          { slug: "schedule", kind: "review", minutes: 30, title: "Schedule the next recall", detail: "Put a 30-minute review on a day three days out. List the three prompts you will use." },
          { slug: "cards", kind: "practice", minutes: 40, title: "Turn five facts into prompts", detail: "Each card is a question, not a highlighted sentence. Answer from memory once.", stretch: true },
        ],
        concepts: [
          { title: "Closed notes change the task", body: "Looking at the answer while you 'practice' is a different skill from producing it. The mixed set is closed for that reason.", why: "You want the version of the skill you will have next month." },
          { title: "Clusters, not vibes", body: "One miss is noise. Three misses on the same idea are the next module. Tagging is how you see the cluster.", why: "Otherwise you review everything lightly and remember nothing." },
          { title: "Teaching is a test", body: "If the explanation needs the notes, you do not have it yet. A beginner audience stops you from hiding inside jargon.", why: "The five-minute talk is another retrieval practice, with a witness." },
        ],
        exercises: [
          { title: "Closed-book ten", brief: `Write ten prompts from ${topic} the night before, then answer them the next day without the sheet.`, minutes: 30 },
          { title: "Five-minute teach", brief: "Explain one cluster out loud in five minutes. Note the sentence where you stalled.", minutes: 15 },
        ],
        pitfalls: [
          { title: "Reviewing by rereading highlights", mistake: "The highlights are the easy look. They are not the questions.", fix: "Turn each highlight into a prompt and answer it cold." },
          { title: "Treating every miss as equal", mistake: "You restudy the whole topic because of one slip and skip the cluster.", fix: "Group the misses. Spend the next session on the largest cluster only." },
        ],
        quiz: [
          q("Why close the notes for the mixed set?", ["Producing the answer is a different skill from recognizing it", "Notes are inaccurate by definition", "Closed notes make grading impossible", "It saves battery"], 0, "Recognition with the answer in view overstates what you can do later. Closed notes measure recall."),
          q("Three misses share a concept. One miss is a slip. What do you study next?", ["The cluster", "Everything, lightly", "Only the slip", "A new topic"], 0, "The cluster is the weak idea. Blanket review dilutes the hour. A single slip can wait."),
          q("A good prompt card is:", ["A question you answer from memory", "A highlighted sentence you reread", "A screenshot", "The table of contents"], 0, "The card should make you retrieve. A highlight only asks you to recognize."),
          q("Teaching a beginner helps because:", ["You notice the step you cannot say", "Beginners grade more leniently", "It replaces practice problems", "It proves the toolchain"], 0, "The stall in the explanation is a miss. It shows the step you still need."),
        ],
      },
    ],
  };
}

const extraThemes = ["practice", "project", "debug", "teach"] as const;

function extraModule(topic: string, theme: (typeof extraThemes)[number], index: number): ModuleSeed {
  const titles = {
    practice: `Deliberate practice in ${topic}`,
    project: `Mini project: ${topic}`,
    debug: `Debug clinic for ${topic}`,
    teach: `Teach ${topic} back`,
  };
  const outcomes = {
    practice: "Spend the week on the misses, with fresh problems and a short log.",
    project: "Finish a thin vertical slice and write down what you left out.",
    debug: "Reproduce one failure, find the cause, and add a check so it stays fixed.",
    teach: "Explain the week's idea to someone new and patch the holes in the talk.",
  };
  return {
    sourceId: `${theme}-${index}`,
    title: titles[theme],
    outcome: outcomes[theme],
    tasks: [
      { slug: "frame", kind: "read", minutes: 30, title: `Frame the week's question in ${topic}`, detail: outcomes[theme] },
      { slug: "work", kind: "practice", minutes: 90, title: "Do the main work block", detail: "One sitting, notes closed for the middle third. Write what you attempted before you look anything up." },
      { slug: "make", kind: "build", minutes: 90, title: "Leave an artifact", detail: "A file, a diagram in words, or a short explanation someone else could run or follow." },
      { slug: "retro", kind: "review", minutes: 30, title: "Retro in five lines", detail: "What worked, what failed, and the first task of the next session." },
      { slug: "stretch", kind: "practice", minutes: 50, title: "One harder variant", detail: "Change a constraint: less time, a worse input, or an explanation without jargon.", stretch: true },
    ],
    concepts: [
      { title: "One question for the week", body: `This extra week of ${topic} is not a new course. It is a second pass on a hole you already named.`, why: "A second pass is where recall gets durable." },
      { title: "An artifact or it did not happen", body: "A file, a checklist, or a five-line retro is the evidence. Time spent without a trace is hard to review.", why: "Next week you need to see what changed." },
      { title: "Stop while you can still say the point", body: "End the session by writing the point in one sentence. If you cannot, the hour was exposure, not study.", why: "The sentence is the retrieval cue you will use later." },
    ],
    exercises: [
      { title: "Closed middle third", brief: "Work for twenty minutes without notes in the middle of the session. Mark what you had to look up afterwards.", minutes: 25 },
      { title: "Five-line retro", brief: "Write five lines: did, learned, missed, next, and the sentence you want to remember.", minutes: 10 },
    ],
    pitfalls: [
      { title: "Starting a new curriculum", mistake: "An extra week turns into chapter one of a different course.", fix: `Stay on the hole you named in ${topic}. New material waits until that hole closes.` },
      { title: "No trace", mistake: "You feel busy and have nothing to look at three days later.", fix: "Save the artifact and the five-line retro in the same folder as the rest of the plan." },
    ],
    quiz: [
      q("An extra week should primarily:", [`Close a hole you already found in ${topic}`, "Start an unrelated course", "Collect more bookmarks", "Skip practice and only watch"], 0, "Extra time is a second pass. A new curriculum resets the work you just did."),
      q("What counts as evidence the week happened?", ["An artifact plus a short retro", "A feeling of familiarity", "A longer watch history", "A new tool installed and unused"], 0, "The file and the five lines are what you can review. Familiarity fades and leaves nothing to check."),
      q("The middle of a good session includes:", ["A stretch with notes closed", "Constant tab switching", "Rereading the same paragraph", "Redesigning your notes app"], 0, "Closed notes reveal whether the idea is available. The rest can feel like study without being retrieval."),
      q("You cannot write the one-sentence point. That means:", ["The session needs another retrieval pass before you move on", "You have mastered the topic", "You should change topics today", "The sentence is optional if you spent the hours"], 0, "If you cannot say it, you do not have it yet. Another pass beats a new topic."),
    ],
  };
}

function selectModules(modules: ModuleSeed[], weeks: number, topic: string) {
  const picked: ModuleSeed[] = [];
  if (weeks <= modules.length) {
    if (weeks === 1) return [modules[0]];
    const used = new Set<number>();
    for (let i = 0; i < weeks; i += 1) {
      const index = Math.round((i * (modules.length - 1)) / (weeks - 1));
      if (used.has(index)) continue;
      used.add(index);
      picked.push(modules[index]);
    }
    if (picked.length < weeks) {
      for (const module of modules) {
        if (picked.length >= weeks) break;
        if (!picked.includes(module)) picked.push(module);
      }
    }
    return picked.slice(0, weeks);
  }
  picked.push(...modules);
  const extras = weeks - modules.length;
  for (let i = 0; i < extras; i += 1) {
    picked.push(extraModule(topic, extraThemes[i % extraThemes.length], i + 1));
  }
  return picked;
}

export function buildStudyPlan(input: {
  topic: string;
  level: Level;
  weeks: number;
  hoursPerWeek: number;
}): StudyPlan {
  const trackId = resolveTrack(input.topic);
  const track = trackId === "generic" ? genericModules(input.topic, input.level) : tracks[trackId];
  const key = trackId === "generic" ? slugify(input.topic) : trackId;
  const selected = selectModules(track.modules, input.weeks, input.topic);
  const budget = input.hoursPerWeek * 60;
  const modules: PlannedModule[] = selected.map((module, index) => {
    const chosen = chooseTasks(module.tasks, input.hoursPerWeek);
    const minutes = fitMinutes(chosen, budget);
    return {
      id: `w${index + 1}`,
      sourceId: module.sourceId,
      title: module.title,
      outcome: module.outcome,
      hours: input.hoursPerWeek,
      tasks: chosen.map((task, taskIndex) => ({
        id: `${key}-${module.sourceId}-${task.slug}`,
        title: task.title,
        detail: task.detail,
        minutes: minutes[taskIndex] ?? task.minutes,
        kind: task.kind,
      })),
      concepts: module.concepts,
      exercises: module.exercises,
      pitfalls: module.pitfalls,
      quiz: module.quiz,
    };
  });

  return {
    topic: input.topic,
    level: input.level,
    weeks: input.weeks,
    hoursPerWeek: input.hoursPerWeek,
    summary: track.summary,
    skills: track.skills,
    modules,
  };
}
