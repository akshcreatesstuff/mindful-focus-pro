import { useEffect, useRef, useState } from "react";
import type { JournalPlan } from "../journal/types";
import { comfortScript, toSentences } from "./comfortScript";
import type { VoiceChoice, VoiceOption, Voices } from "./types";
import { loadChoice, saveChoice } from "./voicePreference";

const sample = [
  "Hey, I'm here with you.",
  "Let's take this one gentle step at a time.",
];
export const sampleId = "sample";

const statusOf = (cause: unknown) =>
  (cause as { customErrorData?: { status?: number } })?.customErrorData?.status;

// Says in plain words why a voice didn't play
function explain(cause: unknown, device = false) {
  const detail = cause instanceof Error ? cause.message : "";
  if (device) return `This device couldn't read aloud (${detail || "no reason given"}). Try another voice in the sidebar, or another browser.`;
  const status = statusOf(cause);
  if (status === 429 && /overloaded/i.test(detail)) return "The AI voices are very busy right now.";
  if (status === 429) return "The AI voices have reached today's free limit, so they'll work again tomorrow.";
  if (status === 403) return "The AI voice was blocked. Check that App Check and the Gemini API are set up.";
  if (/blocking sound/i.test(detail)) return detail;
  if (/no audio/i.test(detail)) return "The AI answered without sound. Check that VITE_GEMINI_TTS_MODEL in .env is a text-to-speech model, or remove it.";
  return `The AI voice isn't available just now (${detail || "no reason given"}).`;
}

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

  // `canFallBack` is true only when the person never picked a voice, so a chosen voice is
  // never swapped for another one behind their back
  async function play(
    id: string,
    sentences: string[],
    voice: VoiceChoice | null,
    canFallBack = false,
  ) {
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
        const why = explain(cause);
        if (useAi && canFallBack) {
          // Said out loud and on screen, never silently
          setProblem(`${why} Your device's voice is reading instead; pick one in the sidebar.`);
          try {
            await voices.device.speak(sentences, controller.signal);
          } catch (again) {
            if (!controller.signal.aborted) {
              console.error(again);
              setProblem(`${why} This device couldn't read aloud either. ${explain(again, true)}`);
            }
          }
        } else {
          setProblem(useAi ? `${why} Try again, or choose a voice on this device.` : explain(cause, true));
        }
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
      play(id, comfortScript(plan), choice ?? automatic(aiAllowed), choice === null),
    /** Reads a short message as it is written, such as a reply in a conversation. */
    readText: (id: string, text: string, aiAllowed: boolean) =>
      play(id, toSentences(text), choice ?? automatic(aiAllowed), choice === null),
    playSample: (aiAllowed: boolean) =>
      play(sampleId, sample, choice ?? automatic(aiAllowed), choice === null),
  };
}
