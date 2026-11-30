import { useEffect, useRef, useState } from "react";
import type { JournalPlan } from "../journal/types";
import { planScript } from "./planScript";
import type { Voices } from "./types";

// Reads one plan at a time, and stops when the page is left
export function useReadAloud(voices: Voices) {
  const [readingId, setReadingId] = useState<string | null>(null);
  const [voiceNote, setVoiceNote] = useState("");
  const current = useRef<AbortController | null>(null);

  useEffect(() => () => current.current?.abort(), []);

  function stop() {
    current.current?.abort();
    current.current = null;
    setReadingId(null);
  }

  async function read(id: string, plan: JournalPlan, useAi: boolean) {
    stop();
    const controller = new AbortController();
    current.current = controller;
    setReadingId(id);
    setVoiceNote("");
    const script = planScript(plan);

    try {
      if (useAi && voices.ai) {
        try {
          await voices.ai.speak(script, controller.signal);
          return;
        } catch (cause) {
          if (controller.signal.aborted) return;
          console.error(cause);
          setVoiceNote("The AI voice isn't available just now, so your device's voice is reading.");
        }
      }
      await voices.device.speak(script, controller.signal);
    } catch (cause) {
      if (!controller.signal.aborted) {
        console.error(cause);
        setVoiceNote("This plan couldn't be read aloud on this device.");
      }
    } finally {
      if (current.current === controller) {
        current.current = null;
        setReadingId(null);
      }
    }
  }

  return { readingId, voiceNote, read, stop };
}
