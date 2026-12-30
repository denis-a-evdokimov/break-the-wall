import './style.css';
import { advance, BALL_RADIUS, createGame, HEIGHT, PADDLE_HEIGHT, PADDLE_WIDTH, PADDLE_Y, serve, WIDTH } from './game.js';

let game = createGame();
const board = document.querySelector('#board');
const paddle = document.querySelector('#paddle');
const ball = document.querySelector('#ball');
const bricks = document.querySelector('#bricks');
const status = document.querySelector('#status');
const score = document.querySelector('#score');
const lives = document.querySelector('#lives');
const keys = new Set();
let brickCount = -1;

function place(element, x, y, width, height) {
  element.style.left = `${x / WIDTH * 100}%`;
  element.style.top = `${y / HEIGHT * 100}%`;
  element.style.width = `${width / WIDTH * 100}%`;
  element.style.height = `${height / HEIGHT * 100}%`;
}

function render() {
  place(paddle, game.paddleX, PADDLE_Y, PADDLE_WIDTH, PADDLE_HEIGHT);
  place(ball, game.ball.x - BALL_RADIUS, game.ball.y - BALL_RADIUS, BALL_RADIUS * 2, BALL_RADIUS * 2);
  if (brickCount !== game.bricks.length) {
    bricks.replaceChildren(...game.bricks.map(brick => {
      const element = document.createElement('span');
      element.className = 'brick';
      place(element, brick.x, brick.y, brick.width, brick.height);
      return element;
    }));
    brickCount = game.bricks.length;
  }
  score.textContent = game.score;
  lives.textContent = game.lives;
  const message = {
    ready: 'Press Space to serve.',
    playing: 'Ball in play.',
    won: 'You won! All bricks cleared.',
    lost: 'Game over. No lives left.',
  }[game.phase];
  if (status.textContent !== message) status.textContent = message;
  board.dataset.phase = game.phase;
}

document.addEventListener('keydown', event => {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.code === 'Space' && event.target instanceof HTMLButtonElement) return;
  if (event.code === 'ArrowLeft' || event.code === 'ArrowRight' || event.code === 'Space') {
    event.preventDefault();
    keys.add(event.code);
    if (event.code === 'Space' && !event.repeat) serve(game);
  }
});
document.addEventListener('keyup', event => keys.delete(event.code));
window.addEventListener('blur', () => keys.clear());
document.querySelector('#restart').addEventListener('click', () => {
  game = createGame();
  keys.clear();
  brickCount = -1;
  render();
  board.focus();
});

let previous;
function frame(timestamp) {
  if (previous !== undefined) {
    const direction = Number(keys.has('ArrowRight')) - Number(keys.has('ArrowLeft'));
    advance(game, Math.min((timestamp - previous) / 1000, 0.05), direction);
  }
  previous = timestamp;
  render();
  requestAnimationFrame(frame);
}
render();
requestAnimationFrame(frame);
