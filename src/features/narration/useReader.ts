import { useContext } from "react";
import { ReadAloudContext } from "./ReadAloudContext";

export function useReader() {
  const reader = useContext(ReadAloudContext);
  if (!reader) throw new Error("useReader must be used inside ReadAloudProvider");
  return reader;
}
