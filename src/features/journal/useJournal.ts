import { useEffect, useState } from "react";
import type { JournalAnalyst, JournalEntry, JournalPlan, JournalRepository } from "./types";

// State and actions of the journal page, with no markup
export function useJournal(
  uid: string,
  repository: JournalRepository,
  analyst: JournalAnalyst | null,
  onPlan: (entryId: string, plan: JournalPlan) => void,
) {
  const [entries, setEntries] = useState<JournalEntry[] | null>(null);
  const [draft, setDraft] = useState("");
  const [consent, setConsent] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState("");
  // The entry whose plan just failed, so the message can appear beside it
  const [failedId, setFailedId] = useState<string | null>(null);

  useEffect(
    () =>
      repository.subscribe(uid, setEntries, (cause) => {
        console.error(cause);
        setError("Couldn't load your journal. Check your connection and reload the page.");
      }),
    [repository, uid],
  );

  async function createPlan(entryId: string, text: string) {
    if (!analyst) return;
    try {
      const plan = await analyst.analyze(text);
      await repository.savePlan(uid, entryId, plan);
      onPlan(entryId, plan);
    } catch (cause) {
      console.error(cause);
      setFailedId(entryId);
    }
  }

  // The entry is saved before the AI is asked, so writing is never lost
  async function save(withPlan: boolean) {
    const text = draft.trim();
    if (!text) return;
    setError("");
    setFailedId(null);
    setBusyId("new");
    try {
      const id = await repository.add(uid, text);
      setDraft("");
      if (withPlan) await createPlan(id, text);
    } catch (cause) {
      console.error(cause);
      setError("Couldn't save your entry. Your text is still here; try again.");
    } finally {
      setBusyId(null);
    }
  }

  async function retryPlan(entry: JournalEntry) {
    setError("");
    setFailedId(null);
    setBusyId(entry.id);
    await createPlan(entry.id, entry.text);
    setBusyId(null);
  }

  function remove(entryId: string) {
    repository.remove(uid, entryId).catch((cause) => {
      console.error(cause);
      setError("Couldn't delete that entry.");
    });
  }

  return {
    entries,
    draft,
    setDraft,
    consent,
    setConsent,
    busyId,
    error,
    failedId,
    aiAvailable: analyst !== null,
    save,
    retryPlan,
    remove,
  };
}
