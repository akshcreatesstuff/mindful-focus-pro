export interface Narrator {
  /** Reads the sentences aloud. Resolves when finished or when the signal stops it. */
  speak(sentences: string[], signal: AbortSignal): Promise<void>;
}

export type Voices = {
  /** A natural AI voice; the text is sent to its provider. */
  ai: Narrator | null;
  /** The browser's own voice. */
  device: Narrator;
};
