import { useEffect, useRef } from "react";
import type { BusyStage } from "../types";

const messages = {
  retrying: {
    icon: "🍵",
    title: "Taking a little breather",
    body: "The AI is busy right now. Your entry is safe, and we'll try again in a few moments.",
  },
  gaveUp: {
    icon: "🌙",
    title: "Still a bit busy",
    body: "Your entry is safe. Give it a few minutes, then press “Make a plan” on the entry.",
  },
};

export default function BusyPopup({ stage, onClose }: { stage: BusyStage; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { icon, title, body } = messages[stage];

  // A modal dialog keeps keyboard focus inside and closes with the Escape key
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className="popup"
      aria-labelledby="busy-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose(); // click outside the card
      }}
    >
      <div className="popup-body">
        <div className="popup-icon" aria-hidden="true">{icon}</div>
        <h2 id="busy-title" className="popup-title">{title}</h2>
        <p aria-live="polite">{body}</p>
        <button type="button" className="btn primary" onClick={onClose}>
          Okay
        </button>
      </div>
    </dialog>
  );
}
