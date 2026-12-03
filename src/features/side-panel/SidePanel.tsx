import BoatCard from "../boat-game/BoatCard";
import ArtCorner from "./ArtCorner";
import SongOfTheDay from "./SongOfTheDay";

// On the right of wide screens, and below the page on smaller ones
export default function SidePanel() {
  return (
    <aside className="side-panel" aria-label="Take a break">
      <BoatCard />
      <SongOfTheDay />
      <ArtCorner />
    </aside>
  );
}
