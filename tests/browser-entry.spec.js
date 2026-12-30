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
  await expect(page.locator('#status')).toHaveText('Press Space to serve.');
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
  await expect(page.locator('#status')).toHaveText('Press Space to serve.');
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
    if (remaining > 0) await expect(page.locator('#status')).toHaveText('Press Space to serve.');
  }
  await expect(page.locator('#status')).toHaveText('Game over. No lives left.');
  await page.getByRole('button', { name: 'Restart' }).focus();
  await page.keyboard.press('Space');
  await expect(page.locator('#lives')).toHaveText('3');
  await expect(page.locator('#score')).toHaveText('0');
  await expect(page.locator('.brick')).toHaveCount(32);
  await expect(page.locator('#status')).toHaveText('Press Space to serve.');
  await page.keyboard.press('Space');
  await expect(page.locator('#status')).toHaveText('Ball in play.');
  expect(failures).toEqual([]);
});
