import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import SidePanel from "../features/side-panel/SidePanel";
import { streakOf } from "../features/progress/progressModel";
import { useProgress } from "../features/progress/useProgress";
import Sidebar from "./Sidebar";

type Props = {
  email: string | null;
  onLogout: () => void;
  children: ReactNode;
};

// Sidebar on wide screens; top bar with a slide-in menu on phones
export default function AppShell({ email, onLogout, children }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { progress, saveError } = useProgress();
  const { pathname } = useLocation();

  // Each page opens from the top, not where the last one was scrolled to
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <div
        className={menuOpen ? "overlay visible" : "overlay"}
        onClick={() => setMenuOpen(false)}
      />

      <div className="topbar">
        <button
          type="button"
          className={menuOpen ? "hamburger open" : "hamburger"}
          aria-label="Menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((value) => !value)}
        >
          <span />
          <span />
          <span />
        </button>
        <span className="topbar-title">Mindful Focus</span>
        <div className="topbar-streak">🔥 {progress ? streakOf(progress) : "–"} sessions</div>
      </div>

      <div className="app-shell">
        <Sidebar
          open={menuOpen}
          email={email}
          onNavigate={() => setMenuOpen(false)}
          onLogout={onLogout}
        />
        <main className="main">
          {saveError && (
            <p className="save-error" role="alert">
              {saveError}
            </p>
          )}
          {children}
        </main>
        <SidePanel />
      </div>
    </>
  );
}
