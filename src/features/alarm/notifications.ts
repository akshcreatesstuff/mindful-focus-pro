export type NotificationState = NotificationPermission | "unsupported";

export function notificationState(): NotificationState {
  return "Notification" in window ? Notification.permission : "unsupported";
}

export async function askForNotifications(): Promise<NotificationState> {
  if (!("Notification" in window)) return "unsupported";
  return Notification.requestPermission();
}

// A silent desktop message for when this tab is out of sight; the chime provides the sound
export function notifyIfHidden(title: string, body: string) {
  if (!document.hidden || notificationState() !== "granted") return;
  try {
    new Notification(title, { body, silent: true, tag: "mindful-focus-timer" });
  } catch {
    // Some phone browsers do not allow pages to create notifications this way
  }
}
