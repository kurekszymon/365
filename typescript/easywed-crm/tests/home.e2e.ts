import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test.describe('home page', () => {
  test('opens blank, in Polish, under the working name', async ({ app, browser }) => {
    await app.open('/');

    await expect(browser.locator('html')).toHaveAttribute('lang', 'pl');
    await expect(browser.locator('main')).toHaveText('');
    await expect.poll(() => browser.evaluate(() => document.title)).toBe('Panel sali weselnej');
  });
});
