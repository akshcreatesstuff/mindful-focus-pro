import { useEffect, useRef, useState } from "react";
import { hop, isDocked, newGame, scene, step, tripSeconds } from "./boatGame";
import { drawScene } from "./drawScene";

type Status = "moored" | "sailing" | "paused" | "docked";

const labels: Record<Status, string> = {
  moored: "Set sail",
  sailing: "Pause",
  paused: "Keep sailing",
  docked: "Sail again",
};

export default function PaperBoat() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef(newGame());
  const [status, setStatus] = useState<Status>("moored");
  const [score, setScore] = useState({ cleared: 0, secondsLeft: tripSeconds });

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(2, 0, 0, 2, 0, 0); // drawn at double size to stay sharp
    drawScene(ctx, game.current);
    if (status !== "sailing") return;

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      // Capped, so returning to a hidden tab doesn't make the boat jump ahead
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
      last = now;
      game.current = step(game.current, dt);
      drawScene(ctx, game.current);
      const { cleared, elapsed } = game.current;
      const secondsLeft = Math.max(0, Math.ceil(tripSeconds - elapsed));
      setScore((old) =>
        old.cleared === cleared && old.secondsLeft === secondsLeft ? old : { cleared, secondsLeft },
      );
      if (isDocked(game.current)) setStatus("docked");
      else frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [status]);

  const toggle = () => {
    if (status === "sailing") return setStatus("paused");
    if (status === "docked") {
      game.current = newGame();
      setScore({ cleared: 0, secondsLeft: tripSeconds });
    }
    setStatus("sailing");
  };

  const tap = () => {
    if (status === "sailing") game.current = hop(game.current);
    else if (status !== "docked") toggle();
  };

  return (
    <>
      <button
        type="button"
        className="boat-stage"
        aria-label="Hop the paper boat"
        onPointerDown={tap}
        // Space, Enter and the up arrow work only while the river has focus
        onKeyDown={(e) => {
          if (![" ", "Enter", "ArrowUp"].includes(e.key)) return;
          e.preventDefault();
          if (!e.repeat) tap();
        }}
      >
        <canvas ref={canvas} width={scene.width * 2} height={scene.height * 2} />
      </button>
      <p className="boat-score">
        Hopped: {score.cleared} · Docks in {Math.floor(score.secondsLeft / 60)}:
        {String(score.secondsLeft % 60).padStart(2, "0")}
      </p>
      <p className="why" role="status">
        {status === "docked"
          ? "You've docked. Have a stretch before you go on."
          : "Tap the river, or press Space, to hop over rocks and lily pads."}
      </p>
      <button type="button" className="btn" onClick={toggle}>
        {labels[status]}
      </button>
    </>
  );
}
