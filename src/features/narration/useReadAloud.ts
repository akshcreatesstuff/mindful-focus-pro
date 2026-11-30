import { useEffect, useRef, useState } from "react";
import type { JournalPlan } from "../journal/types";
import { comfortScript } from "./comfortScript";
import type { VoiceChoice, VoiceOption, Voices } from "./types";
import { loadChoice, saveChoice } from "./voicePreference";

const sample = [
  "Hey, I'm here with you.",
  "Let's take this one gentle step at a time.",
];
export const sampleId = "sample";

// Voice choice and playback: one thing is read at a time, and it stops when the page is left
export function useReadAloud(userId: string, voices: Voices) {
  const [choice, setChoice] = useState(() => loadChoice(userId));
  const [aiVoices, setAiVoices] = useState<VoiceOption[]>([]);
  const [deviceVoices, setDeviceVoices] = useState<VoiceOption[]>([]);
  const [readingId, setReadingId] = useState<string | null>(null);
  const [problem, setProblem] = useState("");
  const current = useRef<AbortController | null>(null);

  useEffect(() => () => current.current?.abort(), []);
  useEffect(() => voices.ai?.watchVoices(setAiVoices), [voices]);
  useEffect(() => voices.device.watchVoices(setDeviceVoices), [voices]);

  function stop() {
    current.current?.abort();
    current.current = null;
    setReadingId(null);
  }

  async function play(id: string, sentences: string[], voice: VoiceChoice | null) {
    stop();
    const controller = new AbortController();
    current.current = controller;
    setReadingId(id);
    setProblem("");
    const useAi = voice?.source === "ai" && voices.ai !== null;
    const narrator = useAi ? voices.ai! : voices.device;

    try {
      await narrator.speak(sentences, controller.signal, voice?.name);
    } catch (cause) {
      if (!controller.signal.aborted) {
        console.error(cause);
        // No silent switch to another voice: the person chose this one
        const reason = cause instanceof Error ? ` (${cause.message})` : "";
        setProblem(
          useAi
            ? `The AI voice isn't available just now. Try again, or choose a voice on this device.${reason}`
            : `This device couldn't read aloud.${reason}`,
        );
      }
    } finally {
      if (current.current === controller) {
        current.current = null;
        setReadingId(null);
      }
    }
  }

  // With no choice made, the AI voice is used only if the person agreed to send text to the AI
  const automatic = (aiAllowed: boolean): VoiceChoice | null =>
    aiAllowed && voices.ai ? { source: "ai", name: "" } : null;

  return {
    choice,
    aiVoices,
    deviceVoices,
    readingId,
    problem,
    stop,
    choose(next: VoiceChoice | null) {
      stop();
      setProblem("");
      setChoice(next);
      saveChoice(userId, next);
    },
    read: (id: string, plan: JournalPlan, aiAllowed: boolean) =>
      play(id, comfortScript(plan), choice ?? automatic(aiAllowed)),
    playSample: (aiAllowed: boolean) => play(sampleId, sample, choice ?? automatic(aiAllowed)),
  };
}
