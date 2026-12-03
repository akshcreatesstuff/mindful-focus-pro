import { useEffect, useState } from "react";
import { replaceSteps, toggleStep } from "./planEdits";
import {
  AnalystBusyError,
  maxMessages,
  type BusyStage,
  type ChatMessage,
  type JournalAnalyst,
  type JournalEntry,
  type JournalRepository,
} from "./types";

// State and actions of one entry's page, with no markup
export function useEntryChat(
  uid: string,
  entryId: string,
  repository: JournalRepository,
  analyst: JournalAnalyst | null,
  onReply: (messageId: string, text: string) => void,
) {
  // undefined while loading, null if there is no such entry
  const [entry, setEntry] = useState<JournalEntry | null | undefined>(undefined);
  const [draft, setDraft] = useState("");
  const [consent, setConsent] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState("");
  const [busyStage, setBusyStage] = useState<BusyStage | null>(null);

  useEffect(
    () =>
      repository.subscribeEntry(uid, entryId, setEntry, (cause) => {
        console.error(cause);
        setEntry(null);
        setError("Couldn't load this entry. Check your connection and reload the page.");
      }),
    [repository, uid, entryId],
  );

  const chat = entry?.chat ?? [];
  // The last message is the writer's: the AI hasn't answered it yet
  const unanswered = chat.length > 0 && chat[chat.length - 1].role === "user";

  // `history` is the conversation before `asked`, the writer's message being answered
  async function answer(current: JournalEntry, history: ChatMessage[], asked: ChatMessage) {
    if (!analyst) return;
    setWorking(true);
    try {
      const reply = await analyst.chat(
        { text: current.text, plan: current.plan, chat: history },
        asked.text,
        () => setBusyStage("retrying"),
      );
      setBusyStage(null);
      const aiMessage: ChatMessage = {
        role: "ai",
        text: reply.reply,
        at: Date.now(),
        ...(reply.needsSupport ? { needsSupport: true } : {}),
      };
      const saved = [...history, asked];
      const plan =
        current.plan && reply.steps && !reply.needsSupport
          ? replaceSteps(current.plan, reply.steps)
          : null;
      await repository.saveConversation(uid, current.id, [...saved, aiMessage], plan);
      if (!reply.needsSupport) onReply(`${current.id}:${saved.length}`, reply.reply);
    } catch (cause) {
      console.error(cause);
      setError("Your message is saved, but there's no reply yet. Try again.");
      setBusyStage(cause instanceof AnalystBusyError ? "gaveUp" : null);
    } finally {
      setWorking(false);
    }
  }

  async function send() {
    const message = draft.trim();
    if (!message || !entry || working) return;
    if (chat.length >= maxMessages) {
      setError("This conversation is full. Start a new entry to keep going.");
      return;
    }
    setError("");
    const asked: ChatMessage = { role: "user", text: message, at: Date.now() };
    try {
      // Saved before the AI is asked, so writing is never lost
      await repository.saveConversation(uid, entry.id, [...chat, asked], null);
    } catch (cause) {
      console.error(cause);
      setError("Couldn't save your message. Your text is still here; try again.");
      return;
    }
    setDraft("");
    await answer(entry, chat, asked);
  }

  async function retry() {
    if (!entry || !unanswered || working) return;
    setError("");
    await answer(entry, chat.slice(0, -1), chat[chat.length - 1]);
  }

  async function makePlan() {
    if (!entry || !analyst || working) return;
    setError("");
    setWorking(true);
    try {
      const plan = await analyst.analyze(entry.text, () => setBusyStage("retrying"));
      setBusyStage(null);
      await repository.savePlan(uid, entry.id, plan);
    } catch (cause) {
      console.error(cause);
      setError("A plan couldn't be created. Please try again.");
      setBusyStage(cause instanceof AnalystBusyError ? "gaveUp" : null);
    } finally {
      setWorking(false);
    }
  }

  function toggle(index: number) {
    if (!entry?.plan) return;
    repository.savePlan(uid, entry.id, toggleStep(entry.plan, index)).catch((cause) => {
      console.error(cause);
      setError("Couldn't save that tick. Check your connection.");
    });
  }

  return {
    entry,
    chat,
    unanswered,
    draft,
    setDraft,
    consent,
    setConsent,
    working,
    error,
    busyStage,
    closeBusyPopup: () => setBusyStage(null),
    aiAvailable: analyst !== null,
    send,
    retry,
    makePlan,
    toggle,
  };
}
