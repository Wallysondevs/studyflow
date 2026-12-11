# StudyFlow

**Live Demo: https://studyflow.wallyson.cyou**

StudyFlow is an interactive study workspace. A learner sets a topic, level, timeline, and weekly hours — or taps a preset — and gets a screen they can check off, quiz, and reshape. It is built for the [Burn The Chat](https://burnthechat.com) application track with [OpenUI](https://openui.com).

The shell (setup, focus timer, navigation) is a normal React app. Every generated study screen is **OpenUI Lang**, streamed into OpenUI's official React renderer (`@openuidev/react-lang`). The same parser and renderer run in Demo mode and with a live model.

## What you can do

- Set a goal, or start from Python for Data Science, TypeScript & React, Linux & DevOps Basics, or System Design.
- Read a week-by-week roadmap with checkable tasks. Checks and the last roadmap are stored in `localStorage`, so a reload brings the workspace back.
- See where the hours go, and a live count of tasks and minutes you have finished.
- From any week card, open a **quick quiz** (instant grading, explanation, score) or a **concept breakdown** (ideas, exercises, traps).
- **Adapt the schedule** to fewer or more hours, then apply that plan as a new roadmap.
- Keep a focus timer in the top bar.

Open the **OpenUI Lang** drawer on any screen to see the program the renderer is parsing.

## How OpenUI Lang is used

Each screen has its own component library in `lib/openui.tsx`:

| Screen | Root component | What the model writes |
| --- | --- | --- |
| Roadmap | `Roadmap` | Skill bars, week modules, tasks, and click actions |
| Quiz | `Quiz` | Multiple-choice questions with an answer index |
| Concepts | `ConceptGuide` | Concept cards, exercises, and pitfalls |
| Schedule | `Schedule` | A rebalanced week list and an apply action |

`createLibrary()` turns those components into a system prompt (`library.prompt()`). The model (or Demo mode) replies with statements like:

```
root = Roadmap("SQL basics", "Beginner", 2, 4, "Learn to ask precise questions of a single table.", [sk1], [mod1])
```

`app/api/generate/route.ts` streams that text. The browser appends chunks and passes them to `<Renderer response={...} library={...} isStreaming={...} />`. Buttons call custom actions (`@TakeQuiz`, `@OpenConcepts`, `@AdaptSchedule`, `@ApplyPlan`). The app handles those clicks by streaming the next purpose-built screen.

Demo mode streams hand-authored OpenUI Lang through that same route and renderer. It turns on automatically when `OPENAI_API_KEY` is missing, and you can force it with the Demo switch even when a key is set.

## Setup

Node.js 20 or newer.

```bash
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Leave `.env` empty to use Demo mode. For a live model, set server-side variables (never `NEXT_PUBLIC_`, never commit `.env`):

```bash
OPENAI_API_KEY=sk-...
OPENAI_BASE_URL=          # optional, default is OpenAI
OPENAI_MODEL=gpt-4o-mini
```

`OPENAI_BASE_URL` accepts any OpenAI-compatible API, for example Mistral at `https://api.mistral.ai/v1` or an OpenUI gateway. The key stays in the route handler.

## Scripts

```bash
npm run dev          # local development
npm run build        # production build
npm run start        # serve the production build
npm run typecheck    # tsc --noEmit
npm run verify:lang  # parse demo programs and prompt examples with OpenUI's parser
```

`verify:lang` fails if a demo screen is not valid OpenUI Lang for its library.
