export type Artwork = {
  title: string;
  artist: string;
  year: string;
  /** File name on Wikimedia Commons. Only add works that are out of copyright. */
  file: string;
};

export const artworks: Artwork[] = [
  {
    title: "The Starry Night",
    artist: "Vincent van Gogh",
    year: "1889",
    file: "Van Gogh - Starry Night - Google Art Project.jpg",
  },
  {
    title: "The Kiss",
    artist: "Gustav Klimt",
    year: "1907–08",
    file: "The Kiss - Gustav Klimt - Google Cultural Institute.jpg",
  },
  {
    title: "Almond Blossom",
    artist: "Vincent van Gogh",
    year: "1890",
    file: "Vincent van Gogh - Almond blossom - Google Art Project.jpg",
  },
];

// Still in copyright, so we send people to the official collections instead of showing the work
export const galleries = [
  { name: "Picasso at his Paris museum", url: "https://www.museepicassoparis.fr/en" },
  { name: "Dalí at his foundation", url: "https://www.salvador-dali.org/en/" },
];
