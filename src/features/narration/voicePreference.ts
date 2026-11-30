import type { VoiceChoice } from "./types";

// The chosen voice is remembered in this browser, separately for each account
const key = (userId: string) => `mfVoice:${userId}`;

export function parseChoice(value: string): VoiceChoice | null {
  const [source, ...rest] = value.split(":");
  const name = rest.join(":");
  return (source === "ai" || source === "device") && name ? { source, name } : null;
}

export const choiceValue = (choice: VoiceChoice | null) =>
  choice ? `${choice.source}:${choice.name}` : "";

export function loadChoice(userId: string) {
  try {
    return parseChoice(localStorage.getItem(key(userId)) ?? "");
  } catch {
    return null;
  }
}

export function saveChoice(userId: string, choice: VoiceChoice | null) {
  try {
    localStorage.setItem(key(userId), choiceValue(choice));
  } catch {
    // The choice then lasts until the page is closed
  }
}
