import type { ChatReply } from "./types";

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

// Never trust the shape of an AI reply: check it before showing or saving it
export function parseChat(reply: string): ChatReply {
  const data = JSON.parse(reply) ?? {};
  const message = text(data.reply);
  if (!message) throw new Error("The reply has no message");

  const needsSupport = data.needsSupport === true;
  const steps = (needsSupport || !Array.isArray(data.steps) ? [] : data.steps)
    .map((step: Record<string, unknown>) => ({
      task: text(step?.task),
      why: text(step?.why),
      pomodoros: Math.min(8, Math.max(0, Math.round(Number(step?.pomodoros) || 0))),
    }))
    .filter((step: { task: string }) => step.task)
    .slice(0, 8);

  return { reply: message, needsSupport, steps: steps.length > 0 ? steps : null };
}
