import { Link } from "react-router-dom";
import { practicePath, practices } from "../../features/practices/practices";

export default function Dashboard() {
  return (
    <>
      <div className="hero">
        <div className="hero-eyebrow">Daily Practice</div>
        <h1>
          Mindful
          <br />
          <em>Focus</em>
        </h1>
        <p className="hero-sub">
          Five evidence-based practices to strengthen your attention, reduce cognitive residue,
          and build sustainable deep work habits.
        </p>
      </div>

      <div className="cards-grid">
        {practices.map(({ id, icon, title, subtitle }) => (
          <Link key={id} to={practicePath(id)} className="card practice-link">
            <span className="practice-icon" aria-hidden="true">{icon}</span>
            <div>
              <h2 className="practice-title">{title}</h2>
              <div className="practice-subtitle">{subtitle}</div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
