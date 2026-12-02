import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useReader } from "../../narration/useReader";
import { Card } from "../../practices/components/Blocks";
import {
  maxEntryLength,
  type JournalAnalyst,
  type JournalEntry,
  type JournalPlan,
  type JournalRepository,
} from "../types";
import { useJournal } from "../useJournal";
import BusyPopup from "./BusyPopup";
import MindfulLoader from "./MindfulLoader";
import SupportNote from "./SupportNote";

type Props = {
  uid: string;
  repository: JournalRepository;
  analyst: JournalAnalyst | null;
};

// A short line under a card: how far along the checklist is, and how long the talk has been
function cardNote(entry: JournalEntry) {
  const steps = entry.plan && !entry.plan.needsSupport ? entry.plan.steps : [];
  const parts = [];
  if (steps.length > 0) parts.push(`${steps.filter((step) => step.done).length} of ${steps.length} done`);
  else if (!entry.plan) parts.push("No plan yet");
  const messages = entry.chat?.length ?? 0;
  if (messages > 0) parts.push(`${messages} ${messages === 1 ? "message" : "messages"}`);
  return parts.join(" · ");
}

export default function JournalView({ uid, repository, analyst }: Props) {
  const reader = useReader();
  const stopRef = useRef(reader.stop);
  const [autoRead, setAutoRead] = useState(true);
  // A plan can arrive after the person has changed a choice or left the page
  const onPlanRef = useRef<(id: string, plan: JournalPlan) => void>(() => {});
  const journal = useJournal(uid, repository, analyst, (id, plan) => onPlanRef.current(id, plan));

  useEffect(() => {
    stopRef.current = reader.stop;
  });
  // Leaving the journal stops the voice
  useEffect(() => () => stopRef.current(), []);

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

      {reader.problem && (
        <p className="save-error" role="alert">
          {reader.problem}
        </p>
      )}

      {journal.busyStage && (
        <BusyPopup stage={journal.busyStage} onClose={journal.closeBusyPopup} />
      )}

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
            ** Your journal is completely private to you! **
          </p>

          {journal.aiAvailable ? (
            <label className="consent">
              <input
                type="checkbox"
                checked={journal.consent}
                onChange={(e) => journal.setConsent(e.target.checked)}
              />
              <span>
                Send this entry to Mindful AI to gather some help.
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
                <span>Talk me through my new plan</span>
              </label>
              <p className="why">
                You'll hear a few comforting words, not the whole plan. Pick the voice you're comfortable with from the sidebar.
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
          {journal.planningId === "new" && <MindfulLoader />}
          {journal.error && (
            <p className="save-error" role="alert">
              {journal.error}
            </p>
          )}
          <SupportNote />
        </Card>

        {/* <Card label="Your guide's voice">
          <VoicePicker
            choice={reader.choice}
            aiVoices={reader.aiVoices}
            deviceVoices={reader.deviceVoices}
            playing={reader.readingId === sampleId}
            onChoose={reader.choose}
            onPlaySample={() => reader.playSample(journal.consent)}
            onStop={reader.stop}
          />
          {reader.problem && (
            <p className="save-error" role="alert">
              {reader.problem}
            </p>
          )}
        </Card> */}

        {journal.entries === null && !journal.error && <p className="why">Loading entries…</p>}
        {journal.entries?.length === 0 && <p className="why">Your saved entries will appear here.</p>}

        <div className="entry-grid">
          {journal.entries?.map((entry) => (
            <article key={entry.id} className="card entry-card">
              <Link className="entry-card-link" to={`/journal/${entry.id}`}>
                <div className="card-label">{new Date(entry.createdAt).toLocaleString()}</div>
                <p className="entry-text entry-snippet">{entry.text}</p>
              </Link>
              {entry.plan && (
                <div className="plan">
                  {entry.plan.needsSupport ? (
                    <>
                      <p><strong>Please reach out</strong></p>
                      <SupportNote />
                    </>
                  ) : (
                    <p className="entry-summary">{entry.plan.summary}</p>
                  )}
                </div>
              )}
              <p className="why">{cardNote(entry)}</p>
              <div className="journal-actions">
                <Link className="btn primary" to={`/journal/${entry.id}`}>
                  Open
                </Link>
                {entry.plan &&
                  !entry.plan.needsSupport &&
                  (reader.readingId === entry.id ? (
                    <button type="button" className="btn" onClick={reader.stop}>
                      Stop
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => reader.read(entry.id, entry.plan!, journal.consent)}
                    >
                      Talk me through it
                    </button>
                  ))}
                {!entry.plan && journal.aiAvailable && (
                  <button
                    type="button"
                    className="btn"
                    disabled={busy || !journal.consent}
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
              {journal.planningId === entry.id && <MindfulLoader />}
              {!entry.plan && journal.aiAvailable && !journal.consent && (
                <p className="why">To make a plan, first tick "Send this entry…" at the top of the page.</p>
              )}
              {!entry.plan && journal.failedId === entry.id && (
                <p className="save-error" role="alert">
                  Your entry is saved, but a plan couldn't be created. Please try again.
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
