import { useEffect, useState } from "react";
import { loaderSlides } from "../loaderSlides";

const slideMs = 6000;

/** A gentle carousel to read while the AI makes a plan. */
export default function MindfulLoader({ label = "Making your plan…" }: { label?: string }) {
  // Start somewhere different each time
  const [index, setIndex] = useState(() => Math.floor(Math.random() * loaderSlides.length));

  // Restarting on every change gives a chosen slide its full time
  useEffect(() => {
    const timer = setTimeout(() => setIndex((i) => (i + 1) % loaderSlides.length), slideMs);
    return () => clearTimeout(timer);
  }, [index]);

  const { icon, text, source } = loaderSlides[index];

  return (
    <div className="loader">
      <div className="loader-orb" aria-hidden="true" />
      <p className="loader-status" role="status">{label}</p>
      <figure className="loader-slide" key={index}>
        <div className="loader-icon" aria-hidden="true">{icon}</div>
        <blockquote>{text}</blockquote>
        {source && <figcaption>{source}</figcaption>}
      </figure>
      <div className="loader-dots">
        {loaderSlides.map((slide, i) => (
          <button
            key={slide.text}
            type="button"
            className="loader-dot"
            aria-label={`Show message ${i + 1}`}
            aria-current={i === index}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
    </div>
  );
}
