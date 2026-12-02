import { AnalystBusyError, type JournalAnalyst } from "./types";

// How long to wait before each new attempt
const delaysMs = [3000, 8000];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Asks again after a short while if the AI is busy. Other failures are passed straight on. */
async function retrying<T>(ask: () => Promise<T>, onRetry?: () => void) {
  for (const delay of delaysMs) {
    try {
      return await ask();
    } catch (cause) {
      if (!(cause instanceof AnalystBusyError)) throw cause;
      console.warn("The AI is busy; trying again shortly.", cause.cause);
      onRetry?.();
      await wait(delay);
    }
  }
  return ask(); // last attempt
}

export function withRetry(analyst: JournalAnalyst): JournalAnalyst {
  return {
    analyze: (text, onRetry) => retrying(() => analyst.analyze(text), onRetry),
    chat: (context, message, onRetry) => retrying(() => analyst.chat(context, message), onRetry),
  };
}
