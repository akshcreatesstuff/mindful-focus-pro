import type { JournalPlan, PlanStep } from "./types";

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Ticks or unticks one step. */
export const toggleStep = (plan: JournalPlan, index: number): JournalPlan => ({
  ...plan,
  steps: plan.steps.map((step, i) => (i === index ? { ...step, done: !step.done } : step)),
});

/** Puts in a new checklist, keeping the ticks of tasks that are still there. */
export function replaceSteps(plan: JournalPlan, steps: PlanStep[]): JournalPlan {
  if (steps.length === 0) return plan;
  const next = steps.map((step) => ({
    ...step,
    done: plan.steps.some((old) => old.done && same(old.task, step.task)),
  }));
  return { ...plan, steps: next, startHere: next[0].task, startReason: next[0].why };
}
