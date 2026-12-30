import { expect, test } from '@playwright/test';

test('built entry marks the final brick before it scores and the player wins', async ({ page }) => {
  test.setTimeout(180_000);
  await page.clock.install();
  await page.goto('./');
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 60_000));
  await page.clock.runFor(16);
  await page.keyboard.press('Space');

  let previousBall;
  let direction = 0;
  let marked = false;
  let bounced = false;
  let markedY;
  let previousVelocityY = 0;
  let incomingDirection = 0;
  for (let elapsed = 0; elapsed < 6000; elapsed += 1) {
    await page.clock.runFor(100);
    const state = await page.evaluate(() => {
      const position = (element, axis, size, scale) =>
        (parseFloat(element.style[axis]) + parseFloat(element.style[size]) / 2) * scale / 100;
      const ball = document.querySelector('#ball');
      const paddle = document.querySelector('#paddle');
      const bricks = [...document.querySelectorAll('.brick')];
      const damaged = document.querySelector('.brick--damaged');
      return {
        phase: document.querySelector('#board').dataset.phase,
        score: Number(document.querySelector('#score').textContent),
        x: position(ball, 'left', 'width', 600),
        y: position(ball, 'top', 'height', 700),
        paddle: position(paddle, 'left', 'width', 600),
        bricks: bricks.map(brick => ({
          x: position(brick, 'left', 'width', 600),
          y: position(brick, 'top', 'height', 700),
        })),
        damaged: Boolean(damaged),
        mark: damaged ? getComputedStyle(damaged, '::after').backgroundImage : '',
      };
    });
    if (state.damaged && !marked) {
      marked = true;
      markedY = state.y;
      incomingDirection = Math.sign(previousVelocityY);
      expect(state.phase).toBe('playing');
      expect(state.bricks).toHaveLength(1);
      expect(state.score).toBe(31);
      expect(state.mark).toContain('linear-gradient');
    } else if (marked && state.damaged && Math.sign(state.y - markedY) === -incomingDirection && incomingDirection !== 0) {
      bounced = true;
    }
    if (state.phase !== 'playing') {
      expect(state.phase).toBe('won');
      expect(state.score).toBe(32);
      break;
    }

    let nextDirection = 0;
    if (previousBall) {
      const vx = (state.x - previousBall.x) / 0.1;
      const vy = (state.y - previousBall.y) / 0.1;
      previousVelocityY = vy;
      if (vy > 10) {
        const time = (650 - 7 - state.y) / vy;
        const span = 600 - 2 * 7;
        const raw = state.x - 7 + vx * time;
        const fold = ((raw % (2 * span)) + 2 * span) % (2 * span);
        const landing = 7 + (fold <= span ? fold : 2 * span - fold);
        const target = state.bricks.reduce((best, brick) =>
          Math.abs(brick.x - landing) < Math.abs(best.x - landing) ? brick : best);
        const dx = target.x - landing;
        const dy = 650 - target.y;
        const offset = Math.max(-1, Math.min(1, (dx / Math.hypot(dx, dy)) / 0.8));
        const wanted = landing - offset * 50;
        nextDirection = Math.abs(state.paddle - wanted) < 21 ? 0 : Math.sign(wanted - state.paddle);
      }
    }
    previousBall = { x: state.x, y: state.y };
    if (nextDirection !== direction) {
      if (direction) await page.keyboard.up(direction < 0 ? 'ArrowLeft' : 'ArrowRight');
      if (nextDirection) await page.keyboard.down(nextDirection < 0 ? 'ArrowLeft' : 'ArrowRight');
      direction = nextDirection;
    }
  }
  await expect(page.locator('#status')).toHaveText('You won! All bricks cleared.');
  await expect(page.locator('.brick')).toHaveCount(0);
  expect(marked).toBe(true);
  expect(bounced).toBe(true);
  await page.getByRole('button', { name: 'Restart' }).click();
  await expect(page.locator('.brick')).toHaveCount(32);
  await expect(page.locator('.brick--damaged')).toHaveCount(0);
});

