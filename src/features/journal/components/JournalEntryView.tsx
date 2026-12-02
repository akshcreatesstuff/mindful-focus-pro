import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useReader } from "../../narration/useReader";
import { Card } from "../../practices/components/Blocks";
import { maxMessageLength, type JournalAnalyst, type JournalRepository } from "../types";
import { useEntryChat } from "../useEntryChat";
import BusyPopup from "./BusyPopup";
import MindfulLoader from "./MindfulLoader";
import PlanChecklist from "./PlanChecklist";
import SupportNote from "./SupportNote";

type Props = {
  uid: string;
  entryId: string;
  repository: JournalRepository;
  analyst: JournalAnalyst | null;
};

// One entry on its own page: the checklist, and a conversation that can carry on
export default function JournalEntryView({ uid, entryId, repository, analyst }: Props) {
  const reader = useReader();
  const stopRef = useRef(reader.stop);
  const [readAloud, setReadAloud] = useState(true);
  const onReplyRef = useRef<(id: string, text: string) => void>(() => {});
  const view = useEntryChat(uid, entryId, repository, analyst, (id, text) => onReplyRef.current(id, text));
  const { entry } = view;

  useEffect(() => {
    stopRef.current = reader.stop;
  });
  // Leaving the page stops the voice
  useEffect(() => () => stopRef.current(), []);
  useEffect(() => {
    onReplyRef.current = (id, text) => {
      if (readAloud) reader.readText(id, text, view.consent);
    };
    return () => {
      onReplyRef.current = () => {};
    };
  });

  if (entry === undefined) return <div className="page"><p className="why">Loading…</p></div>;
  if (entry === null) {
    return (
      <div className="page">
        <h1>Journal</h1>
        {view.error && <p className="save-error" role="alert">{view.error}</p>}
        <p className="why">This entry could not be found. It may have been deleted.</p>
        <Link className="btn" to="/journal">Back to the journal</Link>
      </div>
    );
  }

  const empty = !view.draft.trim();

  return (
    <div className="page">
      <h1>Journal entry</h1>
      <p className="why"><Link className="link" to="/journal">← All entries</Link></p>

      {view.busyStage && <BusyPopup stage={view.busyStage} onClose={view.closeBusyPopup} />}

      <div className="journal-list">
        <Card label={new Date(entry.createdAt).toLocaleString()}>
          <p className="entry-text">{entry.text}</p>
          {entry.plan && !entry.plan.needsSupport && <p className="plan">{entry.plan.summary}</p>}
        </Card>

        {entry.plan?.needsSupport && (
          <Card label="Please reach out">
            <p>{entry.plan.summary}</p>
            <SupportNote />
          </Card>
        )}

        {entry.plan && !entry.plan.needsSupport && entry.plan.steps.length > 0 && (
          <Card label="Your checklist">
            <PlanChecklist plan={entry.plan} onToggle={view.toggle} />
            <div className="journal-actions">
              {reader.readingId === entry.id ? (
                <button type="button" className="btn primary" onClick={reader.stop}>Stop</button>
              ) : (
                <button
                  type="button"
                  className="btn"
                  onClick={() => reader.read(entry.id, entry.plan!, view.consent)}
                >
                  Talk me through it
                </button>
              )}
            </div>
          </Card>
        )}

        {!entry.plan && view.aiAvailable && (
          <Card label="No plan yet">
            <p className="why">Make a plan to get a checklist you can tick off here.</p>
            <button
              type="button"
              className="btn primary"
              disabled={view.working || !view.consent}
              onClick={view.makePlan}
            >
              {view.working ? "Working…" : "Make a plan"}
            </button>
          </Card>
        )}

        <Card label="Keep talking about it">
          {view.chat.length === 0 && (
            <p className="why">
              Tell me more, ask what to do first, or say what changed. If your day changes, I can
              update the checklist.
            </p>
          )}
          <div className="chat">
            {view.chat.map((message, index) => (
              <div key={index} className={message.role === "user" ? "chat-msg you" : "chat-msg ai"}>
                <div className="chat-who">{message.role === "user" ? "You" : "Mindful AI"}</div>
                <p>{message.text}</p>
                {message.needsSupport && <SupportNote />}
                {message.role === "ai" && !message.needsSupport && (
                  reader.readingId === `${entry.id}:${index}` ? (
                    <button type="button" className="btn" onClick={reader.stop}>Stop</button>
                  ) : (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => reader.readText(`${entry.id}:${index}`, message.text, view.consent)}
                    >
                      Listen
                    </button>
                  )
                )}
              </div>
            ))}
          </div>

          {view.working && <MindfulLoader label="Thinking it over…" />}

          {view.aiAvailable ? (
            <>
              <textarea
                className="input"
                rows={3}
                maxLength={maxMessageLength}
                aria-label="Your message"
                placeholder="Write anything: what you're worried about, what changed, what to do first…"
                value={view.draft}
                onChange={(e) => view.setDraft(e.target.value)}
              />
              <label className="consent">
                <input
                  type="checkbox"
                  checked={view.consent}
                  onChange={(e) => view.setConsent(e.target.checked)}
                />
                <span>
                  Send my messages and this entry to Google's Gemini AI. On the free tier Google may
                  use them and people may review them, so leave out private details.
                </span>
              </label>
              <label className="consent">
                <input
                  type="checkbox"
                  checked={readAloud}
                  onChange={(e) => setReadAloud(e.target.checked)}
                />
                <span>Read replies aloud</span>
              </label>
              <div className="journal-actions">
                <button
                  type="button"
                  className="btn primary"
                  disabled={view.working || empty || !view.consent}
                  onClick={view.send}
                >
                  {view.working ? "Working…" : "Send"}
                </button>
                {view.unanswered && !view.working && (
                  <button type="button" className="btn" onClick={view.retry}>
                    Get a reply to my last message
                  </button>
                )}
              </div>
              {!view.consent && <p className="why">Tick the box above to send a message.</p>}
            </>
          ) : (
            <p className="why">The AI isn't set up yet (see the README).</p>
          )}
          {view.error && <p className="save-error" role="alert">{view.error}</p>}
          {reader.problem && <p className="save-error" role="alert">{reader.problem}</p>}
        </Card>
      </div>
    </div>
  );
}
