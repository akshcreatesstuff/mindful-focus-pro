export type PlanStep = {
  task: string;
  why: string;
  pomodoros: number; // 25-minute focus blocks; 0 for things like rest
};

export type JournalPlan = {
  summary: string;
  feelings: string[];
  /** True when the entry suggests the writer may be unsafe; no task plan is shown then. */
  needsSupport: boolean;
  startHere: string;
  startReason: string;
  steps: PlanStep[];
  question: string;
  /** A comforting message to be said aloud. Missing on older entries. */
  spoken?: string;
};

export type JournalEntry = {
  id: string;
  text: string;
  createdAt: number;
  plan: JournalPlan | null;
};

export interface JournalRepository {
  subscribe(
    uid: string,
    onData: (entries: JournalEntry[]) => void,
    onError: (error: unknown) => void,
  ): () => void;
  /** Returns the new entry's ID. */
  add(uid: string, text: string): Promise<string>;
  savePlan(uid: string, entryId: string, plan: JournalPlan): Promise<void>;
  remove(uid: string, entryId: string): Promise<void>;
}

/** What to tell the writer while the AI is overloaded. */
export type BusyStage = "retrying" | "gaveUp";

/** The AI is overloaded for the moment, so asking again later may work. */
export class AnalystBusyError extends Error {}

/** The AI has used up its allowance, so another model is needed for now. */
export class AnalystQuotaError extends Error {}

/** The AI that reads an entry. */
export interface JournalAnalyst {
  /** `onRetry` is called if the analyst has to wait and ask again. */
  analyze(text: string, onRetry?: () => void): Promise<JournalPlan>;
}

export const maxEntryLength = 5000;
