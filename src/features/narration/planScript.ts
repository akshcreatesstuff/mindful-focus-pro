import type { JournalPlan } from "../journal/types";

const supportLine =
  "If you might hurt yourself or you are in danger, contact someone you trust now. " +
  "In India, call Tele-MANAS on 1 4 4 1 6, or emergency services on 1 1 2. " +
  "Elsewhere, call your local emergency number.";

const sentence = (text: string) => (/[.!?…।]$/.test(text) ? text : `${text}.`);

// The words to be read, in the same order as the plan on screen
export function planScript(plan: JournalPlan) {
  if (plan.needsSupport) return [sentence(plan.summary), supportLine];

  const lines = [plan.summary];
  if (plan.startHere) lines.push(`Start here: ${plan.startHere}`, plan.startReason);
  if (plan.steps.length > 0) lines.push("Here is your plan");
  plan.steps.forEach((step, i) => {
    const blocks =
      step.pomodoros > 0
        ? ` About ${step.pomodoros} focus ${step.pomodoros === 1 ? "block" : "blocks"}.`
        : "";
    lines.push(`Step ${i + 1}: ${sentence(step.task)}${blocks}`, step.why);
  });
  if (plan.question) lines.push(`To refine this: ${plan.question}`);

  return lines.filter(Boolean).map(sentence);
}
