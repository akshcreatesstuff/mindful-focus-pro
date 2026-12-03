import { useProgress } from "../progress/useProgress";
import PaperBoat from "./PaperBoat";

export default function BoatCard() {
  const { progress } = useProgress();
  const timer = progress?.timers.pomodoro;
  // The game is for breaks, so it waits while a focus session runs
  const focusing = timer?.status === "running" && timer.mode === "work";

  return (
    <section className="panel-card">
      <h2 className="panel-title">Paper Boat</h2>
      {focusing ? (
        <p className="why">⚓ Moored while you focus. It opens again at your break.</p>
      ) : (
        <PaperBoat />
      )}
    </section>
  );
}
