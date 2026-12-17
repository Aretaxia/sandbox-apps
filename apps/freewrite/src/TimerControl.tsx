import { useEffect, useState } from "react";

const PRESETS_MINUTES = [5, 10, 15, 25] as const;

export function TimerControl(props: {
  readonly defaultMinutes: number;
  readonly borderColor: string;
  readonly surfaceColor: string;
  readonly mutedColor: string;
  readonly textColor: string;
  readonly onDurationChange: (minutes: number) => void;
}) {
  const [minutes, setMinutes] = useState(props.defaultMinutes);
  const [secondsLeft, setSecondsLeft] = useState(props.defaultMinutes * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const cycleDuration = (delta: number) => {
    if (running) return;
    const idx = PRESETS_MINUTES.indexOf(minutes as (typeof PRESETS_MINUTES)[number]);
    const nextIdx =
      idx === -1
        ? 2
        : (idx + delta + PRESETS_MINUTES.length) % PRESETS_MINUTES.length;
    const nextMin = PRESETS_MINUTES[nextIdx]!;
    setMinutes(nextMin);
    setSecondsLeft(nextMin * 60);
    props.onDurationChange(nextMin);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="fw-group">
      <button
        type="button"
        className="fw-btn"
        style={{
          borderColor: props.borderColor,
          backgroundColor: running ? props.surfaceColor : "transparent",
          color: secondsLeft === 0 ? "#16a34a" : props.textColor,
          fontVariantNumeric: "tabular-nums",
        }}
        onClick={() => {
          if (secondsLeft === 0) {
            setSecondsLeft(minutes * 60);
            setRunning(true);
          } else {
            setRunning((prev) => !prev);
          }
        }}
        onWheel={(e) => {
          if (Math.abs(e.deltaY) >= 4) {
            cycleDuration(e.deltaY > 0 ? 1 : -1);
          }
        }}
        title="Click to start/pause timer; scroll to adjust duration"
      >
        <span>{running ? "Pause" : secondsLeft === 0 ? "Done" : "Timer"}</span>
        <span>
          {mins}:{secs}
        </span>
      </button>
      {!running ? (
        <button
          type="button"
          className="fw-btn"
          style={{ color: props.mutedColor }}
          onClick={() => cycleDuration(1)}
          title="Switch session duration (5 / 10 / 15 / 25 min)"
        >
          {minutes}m
        </button>
      ) : (
        <button
          type="button"
          className="fw-btn"
          style={{ color: props.mutedColor }}
          onClick={() => {
            setRunning(false);
            setSecondsLeft(minutes * 60);
          }}
          title="Reset timer"
        >
          Reset
        </button>
      )}
    </div>
  );
}
