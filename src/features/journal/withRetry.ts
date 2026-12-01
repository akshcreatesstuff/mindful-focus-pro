import { AnalystBusyError, type JournalAnalyst } from "./types";

// How long to wait before each new attempt
const delaysMs = [3000, 8000];

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Asks a busy analyst again after a short while. Other failures are passed straight on. */
export function withRetry(analyst: JournalAnalyst): JournalAnalyst {
  return {
    async analyze(text, onRetry) {
      for (const delay of delaysMs) {
        try {
          return await analyst.analyze(text);
        } catch (cause) {
          if (!(cause instanceof AnalystBusyError)) throw cause;
          console.warn("The Mindful AI is busy; trying again shortly.", cause.cause);
          onRetry?.();
          await wait(delay);
        }
      }
      return analyst.analyze(text); // last attempt
    },
  };
}
