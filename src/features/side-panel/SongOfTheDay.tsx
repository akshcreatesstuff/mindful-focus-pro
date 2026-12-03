import { dailyIndex } from "./daily";
import { profileLink, songLinks } from "./mySpotify";
import { spotifyEmbed } from "./spotifyEmbed";

export default function SongOfTheDay() {
  const players = songLinks.map(spotifyEmbed).filter((src): src is string => src !== null);
  const player = players.length ? players[dailyIndex(players.length)] : null;

  return (
    <section className="panel-card">
      <h2 className="panel-title">Song of the day</h2>
      {player ? (
        <iframe
          className="spotify-player"
          title="Song of the day on Spotify"
          src={player}
          height={152}
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        />
      ) : (
        <p className="why">No song picked yet. Add Spotify links in features/side-panel/mySpotify.ts.</p>
      )}
      {profileLink && (
        <a className="btn" href={profileLink} target="_blank" rel="noreferrer">
          My Spotify
        </a>
      )}
    </section>
  );
}