test('built entry plays a keyboard round and restarts under a repository path', async ({ page }) => {
  const failures = [];
  page.on('pageerror', error => failures.push(error.message));
  page.on('requestfailed', request => failures.push(`${request.url()}: ${request.failure()?.errorText}`));
  page.on('response', response => {
    if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
  });

  await page.clock.install();
  const response = await page.goto('./');
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Break the Wall' })).toBeVisible();
  await expect(page.locator('#status')).toHaveText('Press Space or Serve to serve.');
  await expect(page.locator('body')).toHaveCSS('margin-top', '0px');
  await expect(page.locator('#lives')).toHaveText('3');
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('.brick')).toHaveCount(32);

  const shortcutPrevented = await page.evaluate(() => {
    const event = new KeyboardEvent('keydown', { code: 'ArrowLeft', altKey: true, bubbles: true, cancelable: true });
    document.dispatchEvent(event);
    return event.defaultPrevented;
  });
  expect(shortcutPrevented).toBe(false);
  await page.keyboard.press('Space');
  await expect(page.locator('#status')).toHaveText('Ball in play.');
  await page.getByRole('button', { name: 'Restart' }).click();
  await expect(page.locator('#status')).toHaveText('Press Space or Serve to serve.');
  await page.keyboard.press('Space');
  await expect(page.locator('#status')).toHaveText('Ball in play.');
  await page.getByRole('button', { name: 'Restart' }).click();

  await page.getByRole('button', { name: 'Move left' }).focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#status')).toHaveText('Ball in play.');
  await page.getByRole('button', { name: 'Restart' }).click();

  const initialLeft = await page.locator('#paddle').evaluate(element => element.style.left);
  await page.keyboard.down('ArrowLeft');
  await page.clock.runFor(1000);
  await page.keyboard.up('ArrowLeft');
  expect(await page.locator('#paddle').evaluate(element => element.style.left)).not.toBe(initialLeft);

  for (let remaining = 2; remaining >= 0; remaining -= 1) {
    const previousScore = Number(await page.locator('#score').textContent());
    await page.keyboard.press('Space');
    await expect(page.locator('#status')).toHaveText('Ball in play.');
    await expect(page.locator('#score')).toHaveText(String(previousScore));
    for (let elapsed = 0; elapsed < 90 && await page.locator('#board').getAttribute('data-phase') === 'playing'; elapsed += 1) {
      await page.clock.runFor(1000);
    }
    await expect(page.locator('#lives')).toHaveText(String(remaining));
    const currentScore = Number(await page.locator('#score').textContent());
    expect(currentScore).toBeGreaterThan(0);
    expect(currentScore).toBeGreaterThanOrEqual(previousScore);
    await expect(page.locator('.brick')).toHaveCount(32 - currentScore);
    if (remaining > 0) await expect(page.locator('#status')).toHaveText('Press Space or Serve to serve.');
  }
  await expect(page.locator('#status')).toHaveText('Game over. No lives left.');
  await page.getByRole('button', { name: 'Restart' }).focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#lives')).toHaveText('3');
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('.brick')).toHaveCount(32);
  await expect(page.locator('#status')).toHaveText('Press Space or Serve to serve.');
  await page.keyboard.press('Space');
  await expect(page.locator('#status')).toHaveText('Ball in play.');
  expect(failures).toEqual([]);
});

test.describe('touch controls on the built entry', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('steers, stops on release and cancellation, serves and restarts a loss', async ({ page, context }) => {
    const failures = [];
    page.on('pageerror', error => failures.push(error.message));
    page.on('requestfailed', request => failures.push(`${request.url()}: ${request.failure()?.errorText}`));
    page.on('response', response => {
      if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
    });
    await page.clock.install();
    const response = await page.goto('./');
    expect(response.status()).toBe(200);
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 60_000));
    const cdp = await context.newCDPSession(page);
    const position = async () => Number.parseFloat(await page.locator('#paddle').evaluate(element => element.style.left));
    const touch = async (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points });
    const point = async (name, id) => {
      const box = await page.getByRole('button', { name }).boundingBox();
      return { x: box.x + box.width / 2, y: box.y + box.height / 2, id };
    };

    await page.getByRole('button', { name: 'Move left' }).scrollIntoViewIfNeeded();
    const left = await point('Move left', 1);
    const right = await point('Move right', 2);
    const start = await position();
    await touch('touchStart', [left]);
    await page.clock.runFor(250);
    const movedLeft = await position();
    expect(movedLeft).toBeLessThan(start);
    await touch('touchEnd', []);
    await page.clock.runFor(250);
    expect(await position()).toBe(movedLeft);

    await touch('touchStart', [right]);
    await page.clock.runFor(250);
    const movedRight = await position();
    expect(movedRight).toBeGreaterThan(movedLeft);
    await touch('touchCancel', []);
    await page.clock.runFor(250);
    expect(await position()).toBe(movedRight);

    await touch('touchStart', [left]);
    await touch('touchStart', [left, right]);
    await page.clock.runFor(250);
    expect(await position()).toBe(movedRight);
    await touch('touchEnd', [left]);
    await page.clock.runFor(250);
    expect(await position()).toBeGreaterThan(movedRight);
    await touch('touchEnd', []);

    const serve = await point('Serve', 3);
    await touch('touchStart', [left]);
    await touch('touchStart', [left, serve]);
    await page.clock.runFor(32);
    await expect(page.locator('#status')).toHaveText('Ball in play.');
    await touch('touchEnd', [serve]);
    await touch('touchEnd', []);
    await page.getByRole('button', { name: 'Restart' }).tap();
    await page.clock.runFor(32);

    for (let remaining = 2; remaining >= 0; remaining -= 1) {
      await page.getByRole('button', { name: 'Serve' }).tap();
      await page.clock.runFor(32);
      await expect(page.locator('#status')).toHaveText('Ball in play.');
      for (let elapsed = 0; elapsed < 90 && await page.locator('#board').getAttribute('data-phase') === 'playing'; elapsed += 1) {
        await page.clock.runFor(1000);
      }
      await expect(page.locator('#lives')).toHaveText(String(remaining));
    }
    await expect(page.locator('#status')).toHaveText('Game over. No lives left.');
    await page.getByRole('button', { name: 'Restart' }).tap();
    await page.clock.runFor(32);
    await expect(page.locator('#lives')).toHaveText('3');
    await expect(page.locator('#score')).toHaveText('0');
    await expect(page.locator('.brick')).toHaveCount(32);
    await expect(page.locator('#status')).toHaveText('Press Space or Serve to serve.');
    await page.getByRole('button', { name: 'Serve' }).tap();
    await page.clock.runFor(32);
    await expect(page.locator('#status')).toHaveText('Ball in play.');
    expect(failures).toEqual([]);
  });
});
