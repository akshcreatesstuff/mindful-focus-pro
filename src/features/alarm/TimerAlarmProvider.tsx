import { useEffect, useRef, useState, type ReactNode } from "react";
import { finishTimer } from "../practices/countdown";
import type { PracticeKind } from "../progress/types";
import { useProgress } from "../progress/useProgress";
import { AlarmContext } from "./AlarmContext";
import { finishedMessage } from "./messages";
import { askForNotifications, notificationState, notifyIfHidden } from "./notifications";
import type { ChimePlayer, Ringing } from "./types";

const kinds: PracticeKind[] = ["breath", "pomodoro"];
// A timer that ended longer ago than this is announced without sound
const tooOldToRingMs = 10 * 60 * 1000;
const soundKey = "mfChime";

type Watched = { runId: string; endsAt: number; ringing: Ringing | null };

function readSoundOn() {
  try {
    return localStorage.getItem(soundKey) !== "off";
  } catch {
    return true;
  }
}

// Watches every timer from any page: books the chime, records completion and announces it
export default function TimerAlarmProvider({
  chime,
  children,
}: {
  chime: ChimePlayer;
  children: ReactNode;
}) {
  const { progress, completeTimer } = useProgress();
  const timers = progress?.timers;
  const [soundOn, setSoundOn] = useState(readSoundOn);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState<{ title: string; body: string } | null>(null);
  const [notifications, setNotifications] = useState(notificationState);
  const watched = useRef(new Map<PracticeKind, Watched>());
  const sounding = useRef<Ringing[]>([]);
  const completed = useRef(new Set<string>());
  const complete = useRef(completeTimer);

  useEffect(() => {
    complete.current = completeTimer;
  });

  // Turn sound on at the first click or key press
  useEffect(() => {
    const unlock = () => {
      chime.unlock().catch(console.error);
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    const stopWatching = chime.watch(setReady);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      stopWatching();
    };
  }, [chime]);

  // Silence everything on log out
  useEffect(() => {
    const entries = watched.current;
    const playing = sounding.current;
    return () => {
      entries.forEach((entry) => entry.ringing?.stop());
      entries.clear();
      playing.splice(0).forEach((ringing) => ringing.stop());
    };
  }, []);

  // Book, cancel or announce the chime as timers change
  useEffect(() => {
    if (!timers) return;
    const canRing = soundOn && ready;

    for (const kind of kinds) {
      const timer = timers[kind];
      let entry = watched.current.get(kind);

      if (timer.status === "running") {
        if (!entry || entry.runId !== timer.runId || entry.endsAt !== timer.endsAt) {
          entry?.ringing?.stop();
          entry = { runId: timer.runId, endsAt: timer.endsAt, ringing: null };
          watched.current.set(kind, entry);
        }
        const wait = timer.endsAt - Date.now();
        if (!canRing) {
          entry.ringing?.stop();
          entry.ringing = null;
        } else if (!entry.ringing && wait > -tooOldToRingMs) {
          entry.ringing = chime.schedule(wait / 1000);
        }
      } else if (entry) {
        watched.current.delete(kind);
        if (timer.status !== "done" || timer.runId !== entry.runId) {
          entry.ringing?.stop(); // paused or reset
          continue;
        }
        const recent = Date.now() - entry.endsAt < tooOldToRingMs;
        const ringing = entry.ringing ?? (canRing && recent ? chime.schedule(0) : null);
        ringing?.ringNowIfLate();
        if (ringing) sounding.current.push(ringing);
        const message = finishedMessage(kind, timer.mode);
        setNotice(message);
        notifyIfHidden(message.title, message.body);
      }
    }
  }, [timers, soundOn, ready, chime]);

  // Record a timer as finished when its time arrives, whichever page is open
  useEffect(() => {
    if (!timers) return;

    function finishDue() {
      for (const kind of kinds) {
        const timer = timers![kind];
        if (
          timer.status !== "running" ||
          Date.now() < timer.endsAt ||
          completed.current.has(timer.runId)
        ) {
          continue;
        }
        completed.current.add(timer.runId);
        const counts = kind === "breath" || timer.mode === "work";
        complete.current(
          kind,
          finishTimer(timer),
          counts ? { kind, seconds: timer.duration, at: Date.now() } : null,
        );
      }
    }

    const waits = kinds
      .filter((kind) => timers[kind].status === "running")
      .map((kind) => setTimeout(finishDue, Math.max(0, timers[kind].endsAt - Date.now())));
    document.addEventListener("visibilitychange", finishDue);
    return () => {
      waits.forEach(clearTimeout);
      document.removeEventListener("visibilitychange", finishDue);
    };
  }, [timers]);

  // Show the message in the browser tab's title too
  useEffect(() => {
    if (!notice) return;
    const original = document.title;
    document.title = `🔔 ${notice.title}`;
    return () => {
      document.title = original;
    };
  }, [notice]);

  function silence() {
    sounding.current.splice(0).forEach((ringing) => ringing.stop());
  }

  const settings = {
    soundOn,
    toggleSound() {
      if (soundOn) silence();
      setSoundOn(!soundOn);
      try {
        localStorage.setItem(soundKey, soundOn ? "off" : "on");
      } catch {
        // The choice then lasts until the page is closed
      }
    },
    preview() {
      silence();
      chime
        .unlock()
        .then(() => {
          const sample = chime.schedule(0);
          sounding.current.push(sample);
          setTimeout(() => sample.stop(), 5000);
        })
        .catch(console.error);
    },
    notifications,
    enableNotifications() {
      askForNotifications().then(setNotifications).catch(console.error);
    },
  };

  return (
    <AlarmContext value={settings}>
      {children}
      {notice && (
        <div className="alarm" role="alert">
          <div className="alarm-title">{notice.title}</div>
          <p>{notice.body}</p>
          {soundOn && !ready && <p className="why">Click anywhere to allow sound next time.</p>}
          <button
            type="button"
            className="btn primary"
            onClick={() => {
              silence();
              setNotice(null);
            }}
          >
            Okay
          </button>
        </div>
      )}
    </AlarmContext>
  );
}
