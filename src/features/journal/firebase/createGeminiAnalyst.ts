import type { FirebaseApp } from "firebase/app";
import { getAI, getGenerativeModel, GoogleAIBackend, Schema } from "firebase/ai";
import { chatInstructions, chatPrompt } from "../chatPrompt";
import { parseChat } from "../parseChat";
import { parsePlan } from "../parsePlan";
import { journalInstructions } from "../prompt";
import { AnalystBusyError, AnalystQuotaError, type JournalAnalyst } from "../types";

const stepsSchema = Schema.array({
  items: Schema.object({
    properties: {
      task: Schema.string(),
      why: Schema.string(),
      pomodoros: Schema.integer(),
    },
  }),
});

const planSchema = Schema.object({
  properties: {
    summary: Schema.string(),
    feelings: Schema.array({ items: Schema.string() }),
    needsSupport: Schema.boolean(),
    startHere: Schema.string(),
    startReason: Schema.string(),
    question: Schema.string(),
    spoken: Schema.string(),
    steps: stepsSchema,
  },
});

const chatSchema = Schema.object({
  properties: {
    reply: Schema.string(),
    needsSupport: Schema.boolean(),
    steps: stepsSchema,
  },
});

// Server errors that usually pass on their own, such as "high demand"
const busyStatuses = [500, 502, 503, 504];

// Gives a failed request a meaning the rest of the app understands
function toAnalystError(cause: unknown) {
  const status = (cause as { customErrorData?: { status?: number } })?.customErrorData?.status;
  // Google also uses 429 for "overloaded", which passes on its own, unlike a used-up allowance
  if (status === 429 && /overloaded/i.test(String((cause as Error)?.message))) {
    return new AnalystBusyError("The AI is busy", { cause });
  }
  if (status === 429) return new AnalystQuotaError("The AI is out of quota", { cause });
  if (status && busyStatuses.includes(status)) {
    return new AnalystBusyError("The AI is busy", { cause });
  }
  return cause;
}

export function createGeminiAnalyst(app: FirebaseApp, modelName: string): JournalAnalyst {
  const ai = getAI(app, { backend: new GoogleAIBackend() });
  const model = getGenerativeModel(ai, {
    model: modelName,
    systemInstruction: journalInstructions,
    generationConfig: { responseMimeType: "application/json", responseSchema: planSchema },
  });
  const chatModel = getGenerativeModel(ai, {
    model: modelName,
    systemInstruction: chatInstructions,
    generationConfig: { responseMimeType: "application/json", responseSchema: chatSchema },
  });

  return {
    async analyze(text) {
      const result = await model.generateContent(text).catch((cause: unknown) => {
        throw toAnalystError(cause);
      });
      return parsePlan(result.response.text());
    },

    async chat(context, message) {
      const result = await chatModel.generateContent(chatPrompt(context, message)).catch((cause: unknown) => {
        throw toAnalystError(cause);
      });
      return parseChat(result.response.text());
    },
  };
}
