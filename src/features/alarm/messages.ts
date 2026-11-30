import type { PracticeKind } from "../progress/types";

export function finishedMessage(kind: PracticeKind, mode: string) {
  if (kind === "breath") {
    return { title: "Breathing complete", body: "You're settled. Ease into your focus." };
  }
  if (mode === "work") {
    return { title: "Time for a break", body: "Your focus session is complete. Stand, stretch and breathe." };
  }
  return { title: "Break over", body: "When you're ready, return to your focus." };
}
