export const LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;
export const SCREENS = ["roadmap", "quiz", "concepts", "schedule"] as const;

export type Level = (typeof LEVELS)[number];
export type Screen = (typeof SCREENS)[number];
export type TaskKind = "read" | "practice" | "build" | "review";

export type GenerateInput = {
  screen: Screen;
  demo?: boolean;
  topic: string;
  level: Level;
  weeks: number;
  hoursPerWeek: number;
  moduleId?: string;
  moduleTitle?: string;
  targetHours?: number;
};

export type PlanState = {
  topic: string;
  level: Level;
  weeks: number;
  hoursPerWeek: number;
};
