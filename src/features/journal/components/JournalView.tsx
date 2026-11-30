import { useEffect, useRef, useState } from "react";
import type { Voices } from "../../narration/types";
import { useReadAloud } from "../../narration/useReadAloud";
import { Card } from "../../practices/components/Blocks";
import {
  maxEntryLength,
  type JournalAnalyst,
  type JournalPlan,
  type JournalRepository,
} from "../types";
import { useJournal } from "../useJournal";
import PlanView from "./PlanView";
import SupportNote from "./SupportNote";

type Props = {
  uid: string;
  repository: JournalRepository;
  analyst: JournalAnalyst | null;
  voices: Voices;
};

export default function JournalView({ uid, repository, analyst, voices }: Props) {
  const reader = useReadAloud(voices);
  const [autoRead, setAutoRead] = useState(true);
  // A plan can arrive after the person has changed a choice or left the page
  const onPlanRef = useRef<(id: string, plan: JournalPlan) => void>(() => {});
  const journal = useJournal(uid, repository, analyst, (id, plan) => onPlanRef.current(id, plan));

  useEffect(() => {
    onPlanRef.current = (id, plan) => {
      // A reply about someone's safety is never started automatically
      if (autoRead && !plan.needsSupport) reader.read(id, plan, journal.consent);
    };
    return () => {
      onPlanRef.current = () => {};
    };
  });

  const busy = journal.busyId !== null;
  const empty = !journal.draft.trim();

  return (
    <div className="page">
      <h1>Journal</h1>

      <div className="journal-list">
        <Card label="How are you feeling? What's on your mind?">
          <textarea
            className="input"
            rows={7}
            maxLength={maxEntryLength}
            aria-label="Journal entry"
            placeholder="For example: I have five things to do today, they all feel important and I don't know where to start…"
            value={journal.draft}
            onChange={(e) => journal.setDraft(e.target.value)}
          />
          <p className="why">
            Your admin's app screens can't open your journal, but whoever manages the database
            can technically access stored entries.
          </p>

          {journal.aiAvailable ? (
            <label className="consent">
              <input
                type="checkbox"
                checked={journal.consent}
                onChange={(e) => journal.setConsent(e.target.checked)}
              />
              <span>
                Send this entry to Google's Gemini AI. On the free tier, Google may use it to
                improve its products and people may review it. Leave out names and private or
                sensitive details.
              </span>
            </label>
          ) : (
            <p className="why">AI summaries aren't set up yet (see the README).</p>
          )}

          {journal.aiAvailable && (
            <>
              <label className="consent">
                <input
                  type="checkbox"
                  checked={autoRead}
                  onChange={(e) => setAutoRead(e.target.checked)}
                />
                <span>Read my new plan aloud</span>
              </label>
              <p className="why">
                While the AI box is ticked, the plan is also sent to Gemini to create a calm voice.
                Otherwise your browser's own voice reads it.
              </p>
            </>
          )}

          <div className="journal-actions">
            <button
              type="button"
              className="btn primary"
              disabled={busy || empty || !journal.aiAvailable || !journal.consent}
              onClick={() => journal.save(true)}
            >
              {busy ? "Working…" : "Save and make a plan"}
            </button>
            <button
              type="button"
              className="btn"
              disabled={busy || empty}
              onClick={() => journal.save(false)}
            >
              Save only
            </button>
          </div>
          {journal.error && (
            <p className="save-error" role="alert">
              {journal.error}
            </p>
          )}
          {reader.readingId === null && reader.voiceNote && (
            <p className="why" role="status">
              {reader.voiceNote}
            </p>
          )}
          <SupportNote />
        </Card>

        {journal.entries === null && !journal.error && <p className="why">Loading entries…</p>}
        {journal.entries?.length === 0 && <p className="why">Your saved entries will appear here.</p>}

        {journal.entries?.map((entry) => (
          <Card key={entry.id} label={new Date(entry.createdAt).toLocaleString()}>
            <p className="entry-text">{entry.text}</p>
            {entry.plan && <PlanView plan={entry.plan} />}
            {reader.readingId === entry.id && reader.voiceNote && (
              <p className="why" role="status">
                {reader.voiceNote}
              </p>
            )}
            <div className="journal-actions">
              {entry.plan &&
                (reader.readingId === entry.id ? (
                  <button type="button" className="btn primary" onClick={reader.stop}>
                    Stop reading
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn primary"
                    onClick={() => reader.read(entry.id, entry.plan!, journal.consent)}
                  >
                    Read aloud
                  </button>
                ))}
              {!entry.plan && journal.aiAvailable && (
                <button
                  type="button"
                  className="btn"
                  disabled={busy || !journal.consent}
                  title={journal.consent ? undefined : "Tick the AI box above first"}
                  onClick={() => journal.retryPlan(entry)}
                >
                  {journal.busyId === entry.id ? "Working…" : "Make a plan"}
                </button>
              )}
              <button
                type="button"
                className="btn"
                onClick={() => {
                  if (window.confirm("Delete this entry for good?")) journal.remove(entry.id);
                }}
              >
                Delete
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
