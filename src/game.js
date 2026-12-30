export const WIDTH = 600;
export const HEIGHT = 700;
export const BALL_RADIUS = 7;
export const PADDLE_WIDTH = 100;
export const PADDLE_HEIGHT = 14;
export const PADDLE_Y = 650;

const SPEED = 300;
const PADDLE_SPEED = 420;
const MAX_STEP = 1 / 240;

export function createGame() {
  const bricks = [];
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      bricks.push({ x: 28 + column * 69, y: 80 + row * 28, width: 61, height: 20 });
    }
  }
  return {
    phase: 'ready',
    score: 0,
    lives: 3,
    paddleX: (WIDTH - PADDLE_WIDTH) / 2,
    ball: { x: WIDTH / 2, y: PADDLE_Y - BALL_RADIUS, vx: 0, vy: 0 },
    bricks,
  };
}

export function serve(game) {
  if (game.phase !== 'ready') return;
  game.ball.vx = SPEED * 0.6;
  game.ball.vy = -SPEED * 0.8;
  game.phase = 'playing';
}

function resetBall(game) {
  game.ball.x = game.paddleX + PADDLE_WIDTH / 2;
  game.ball.y = PADDLE_Y - BALL_RADIUS;
  game.ball.vx = 0;
  game.ball.vy = 0;
}

// Find the first collision of the ball's center with a rectangle expanded by its radius.
function rectangleHit(ball, rectangle, duration) {
  const minX = rectangle.x - BALL_RADIUS;
  const maxX = rectangle.x + rectangle.width + BALL_RADIUS;
  const minY = rectangle.y - BALL_RADIUS;
  const maxY = rectangle.y + rectangle.height + BALL_RADIUS;
  const axis = (position, velocity, min, max) => {
    if (velocity === 0) return position >= min && position <= max ? [-Infinity, Infinity] : [Infinity, -Infinity];
    const first = (min - position) / velocity;
    const second = (max - position) / velocity;
    return [Math.min(first, second), Math.max(first, second)];
  };
  const [enterX, exitX] = axis(ball.x, ball.vx, minX, maxX);
  const [enterY, exitY] = axis(ball.y, ball.vy, minY, maxY);
  const enter = Math.max(enterX, enterY);
  if (enter < 0 || enter > duration || enter > Math.min(exitX, exitY)) return null;
  return { time: enter, x: enterX >= enterY, y: enterY >= enterX };
}

function findHits(game, duration) {
  const ball = game.ball;
  const hits = [];
  const add = (time, kind, x, y) => {
    if (time >= 0 && time <= duration) hits.push({ time, kind, x, y });
  };
  if (ball.vx < 0) add((BALL_RADIUS - ball.x) / ball.vx, 'wall', true, false);
  if (ball.vx > 0) add((WIDTH - BALL_RADIUS - ball.x) / ball.vx, 'wall', true, false);
  if (ball.vy < 0) add((BALL_RADIUS - ball.y) / ball.vy, 'wall', false, true);
  if (ball.vy > 0) add((HEIGHT + BALL_RADIUS - ball.y) / ball.vy, 'miss', false, false);

  if (ball.vy > 0) {
    const hit = rectangleHit(ball, { x: game.paddleX, y: PADDLE_Y, width: PADDLE_WIDTH, height: PADDLE_HEIGHT }, duration);
    if (hit && hit.y && ball.y <= PADDLE_Y - BALL_RADIUS) hits.push({ ...hit, kind: 'paddle' });
  }
  for (const brick of game.bricks) {
    const hit = rectangleHit(ball, brick, duration);
    if (hit) hits.push({ ...hit, kind: 'brick', brick });
  }
  return hits;
}

function resolveHits(game, hits) {
  const ball = game.ball;
  if (hits.some(hit => hit.kind === 'miss')) {
    game.lives -= 1;
    game.phase = game.lives === 0 ? 'lost' : 'ready';
    resetBall(game);
    return;
  }
  const broken = new Set(hits.filter(hit => hit.kind === 'brick').map(hit => hit.brick));
  if (game.bricks.length === 1 && broken.has(game.bricks[0]) && !game.bricks[0].damaged) {
    game.bricks[0].damaged = true;
    broken.clear();
  }
  if (broken.size) {
    game.bricks = game.bricks.filter(brick => !broken.has(brick));
    game.score += broken.size;
    if (game.bricks.length === 0) {
      game.phase = 'won';
      return;
    }
  }
  if (hits.some(hit => hit.kind === 'paddle')) {
    const offset = Math.max(-1, Math.min(1, (ball.x - (game.paddleX + PADDLE_WIDTH / 2)) / (PADDLE_WIDTH / 2)));
    ball.vx = SPEED * 0.8 * offset;
    ball.vy = -Math.sqrt(SPEED ** 2 - ball.vx ** 2);
  } else {
    if (hits.some(hit => hit.x)) ball.vx *= -1;
    if (hits.some(hit => hit.y)) ball.vy *= -1;
  }
}

function advanceBall(game, duration) {
  const ball = game.ball;
  let remaining = duration;
  for (let iteration = 0; iteration < 8 && remaining > 0 && game.phase === 'playing'; iteration += 1) {
    const hits = findHits(game, remaining);
    if (hits.length === 0) {
      ball.x += ball.vx * remaining;
      ball.y += ball.vy * remaining;
      break;
    }
    const time = Math.min(...hits.map(hit => hit.time));
    ball.x += ball.vx * time;
    ball.y += ball.vy * time;
    remaining -= time;
    resolveHits(game, hits.filter(hit => Math.abs(hit.time - time) < 1e-8));
  }
}

export function advance(game, seconds, direction = 0) {
  if (!Number.isFinite(seconds) || seconds < 0 || !Number.isFinite(direction)) {
    throw new RangeError('Elapsed time and direction must be finite; elapsed time must not be negative.');
  }
  while (seconds > 0 && (game.phase === 'ready' || game.phase === 'playing')) {
    const step = Math.min(seconds, MAX_STEP);
    game.paddleX = Math.max(0, Math.min(WIDTH - PADDLE_WIDTH, game.paddleX + Math.max(-1, Math.min(1, direction)) * PADDLE_SPEED * step));
    if (game.phase === 'ready') resetBall(game);
    else advanceBall(game, step);
    seconds -= step;
  }
}
