export type PlanStep = {
  task: string;
  why: string;
  pomodoros: number; // 25-minute focus blocks; 0 for things like rest
  /** Ticked off by the writer on the entry page. */
  done?: boolean;
};

export type ChatMessage = {
  role: "user" | "ai";
  text: string;
  at: number;
  /** The AI judged that the writer may be unsafe, so support details are shown. */
  needsSupport?: boolean;
};

/** The AI's answer to a message: the reply, and a new checklist only if it should change. */
export type ChatReply = {
  reply: string;
  needsSupport: boolean;
  steps: PlanStep[] | null;
};

/** What the AI is shown when answering a message. */
export type ChatContext = {
  text: string;
  plan: JournalPlan | null;
  chat: ChatMessage[];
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
  chat?: ChatMessage[];
};

export interface JournalRepository {
  subscribe(
    uid: string,
    onData: (entries: JournalEntry[]) => void,
    onError: (error: unknown) => void,
  ): () => void;
  /** Follows one entry. Reports null if it doesn't exist. */
  subscribeEntry(
    uid: string,
    entryId: string,
    onData: (entry: JournalEntry | null) => void,
    onError: (error: unknown) => void,
  ): () => void;
  /** Returns the new entry's ID. */
  add(uid: string, text: string): Promise<string>;
  savePlan(uid: string, entryId: string, plan: JournalPlan): Promise<void>;
  /** Saves the conversation, and the plan too when the conversation changed it. */
  saveConversation(
    uid: string,
    entryId: string,
    chat: ChatMessage[],
    plan: JournalPlan | null,
  ): Promise<void>;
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
  /** Answers a message about an entry, keeping its checklist in mind. */
  chat(context: ChatContext, message: string, onRetry?: () => void): Promise<ChatReply>;
}

export const maxEntryLength = 5000;
export const maxMessageLength = 2000;
/** Keeps an entry's conversation well inside a Firestore document. */
export const maxMessages = 200;
