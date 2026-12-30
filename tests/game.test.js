import assert from 'node:assert/strict';
import test from 'node:test';
import { advance, BALL_RADIUS, createGame, HEIGHT, PADDLE_WIDTH, PADDLE_Y, serve, WIDTH } from '../src/game.js';

test('starts ready, moves within the board, and serves once', () => {
  const game = createGame();
  assert.equal(game.lives, 3);
  assert.equal(game.score, 0);
  assert.equal(game.bricks.length, 32);
  advance(game, 2, -1);
  assert.equal(game.paddleX, 0);
  assert.equal(game.ball.x, PADDLE_WIDTH / 2);
  advance(game, 2, 1);
  assert.equal(game.paddleX, WIDTH - PADDLE_WIDTH);
  serve(game);
  assert.equal(game.phase, 'playing');
  const velocity = { vx: game.ball.vx, vy: game.ball.vy };
  serve(game);
  assert.deepEqual({ vx: game.ball.vx, vy: game.ball.vy }, velocity);
});

test('bounces off both sides and the top', () => {
  for (const [x, y, vx, vy, axis, sign] of [
    [BALL_RADIUS + 1, 400, -300, 0, 'vx', 1],
    [WIDTH - BALL_RADIUS - 1, 400, 300, 0, 'vx', -1],
    [300, BALL_RADIUS + 1, 0, -300, 'vy', 1],
  ]) {
    const game = createGame();
    game.phase = 'playing';
    Object.assign(game.ball, { x, y, vx, vy });
    advance(game, 0.02);
    assert.equal(Math.sign(game.ball[axis]), sign);
  }
});

test('paddle bounce changes direction and a brick scores only once', () => {
  const game = createGame();
  game.phase = 'playing';
  Object.assign(game.ball, { x: game.paddleX + PADDLE_WIDTH - 10, y: PADDLE_Y - BALL_RADIUS - 2, vx: 0, vy: 300 });
  advance(game, 0.02);
  assert.ok(game.ball.vy < 0);
  assert.ok(game.ball.vx > 0);
  const brick = game.bricks[0];
  Object.assign(game.ball, { x: brick.x + brick.width / 2, y: brick.y + brick.height + BALL_RADIUS + 2, vx: 0, vy: -300 });
  advance(game, 0.02);
  assert.equal(game.score, 1);
  assert.equal(game.bricks.length, 31);
  assert.ok(game.ball.vy > 0);
  advance(game, 0.02);
  assert.equal(game.score, 1);
});

test('miss preserves progress, waits for serve, and the last miss ends the round', () => {
  const game = createGame();
  game.bricks.pop();
  game.score = 1;
  for (let lives = 2; lives >= 0; lives -= 1) {
    serve(game);
    Object.assign(game.ball, { x: 10, y: HEIGHT + BALL_RADIUS - 1, vx: 0, vy: 300 });
    advance(game, 0.02);
    assert.equal(game.lives, lives);
    assert.equal(game.score, 1);
    assert.equal(game.bricks.length, 31);
    assert.equal(game.phase, lives ? 'ready' : 'lost');
  }
  const ball = { ...game.ball };
  serve(game);
  advance(game, 1, 1);
  assert.equal(game.phase, 'lost');
  assert.deepEqual(game.ball, ball);
});

test('the final brick bounces the first hit without scoring and the second hit wins', () => {
  const game = createGame();
  game.bricks = [game.bricks[0]];
  game.score = 31;
  game.phase = 'playing';
  const brick = game.bricks[0];
  Object.assign(game.ball, { x: brick.x + 20, y: brick.y + brick.height + BALL_RADIUS + 1, vx: 0, vy: -300 });
  advance(game, 0.02);
  assert.equal(game.phase, 'playing');
  assert.equal(game.score, 31);
  assert.deepEqual(game.bricks, [brick]);
  assert.equal(brick.damaged, true);
  assert.ok(game.ball.vy > 0);
  advance(game, 0.02);
  assert.equal(game.score, 31);
  assert.equal(game.bricks.length, 1);
  Object.assign(game.ball, { x: brick.x + 20, y: brick.y + brick.height + BALL_RADIUS + 1, vx: 0, vy: -300 });
  advance(game, 0.02);
  assert.equal(game.phase, 'won');
  assert.equal(game.score, 32);
  assert.equal(game.bricks.length, 0);
  const ball = { ...game.ball };
  advance(game, 1, 1);
  serve(game);
  assert.deepEqual(game.ball, ball);
  assert.equal(game.phase, 'won');
  assert.deepEqual(createGame(), createGame());
  assert.equal(createGame().lives, 3);
  assert.equal(createGame().score, 0);
  assert.equal(createGame().bricks.length, 32);
  assert.equal(createGame().bricks[0].damaged, undefined);
});

test('damage survives a miss until the player serves again', () => {
  const game = createGame();
  game.bricks = [game.bricks[0]];
  game.score = 31;
  game.phase = 'playing';
  const brick = game.bricks[0];
  Object.assign(game.ball, { x: brick.x + 20, y: brick.y + brick.height + BALL_RADIUS + 1, vx: 0, vy: -300 });
  advance(game, 0.02);
  Object.assign(game.ball, { x: 10, y: HEIGHT + BALL_RADIUS - 1, vx: 0, vy: 300 });
  advance(game, 0.02);
  assert.equal(game.phase, 'ready');
  assert.equal(game.lives, 2);
  assert.equal(game.score, 31);
  assert.equal(game.bricks[0].damaged, true);
  serve(game);
  Object.assign(game.ball, { x: brick.x + 20, y: brick.y + brick.height + BALL_RADIUS + 1, vx: 0, vy: -300 });
  advance(game, 0.02);
  assert.equal(game.phase, 'won');
  assert.equal(game.score, 32);
});

test('simultaneous hits on the last two bricks both score', () => {
  const game = createGame();
  game.bricks = [
    { x: 100, y: 80, width: 61, height: 20 },
    { x: 169, y: 80, width: 61, height: 20 },
  ];
  game.score = 30;
  game.phase = 'playing';
  Object.assign(game.ball, { x: 165, y: 108, vx: 0, vy: -300 });
  advance(game, 0.02);
  assert.equal(game.phase, 'won');
  assert.equal(game.score, 32);
  assert.equal(game.bricks.length, 0);
});
