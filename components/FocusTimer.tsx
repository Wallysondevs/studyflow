"use client";

import { useEffect, useRef, useState } from "react";

const MODES = [
  { id: "focus", label: "Focus", seconds: 25 * 60 },
  { id: "break", label: "Break", seconds: 5 * 60 },
  { id: "long", label: "Long", seconds: 15 * 60 },
] as const;

type ModeId = (typeof MODES)[number]["id"];

function format(seconds: number) {
  const safe = Math.max(0, seconds);
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(rest).padStart(2, "0")}`;
}

function chime() {
  try {
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = 784;
    oscillator.type = "sine";
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.04, context.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.45);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.46);
    oscillator.onended = () => void context.close();
  } catch {
    // Autoplay policies and missing audio devices should not block studying.
  }
}

export function FocusTimer() {
  const [mode, setMode] = useState<ModeId>("focus");
  const [remaining, setRemaining] = useState(MODES[0].seconds);
  const [running, setRunning] = useState(false);
  const endsAt = useRef<number | null>(null);
  const duration = MODES.find((item) => item.id === mode)?.seconds ?? MODES[0].seconds;

  useEffect(() => {
    if (!running || endsAt.current == null) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((endsAt.current! - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        setRunning(false);
        endsAt.current = null;
        chime();
      }
    };
    tick();
    const timer = window.setInterval(tick, 200);
    return () => window.clearInterval(timer);
  }, [running]);

  const baseTitle = useRef("StudyFlow");
  useEffect(() => {
    baseTitle.current = "StudyFlow";
    return () => {
      document.title = baseTitle.current;
    };
  }, []);
  useEffect(() => {
    document.title = running ? `${format(remaining)} · StudyFlow` : baseTitle.current;
  }, [running, remaining]);

  function selectMode(next: ModeId) {
    const picked = MODES.find((item) => item.id === next) ?? MODES[0];
    setMode(picked.id);
    setRunning(false);
    endsAt.current = null;
    setRemaining(picked.seconds);
  }

  function toggle() {
    if (running) {
      if (endsAt.current != null) {
        setRemaining(Math.max(0, Math.ceil((endsAt.current - Date.now()) / 1000)));
      }
      endsAt.current = null;
      setRunning(false);
      return;
    }
    const startFrom = remaining > 0 ? remaining : duration;
    endsAt.current = Date.now() + startFrom * 1000;
    setRemaining(startFrom);
    setRunning(true);
  }

  function reset() {
    endsAt.current = null;
    setRunning(false);
    setRemaining(duration);
  }

  const progress = duration ? remaining / duration : 0;
  const radius = 18;
  const circumference = 2 * Math.PI * radius;
  const dash = circumference * progress;

  return (
    <div className="timer" data-running={running ? "true" : "false"}>
      <div className="timer-face" aria-live="polite">
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <circle cx="22" cy="22" r={radius} className="timer-track" />
          <circle
            cx="22"
            cy="22"
            r={radius}
            className="timer-value"
            strokeDasharray={`${dash} ${circumference}`}
          />
        </svg>
        <strong>{format(remaining)}</strong>
      </div>
      <div className="timer-modes" role="group" aria-label="Timer length">
        {MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === mode ? "is-on" : ""}
            aria-pressed={item.id === mode}
            onClick={() => selectMode(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className="timer-controls">
        <button type="button" className="timer-play" onClick={toggle} aria-label={running ? "Pause timer" : "Start timer"}>
          {running ? "Pause" : "Start"}
        </button>
        <button type="button" className="timer-reset" onClick={reset} aria-label="Reset timer">
          Reset
        </button>
      </div>
    </div>
  );
}
