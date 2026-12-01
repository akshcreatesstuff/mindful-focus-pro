import { AnalystQuotaError, type JournalAnalyst } from "./types";

/** Uses the backup analyst when the main one has used up its allowance. */
export function withBackup(main: JournalAnalyst, backup: JournalAnalyst): JournalAnalyst {
  return {
    async analyze(text, onRetry) {
      try {
        return await main.analyze(text, onRetry);
      } catch (cause) {
        if (!(cause instanceof AnalystQuotaError)) throw cause;
        console.warn("The main AI model is out of quota; using the backup.", cause.cause);
        return backup.analyze(text, onRetry);
      }
    },
  };
}
