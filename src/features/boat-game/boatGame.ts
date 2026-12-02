// The rules of Paper Boat, with no React or drawing code

export const tripSeconds = 150;
export const scene = { width: 280, height: 170, water: 125, boatX: 52 };

const hopSpeed = 220;
const gravity = 520;
const speed = 80;
const slowSpeed = 45;
const slowSeconds = 1.2;

export const obstacleSizes = {
  rock: { halfWidth: 8, height: 12 },
  lily: { halfWidth: 10, height: 5 },
};
const boatHalfWidth = 11;

export type Obstacle = { x: number; kind: keyof typeof obstacleSizes; bumped: boolean; cleared: boolean };

export type BoatGame = {
  elapsed: number;
  lift: number; // height above the water
  velocity: number;
  slowFor: number;
  nextIn: number; // seconds until the next obstacle
  obstacles: Obstacle[];
  cleared: number;
};

export const newGame = (): BoatGame => ({
  elapsed: 0, lift: 0, velocity: 0, slowFor: 0, nextIn: 1.5, obstacles: [], cleared: 0,
});

export const isDocked = (game: BoatGame) => game.elapsed >= tripSeconds;

/** Hops, if the boat is on the water. */
export const hop = (game: BoatGame): BoatGame =>
  game.lift === 0 ? { ...game, velocity: hopSpeed } : game;

/** Moves the game on by `dt` seconds. A bump only slows the boat down. */
export function step(game: BoatGame, dt: number, random = Math.random): BoatGame {
  let { velocity, cleared, nextIn } = game;
  let slowFor = Math.max(0, game.slowFor - dt);
  let lift = game.lift + velocity * dt;
  velocity -= gravity * dt;
  if (lift <= 0) {
    lift = 0;
    velocity = 0;
  }

  const moved = (slowFor > 0 ? slowSpeed : speed) * dt;
  const obstacles = game.obstacles
    .map((item) => {
      const next = { ...item, x: item.x - moved };
      const { halfWidth, height } = obstacleSizes[next.kind];
      const reach = halfWidth + boatHalfWidth;
      if (!next.bumped && Math.abs(next.x - scene.boatX) < reach && lift < height) {
        next.bumped = true;
        slowFor = slowSeconds;
      }
      if (!next.bumped && !next.cleared && next.x < scene.boatX - reach) {
        next.cleared = true;
        cleared += 1;
      }
      return next;
    })
    .filter((item) => item.x > -20);

  nextIn -= dt;
  if (nextIn <= 0) {
    obstacles.push({
      x: scene.width + 20,
      kind: random() < 0.5 ? "rock" : "lily",
      bumped: false,
      cleared: false,
    });
    nextIn = 1.8 + random() * 1.4;
  }

  return { elapsed: game.elapsed + dt, lift, velocity, slowFor, nextIn, obstacles, cleared };
}
