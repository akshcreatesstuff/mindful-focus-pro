export type Ringing = {
  stop(): void;
  /** Rings straight away if the planned time has arrived but the sound has not started. */
  ringNowIfLate(): void;
};

export interface ChimePlayer {
  /** Call from a click or key press. Resolves true once sound can play. */
  unlock(): Promise<boolean>;
  /** Reports when sound becomes available or unavailable. Returns a stop function. */
  watch(onChange: (ready: boolean) => void): () => void;
  schedule(delaySeconds: number): Ringing;
}
