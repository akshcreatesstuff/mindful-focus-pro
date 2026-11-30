import { useContext } from "react";
import { AlarmContext } from "./AlarmContext";

export default function AlarmControls() {
  const alarm = useContext(AlarmContext);
  if (!alarm) return null;

  return (
    <>
      <div className="nav-section-label">Timer alerts</div>
      <button type="button" className="nav-link" onClick={alarm.toggleSound} aria-pressed={alarm.soundOn}>
        Chime: {alarm.soundOn ? "on" : "off"}
      </button>
      <button type="button" className="nav-link" onClick={alarm.preview}>
        Play sample chime
      </button>
      {alarm.notifications === "default" && (
        <button type="button" className="nav-link" onClick={alarm.enableNotifications}>
          Allow desktop alerts
        </button>
      )}
      {alarm.notifications === "granted" && <div className="nav-email">Desktop alerts allowed</div>}
      {alarm.notifications === "denied" && (
        <div className="nav-email">Desktop alerts are blocked in your browser</div>
      )}
    </>
  );
}
