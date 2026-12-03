import { AnalystQuotaError, type JournalAnalyst } from "./types";

/** Asks the backup when the main analyst has used up its allowance. */
async function withFallback<T>(main: () => Promise<T>, backup: () => Promise<T>) {
  try {
    return await main();
  } catch (cause) {
    if (!(cause instanceof AnalystQuotaError)) throw cause;
    console.warn("The main AI model is out of quota; using the backup.", cause.cause);
    return backup();
  }
}

/** Uses the backup analyst when the main one has used up its allowance. */
export function withBackup(main: JournalAnalyst, backup: JournalAnalyst): JournalAnalyst {
  return {
    analyze: (text, onRetry) =>
      withFallback(() => main.analyze(text, onRetry), () => backup.analyze(text, onRetry)),
    chat: (context, message, onRetry) =>
      withFallback(
        () => main.chat(context, message, onRetry),
        () => backup.chat(context, message, onRetry),
      ),
  };
}
