/** Turns a copied Spotify link into its player address, or null if it isn't one. */
export function spotifyEmbed(link: string) {
  const match = link.match(
    /^https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|playlist|album)\/([A-Za-z0-9]+)/i,
  );
  return match ? `https://open.spotify.com/embed/${match[1]}/${match[2]}` : null;
}
