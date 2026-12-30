import { expect, test } from '@playwright/test';

test('built entry loads its script and stylesheet under a repository path', async ({ page }) => {
  const failures = [];
  page.on('pageerror', error => failures.push(error.message));
  page.on('requestfailed', request => failures.push(`${request.url()}: ${request.failure()?.errorText}`));
  page.on('response', response => {
    if (response.status() >= 400) failures.push(`${response.status()} ${response.url()}`);
  });

  const response = await page.goto('./');
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Break the Wall' })).toBeVisible();
  await expect(page.locator('#status')).toHaveText('The game is under construction.');
  await expect(page.locator('body')).toHaveCSS('margin-top', '0px');
  expect(failures).toEqual([]);
});
