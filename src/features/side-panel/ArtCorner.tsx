import { useState } from "react";
import { artworks, galleries } from "./artworks";
import { dailyIndex } from "./daily";

const commons = "https://commons.wikimedia.org/wiki/";

export default function ArtCorner() {
  const [index, setIndex] = useState(() => dailyIndex(artworks.length));
  const [failed, setFailed] = useState("");
  const { title, artist, year, file } = artworks[index];
  const name = encodeURIComponent(file);

  return (
    <section className="panel-card">
      <h2 className="panel-title">Art corner</h2>
      <figure>
        <a href={`${commons}File:${name}`} target="_blank" rel="noreferrer">
          {failed === file ? (
            <span className="art-missing">The picture didn't load. View it on Wikimedia Commons.</span>
          ) : (
            <img
              className="art-image"
              src={`${commons}Special:FilePath/${name}?width=500`}
              alt={`${title} by ${artist}`}
              onError={() => setFailed(file)}
            />
          )}
        </a>
        <figcaption className="art-caption">
          <strong>{title}</strong>
          <br />
          {artist}, {year}
        </figcaption>
      </figure>
      <button type="button" className="btn" onClick={() => setIndex((index + 1) % artworks.length)}>
        Next artwork
      </button>
      <ul className="art-links">
        {galleries.map((gallery) => (
          <li key={gallery.url}>
            <a href={gallery.url} target="_blank" rel="noreferrer">{gallery.name}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
