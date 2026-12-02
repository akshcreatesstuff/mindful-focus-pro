import { NavLink } from "react-router-dom";
import { protectedPages } from "../app/pages";
import AlarmControls from "../features/alarm/AlarmControls";
import SidebarVoice from "../features/narration/SidebarVoice";
import { practicePath, practices } from "../features/practices/practices";
import { streakOf } from "../features/progress/progressModel";
import { useProgress } from "../features/progress/useProgress";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? "nav-link active" : "nav-link";

type Props = {
  open: boolean;
  email: string | null;
  onNavigate: () => void;
  onLogout: () => void;
};

export default function Sidebar({ open, email, onNavigate, onLogout }: Props) {
  const { progress } = useProgress();

  return (
    <nav className={open ? "sidebar open" : "sidebar"}>
      <div className="sidebar-logo">
        <div className="wordmark">
          Mindful
          <br />
          Focus
        </div>
        <div className="tagline">Focus &amp; Productivity Practices</div>
      </div>

      <div className="streak-badge">
        <div>
          <div className="streak-num">{progress ? streakOf(progress) : "–"}</div>
          <div className="streak-label">sessions completed 🔥</div>
        </div>
      </div>

      <div className="nav-section-label">Practices</div>
      {practices.map(({ id, icon, title }) => (
        <NavLink key={id} to={practicePath(id)} onClick={onNavigate} className={linkClass}>
          <span className="nav-icon" aria-hidden="true">{icon}</span> {title}
        </NavLink>
      ))}

      <div className="nav-section-label">App</div>
      {protectedPages.map(({ path, label }) => (
        <NavLink
          key={path}
          to={path}
          end={path === "/"}
          onClick={onNavigate}
          className={linkClass}
        >
          {label}
        </NavLink>
      ))}

      <AlarmControls />
      <SidebarVoice />

      <div className="nav-user">
        <div className="nav-email">{email}</div>
        <button type="button" className="nav-link" onClick={onLogout}>
          Log out
        </button>
      </div>
    </nav>
  );
}
