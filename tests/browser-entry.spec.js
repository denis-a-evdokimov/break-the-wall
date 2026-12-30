import { expect, test } from '@playwright/test';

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
