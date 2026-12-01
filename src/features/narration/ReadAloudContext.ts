import { createContext } from "react";
import type { useReadAloud } from "./useReadAloud";

export const ReadAloudContext = createContext<ReturnType<typeof useReadAloud> | null>(null);
