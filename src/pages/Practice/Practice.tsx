import PracticeSection from "../../features/practices/components/PracticeSection";
import type { Practice as PracticeInfo } from "../../features/practices/practices";
import ProgressGate from "../../features/progress/ProgressGate";

export default function Practice({ practice }: { practice: PracticeInfo }) {
  return <ProgressGate>{() => <PracticeSection practice={practice} />}</ProgressGate>;
}
