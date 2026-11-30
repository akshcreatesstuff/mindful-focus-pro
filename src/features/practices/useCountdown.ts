import { useEffect, useState } from "react";
import { pauseTimer, secondsRemaining, startTimer, type TimerState } from "./countdown";

const createRunId = () => `r${Date.now()}${Math.random().toString(36).slice(2, 8)}`;

// Shows a saved timer ticking. Completion and the chime are handled by TimerAlarmProvider.
export function useCountdown(timer: TimerState, onChange: (next: TimerState) => void) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (timer.status !== "running") return;
    const tick = () => setNow(Date.now());
    tick();
    const interval = setInterval(tick, 250);
    return () => clearInterval(interval);
  }, [timer]);

  function toggle() {
    const time = Date.now();
    setNow(time);
    onChange(
      timer.status === "running" ? pauseTimer(timer, time) : startTimer(timer, time, createRunId()),
    );
  }

  return { remaining: secondsRemaining(timer, now), toggle };
}
