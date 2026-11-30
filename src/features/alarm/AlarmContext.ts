import { createContext } from "react";
import type { NotificationState } from "./notifications";

export type AlarmSettings = {
  soundOn: boolean;
  toggleSound: () => void;
  preview: () => void;
  notifications: NotificationState;
  enableNotifications: () => void;
};

export const AlarmContext = createContext<AlarmSettings | null>(null);
