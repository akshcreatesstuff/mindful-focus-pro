import { scene, tripSeconds, type BoatGame } from "./boatGame";

// Sky colours from morning to night
const skies = [[250, 224, 196], [192, 216, 228], [232, 170, 130], [44, 52, 88]];

function skyAt(progress: number) {
  const place = Math.min(progress, 1) * (skies.length - 1);
  const from = Math.min(Math.floor(place), skies.length - 2);
  const mix = place - from;
  return `rgb(${skies[from].map((value, i) => Math.round(value + (skies[from + 1][i] - value) * mix)).join(",")})`;
}

function shape(ctx: CanvasRenderingContext2D, colour: string, points: number[][]) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

function oval(ctx: CanvasRenderingContext2D, colour: string, x: number, y: number, rx: number, ry: number) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawScene(ctx: CanvasRenderingContext2D, game: BoatGame) {
  const { width, height, water, boatX } = scene;
  const progress = game.elapsed / tripSeconds;
  const night = progress > 0.75;

  ctx.fillStyle = skyAt(progress);
  ctx.fillRect(0, 0, width, height);
  if (night) {
    for (let i = 0; i < 18; i++) oval(ctx, "#FDFAF5", (i * 67) % width, (i * 29) % 70 + 6, 1, 1);
  }
  // The sun crosses the sky, then the moon takes over
  oval(ctx, night ? "#FDFAF5" : "#F2B661", 30 + progress * 220, 40 - Math.sin(progress * Math.PI) * 18, 12, 12);

  shape(ctx, "rgba(90,138,114,0.55)", [[0, water], [50, 90], [105, water], [170, 82], [250, water], [width, 108], [width, water]]);
  ctx.fillStyle = "#5B8FA8";
  ctx.fillRect(0, water, width, height - water);
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  for (let i = 0; i < 8; i++) {
    const x = ((i * 55 - game.elapsed * 60) % 330 + 330) % 330 - 30;
    ctx.fillRect(x, water + 8 + (i % 3) * 12, 18, 2);
  }

  for (const item of game.obstacles) {
    if (item.kind === "rock") {
      shape(ctx, "#7A7268", [[item.x - 10, water + 3], [item.x - 5, water - 10], [item.x + 3, water - 12], [item.x + 10, water + 3]]);
    } else {
      oval(ctx, "#4F7A62", item.x, water, 12, 4);
      oval(ctx, "#F2C4CE", item.x + 2, water - 4, 4, 3);
    }
  }

  // The paper boat rocks a little after a bump
  ctx.save();
  ctx.translate(boatX, water - game.lift);
  ctx.rotate(game.slowFor > 0 ? Math.sin(game.slowFor * 18) * 0.15 : 0);
  shape(ctx, "#FDFAF5", [[-18, -9], [18, -9], [10, 3], [-10, 3]]);
  shape(ctx, "#FDFAF5", [[0, -30], [12, -9], [-12, -9]]);
  shape(ctx, "#E8C99A", [[0, -30], [12, -9], [0, -9]]);
  ctx.restore();
}
