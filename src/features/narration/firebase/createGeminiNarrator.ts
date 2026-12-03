import type { FirebaseApp } from "firebase/app";
import { getAI, getGenerativeModel, GoogleAIBackend, ResponseModality } from "firebase/ai";
import { getAudioContext, unlockAudio } from "../../../services/audio";
import { toWav } from "../toWav";
import type { Narrator } from "../types";
import { defaultAiVoice, geminiVoices } from "./geminiVoices";

export function createGeminiNarrator(app: FirebaseApp, modelName: string): Narrator {
  const ai = getAI(app, { backend: new GoogleAIBackend() });

  const modelFor = (voiceName: string) =>
    getGenerativeModel(ai, {
      model: modelName,
      generationConfig: {
        responseModalities: [ResponseModality.AUDIO],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName } } },
      },
    });

  return {
    watchVoices(onChange) {
      onChange(geminiVoices);
      return () => {};
    },

    async speak(sentences, signal, voiceName) {
      if (!(await unlockAudio())) {
        throw new Error("Your browser is blocking sound. Click the page once, then try again.");
      }
      const known = geminiVoices.some((voice) => voice.name === voiceName);
      const model = modelFor(known ? voiceName! : defaultAiVoice);
      const result = await model.generateContent(sentences.join("\n"), { signal });
      if (signal.aborted) return;

      const sound = result.response.inlineDataParts()?.[0]?.inlineData;
      if (!sound) throw new Error("The reply has no audio");
      let bytes = Uint8Array.from(atob(sound.data), (letter) => letter.charCodeAt(0));
      if (/l16|pcm/i.test(sound.mimeType)) {
        bytes = toWav(bytes, Number(/rate=(\d+)/.exec(sound.mimeType)?.[1]) || 24000);
      }

      const audio = getAudioContext();
      const buffer = await audio.decodeAudioData(bytes.buffer);
      if (signal.aborted) return;

      await new Promise<void>((resolve) => {
        const source = audio.createBufferSource();
        source.buffer = buffer;
        source.connect(audio.destination);
        source.onended = () => resolve();
        signal.addEventListener("abort", () => source.stop(), { once: true });
        source.start();
      });
    },
  };
}
