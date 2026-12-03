import type { JournalPlan } from "../journal/types";

const supportLine =
  "If you might hurt yourself or you are in danger, contact someone you trust now. " +
  "In India, call Tele-MANAS on 1 4 4 1 6, or emergency services on 1 1 2. " +
  "Elsewhere, call your local emergency number.";

// For plans saved before the AI wrote a spoken message
function simpleMessage(plan: JournalPlan) {
  const first = plan.startHere
    ? `You only need to begin with one thing: ${plan.startHere.replace(/[.!?]+$/, "")}.`
    : "You only need to take one small step first.";
  return `Hey, I'm glad you wrote this down. ${first} I really think this plan might help. Take it gently, one step at a time. I'm cheering for you.`;
}

export const toSentences = (text: string) =>
  text.split(/(?<=[.!?…।])\s+/).map((line) => line.trim()).filter(Boolean);

/** What is said aloud: a short word of comfort, not the plan on screen. */
export function comfortScript(plan: JournalPlan) {
  if (plan.needsSupport) return [...toSentences(plan.summary), supportLine];
  return toSentences(plan.spoken || simpleMessage(plan));
}
