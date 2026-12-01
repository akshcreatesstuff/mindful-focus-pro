import type { ReactNode } from "react";
import { ReadAloudContext } from "./ReadAloudContext";
import type { Voices } from "./types";
import { useReadAloud } from "./useReadAloud";

type Props = { userId: string; voices: Voices; children: ReactNode };

// One voice choice and one player, shared by the sidebar and the journal
export default function ReadAloudProvider({ userId, voices, children }: Props) {
  const reader = useReadAloud(userId, voices);
  return <ReadAloudContext value={reader}>{children}</ReadAloudContext>;
}
