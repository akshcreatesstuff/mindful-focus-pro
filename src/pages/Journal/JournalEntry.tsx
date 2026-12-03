import { useParams } from "react-router-dom";
import { useAppSelector } from "../../app/hooks";
import { useDataServices } from "../../app/useDataServices";
import JournalEntryView from "../../features/journal/components/JournalEntryView";

export default function JournalEntry() {
  const { entryId } = useParams();
  const user = useAppSelector((state) => state.auth.user);
  const services = useDataServices();

  if (!user || !services || !entryId) return null;

  return (
    <JournalEntryView
      key={`${user.uid}:${entryId}`}
      uid={user.uid}
      entryId={entryId}
      repository={services.journal}
      analyst={services.analyst}
    />
  );
}
