import type { Narrator } from "./types";

// Voices that tend to sound gentle, where the device has them
const preferred = ["samantha", "google uk english female", "aria", "jenny", "zira", "female"];

function pickVoice(wanted?: string) {
  const voices = speechSynthesis.getVoices();
  const chosen = voices.find((voice) => voice.name === wanted);
  if (chosen) return chosen;
  const english = voices.filter((voice) => voice.lang.startsWith("en"));
  for (const name of preferred) {
    const match = english.find((voice) => voice.name.toLowerCase().includes(name));
    if (match) return match;
  }
  return english[0] ?? null;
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
      const stop = () => speechSynthesis.cancel();
      signal.addEventListener("abort", stop);

      try {
        // One sentence at a time: some browsers cut off long passages
        for (const text of sentences) {
          if (signal.aborted) return;
          await new Promise<void>((resolve, reject) => {
            const speech = new SpeechSynthesisUtterance(text);
            const voice = pickVoice(voiceName);
            // Without a choice, let the browser pick a voice for other alphabets
            if (voice && (voiceName || /^[\p{Script=Latin}\P{L}]*$/u.test(text))) {
              speech.voice = voice;
            }
            speech.rate = 0.9;
            speech.onend = () => resolve();
            speech.onerror = (event) =>
              signal.aborted ? resolve() : reject(new Error(event.error));
            speechSynthesis.speak(speech);
          });
        }
      } finally {
        signal.removeEventListener("abort", stop);
      }
    },
  };
}
