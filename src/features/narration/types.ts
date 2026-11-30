export type VoiceOption = {
  /** The value used to ask for this voice. */
  name: string;
  /** What the person sees in the list. */
  label: string;
};

export type VoiceSource = "ai" | "device";

export type VoiceChoice = { source: VoiceSource; name: string };

export interface Narrator {
  /** Reports the available voices, again if they change. Returns a stop function. */
  watchVoices(onChange: (voices: VoiceOption[]) => void): () => void;
  /**
   * Reads the sentences aloud in the named voice, or a default one if the name is empty
   * or unknown. Resolves when finished or when the signal stops it.
   */
  speak(sentences: string[], signal: AbortSignal, voiceName?: string): Promise<void>;
}

export type Voices = {
  /** Natural AI voices; the text is sent to their provider. */
  ai: Narrator | null;
  /** The browser's own voices. */
  device: Narrator;
};
