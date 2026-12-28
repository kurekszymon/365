import { test } from '@e2e-dev/web';
import { expect } from 'e2e';

test.describe('controls', () => {
  test('are at least 44 px high on a phone', async ({ app, browser }) => {
    await browser.setViewport({ width: 360, height: 740 });
    await app.open('/dev/controls');
    await browser.locator('h1').waitFor();

    // A checkbox is pressed through its label, so the label is what is measured
    const tooSmall = () =>
      browser.evaluate(() =>
        [...document.querySelectorAll('main :is(button, input:not([type=checkbox]), select, textarea, label:has(input))')]
          .map((element) => ({ name: element.textContent || element.id, box: element.getBoundingClientRect() }))
          .filter(({ box }) => box.height < 44 || box.width < 44)
          .map(({ name }) => name),
      );
    await expect.poll(tooSmall).toEqual([]);
    await expect
      .poll(() => browser.evaluate(() => document.documentElement.scrollWidth - window.innerWidth))
      .toBeLessThanOrEqual(0);
  });

  test('can all be reached with Tab, in order, with a visible focus', async ({ app, browser }) => {
    await app.open('/dev/controls');
    await browser.locator('h1').waitFor();

    const reachable = await browser.evaluate(
      () => document.querySelectorAll('main :is(button, input, select, textarea):enabled').length,
    );
    const problems: string[] = [];
    for (let i = 0; i < reachable; i++) {
      await browser.keyboard.press('Tab');
      // A date field takes several presses, one for each part of the date
      while (i > 0 && (await browser.evaluate((n) => {
        const all = [...document.querySelectorAll('main :is(button, input, select, textarea):enabled')];
        return all.indexOf(document.activeElement as Element) === n - 1;
      }, i))) {
        await browser.keyboard.press('Tab');
      }
      const problem = await browser.evaluate((n) => {
        const all = [...document.querySelectorAll('main :is(button, input, select, textarea):enabled')];
        const active = document.activeElement as HTMLElement;
        if (all.indexOf(active) !== n) return `control ${n} was skipped`;
        const { outlineStyle, outlineWidth } = getComputedStyle(active);
        return outlineStyle === 'solid' && outlineWidth === '2px' ? '' : `control ${n} has no visible focus`;
      }, i);
      if (problem) problems.push(problem);
    }

    expect(reachable).toBeGreaterThan(0);
    expect(problems).toEqual([]);
  });

  test('say what is wrong with a field and how to fill it in', async ({ app, screen, browser }) => {
    await app.open('/dev/controls');
    const phone = screen.getByLabel('Telefon');
    await phone.waitFor();

    const description = () =>
      browser.evaluate(() => {
        const field = document.querySelector('input[type=tel]');
        const ids = field?.getAttribute('aria-describedby')?.split(' ') ?? [];
        return ids.map((id) => document.getElementById(id)?.textContent ?? '');
      });
    await expect(phone).toHaveAttribute('aria-invalid', 'true');
    await expect
      .poll(description)
      .toEqual(['Brakuje cyfr. Numer ma ich dziewięć.', 'Zadzwonimy tylko w sprawie tej rezerwacji.']);
  });
});
