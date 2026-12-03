import type { Narrator } from "./types";

// Voices that tend to sound gentle, where the device has them
const preferred = ["samantha", "aria", "jenny", "zira", "female"];

const secondsToStart = 5;

/** The browser accepted the text but never began to speak. */
class NoStartError extends Error {
  constructor() {
    super("The voice didn't start. Try another voice in the sidebar, or restart the browser.");
  }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function pickVoice(wanted?: string) {
  const voices = speechSynthesis.getVoices();
  const chosen = voices.find((voice) => voice.name === wanted);
  if (chosen) return chosen;
  // Voices that run on the device are steadier than the ones a browser fetches online,
  // which can go quiet without any error
  const english = voices
    .filter((voice) => voice.lang.startsWith("en"))
    .sort((a, b) => Number(b.localService !== false) - Number(a.localService !== false));
  for (const name of preferred) {
    const match = english.find((voice) => voice.name.toLowerCase().includes(name));
    if (match) return match;
  }
  return english[0] ?? null;
}

function say(text: string, voice: SpeechSynthesisVoice | null, rate = 0.9) {
  return new Promise<void>((resolve, reject) => {
    const speech = new SpeechSynthesisUtterance(text);
    // Without a voice, the browser picks one itself
    if (voice) speech.voice = voice;
    speech.rate = rate;
    let started = false;
    const watchdog = setTimeout(() => {
      if (started) return;
      speechSynthesis.cancel();
      reject(new NoStartError());
    }, secondsToStart * 1000);
    const begun = () => {
      started = true;
      clearTimeout(watchdog);
    };
    speech.onstart = begun;
    speech.onboundary = begun;
    speech.onend = () => {
      clearTimeout(watchdog);
      resolve();
    };
    speech.onerror = (event) => {
      clearTimeout(watchdog);
      // A stop request ends the speech with an error, which is not a failure
      if (event.error === "canceled" || event.error === "interrupted") resolve();
      else reject(new Error(event.error));
    };
    speechSynthesis.speak(speech);
  });
}

export function createDeviceNarrator(): Narrator {
  return {
    watchVoices(onChange) {
      if (!("speechSynthesis" in window)) {
        onChange([]);
        return () => {};
      }
      // Browsers often load their voice list a moment after the page opens
      const report = () =>
        onChange(
          speechSynthesis
            .getVoices()
            .map((voice) => ({ name: voice.name, label: `${voice.name} (${voice.lang})` })),
        );
      speechSynthesis.addEventListener?.("voiceschanged", report);
      report();
      return () => speechSynthesis.removeEventListener?.("voiceschanged", report);
    },

    async speak(sentences, signal, voiceName) {
      if (!("speechSynthesis" in window)) throw new Error("This browser cannot read aloud");
      speechSynthesis.cancel();
      // Some browsers drop speech that starts right after a cancel, or stay paused
      await wait(100);
      if (signal.aborted) return;
      speechSynthesis.resume();
      const stop = () => speechSynthesis.cancel();
      signal.addEventListener("abort", stop);

      try {
        // One sentence at a time: some browsers cut off long passages
        let useOwnPick = true;
        for (const text of sentences) {
          if (signal.aborted) return;
          const latin = /^[\p{Script=Latin}\P{L}]*$/u.test(text);
          const voice = useOwnPick && (voiceName || latin) ? pickVoice(voiceName) : null;
          try {
            await say(text, voice);
          } catch (cause) {
            if (signal.aborted) return;
            // Our own pick went quiet: let the browser choose, once. A voice the person
            // chose is never swapped.
            if (!(cause instanceof NoStartError) || voiceName || !useOwnPick) throw cause;
            useOwnPick = false;
            await say(text, null);
          }
        }
      } finally {
        signal.removeEventListener("abort", stop);
      }
    },
  };
}
