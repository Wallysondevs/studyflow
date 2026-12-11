"use client";

import { PRESETS, type Preset } from "@/lib/curriculum";
import { LEVELS, type Level, type PlanState } from "@/lib/types";

const WEEKS = [2, 4, 6, 8];
const HOURS = [3, 4, 5, 6, 8, 10];

type SetupScreenProps = {
  plan: PlanState;
  error: string;
  onChange: (plan: PlanState) => void;
  onBuild: () => void;
  onPreset: (preset: Preset) => void;
};

export function SetupScreen({ plan, error, onChange, onBuild, onPreset }: SetupScreenProps) {
  return (
    <main className="setup">
      <div className="setup-copy">
        <p className="eyebrow">Study workspace</p>
        <h1 className="serif">What do you want to learn?</h1>
        <p className="lede">
          StudyFlow builds a week-by-week workspace you can check off, quiz, and reshape. Each answer is a screen you
          click through, not a chat transcript.
        </p>
      </div>

      <form
        className="panel"
        onSubmit={(event) => {
          event.preventDefault();
          onBuild();
        }}
      >
        <label className="field">
          <span>Topic</span>
          <input
            value={plan.topic}
            placeholder="Rust ownership, SQL windows, piano harmony…"
            onChange={(event) => onChange({ ...plan, topic: event.target.value })}
            aria-invalid={error ? true : undefined}
          />
        </label>
        {error ? <p className="field-error">{error}</p> : null}

        <fieldset>
          <legend>Level</legend>
          <div className="seg">
            {LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                className={plan.level === level ? "is-on" : ""}
                aria-pressed={plan.level === level}
                onClick={() => onChange({ ...plan, level: level as Level })}
              >
                {level}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="split-fields">
          <fieldset>
            <legend>Timeline</legend>
            <div className="seg">
              {WEEKS.map((weeks) => (
                <button
                  key={weeks}
                  type="button"
                  className={plan.weeks === weeks ? "is-on" : ""}
                  aria-pressed={plan.weeks === weeks}
                  onClick={() => onChange({ ...plan, weeks })}
                >
                  {weeks} wk
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Hours per week</legend>
            <div className="seg">
              {HOURS.map((hours) => (
                <button
                  key={hours}
                  type="button"
                  className={plan.hoursPerWeek === hours ? "is-on" : ""}
                  aria-pressed={plan.hoursPerWeek === hours}
                  onClick={() => onChange({ ...plan, hoursPerWeek: hours })}
                >
                  {hours}h
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <button type="submit" className="primary" data-testid="build-roadmap">
          Build my roadmap
        </button>
      </form>

      <section className="preset-block">
        <div className="section-label">
          <h2 className="serif">Or start in one click</h2>
          <p>A preset fills a realistic plan and opens the workspace immediately.</p>
        </div>
        <div className="preset-grid">
          {PRESETS.map((preset, index) => (
            <button
              key={preset.id}
              type="button"
              className="preset"
              data-testid={`preset-${preset.id}`}
              onClick={() => onPreset(preset)}
            >
              <span className="preset-index">{String(index + 1).padStart(2, "0")}</span>
              <span className="preset-title serif">{preset.topic}</span>
              <span className="preset-blurb">{preset.blurb}</span>
              <span className="preset-meta">
                {preset.level} · {preset.weeks} weeks · {preset.hoursPerWeek} h/week
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
