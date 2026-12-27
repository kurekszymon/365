import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test.describe('look', () => {
  test('stays the same when the computer is set to dark mode', async ({ app, browser }) => {
    await browser.emulateMedia({ colorScheme: 'dark' });
    await app.open('/dev/look');
    await browser.locator('h1').waitFor();

    const body = () =>
      browser.evaluate(() => {
        const style = getComputedStyle(document.body);
        return [style.backgroundColor, style.color, getComputedStyle(document.documentElement).colorScheme];
      });
    await expect.poll(body).toEqual(['rgb(253, 254, 253)', 'rgb(28, 34, 31)', 'light only']);
  });

  test('serves the three typefaces with Polish letters from our own address', async ({ app, browser }) => {
    await app.open('/dev/look');
    await browser.locator('h1').waitFor();

    // Polish letters are in the "latin-ext" files, the only ones that cover U+100 and up
    const polish = () =>
      browser.evaluate(() =>
        [...document.fonts]
          .filter((font) => font.status === 'loaded' && font.unicodeRange.includes('U+100-'))
          .map((font) => font.family.replaceAll('"', ''))
          .sort(),
      );
    const otherHosts = () =>
      browser.evaluate(() =>
        performance.getEntriesByType('resource').map((r) => r.name).filter((url) => !url.startsWith(location.origin)),
      );
    await expect
      .poll(polish)
      .toEqual(['Archivo Narrow Variable', 'Libre Franklin Variable', 'Sofia Sans Extra Condensed Variable']);
    await expect.poll(otherHosts).toEqual([]);
  });
});
